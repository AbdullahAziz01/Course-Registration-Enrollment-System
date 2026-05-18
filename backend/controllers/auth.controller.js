const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sql, getPool } = require('../config/db');

const ALLOWED_ROLES = new Set(['Admin', 'Student', 'Instructor']);

exports.register = async (req, res) => {
  try {
    const {
      username,
      password,
      role,
      enrollmentNo,
      instructorId,

      // Optional profile info to create/link real records
      studentName,
      email,
      phone,
      department,
      semester,
      cgpa,

      instructorName,
      designation,
    } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ error: 'Username, password, and role are required.' });
    }
    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({ error: 'Invalid role.' });
    }

    const pool = await getPool();

    // Check if username exists
    const exists = await pool.request()
      .input('username', sql.VarChar, username)
      .query('SELECT UserID FROM Users WHERE Username = @username');
    if (exists.recordset.length > 0) {
      return res.status(409).json({ error: 'Username already exists.' });
    }

    let linkedEnrollmentNo = enrollmentNo || null;
    let linkedInstructorId = instructorId || null;

    if (role === 'Student') {
      if (!linkedEnrollmentNo) {
        return res.status(400).json({ error: 'Enrollment number is required for Student accounts.' });
      }

      const student = await pool.request()
        .input('eno', sql.VarChar, linkedEnrollmentNo)
        .query('SELECT EnrollmentNo FROM Students WHERE EnrollmentNo = @eno');

      if (student.recordset.length === 0) {
        // Create a real student record on signup (final submission friendly).
        if (!studentName || !email) {
          return res.status(400).json({ error: 'StudentName and Email are required to create a new student record.' });
        }

        await pool.request()
          .input('eno', sql.VarChar, linkedEnrollmentNo)
          .input('name', sql.VarChar, studentName)
          .input('email', sql.VarChar, email)
          .input('phone', sql.VarChar, phone || null)
          .input('dept', sql.VarChar, department || null)
          .input('sem', sql.Int, semester ? parseInt(semester, 10) : null)
          .input('cgpa', sql.Decimal(3, 2), cgpa !== undefined && cgpa !== null && cgpa !== '' ? parseFloat(cgpa) : null)
          .query(`
            INSERT INTO Students (EnrollmentNo, StudentName, Email, Phone, Department, Semester, CGPA)
            VALUES (@eno, @name, @email, @phone, @dept, @sem, @cgpa)
          `);
      }
    }

    if (role === 'Instructor') {
      if (linkedInstructorId) {
        const inst = await pool.request()
          .input('iid', sql.Int, linkedInstructorId)
          .query('SELECT InstructorID FROM Instructors WHERE InstructorID=@iid');
        if (inst.recordset.length === 0) {
          return res.status(400).json({ error: 'InstructorID not found.' });
        }
      } else {
        // Create instructor record on signup.
        if (!instructorName || !email) {
          return res.status(400).json({ error: 'InstructorName and Email are required to create a new instructor record.' });
        }
        const created = await pool.request()
          .input('name', sql.VarChar, instructorName)
          .input('dept', sql.VarChar, department || null)
          .input('email', sql.VarChar, email)
          .input('des', sql.VarChar, designation || null)
          .query(`
            INSERT INTO Instructors (InstructorName, Department, Email, Designation)
            OUTPUT INSERTED.InstructorID
            VALUES (@name, @dept, @email, @des)
          `);
        linkedInstructorId = created.recordset[0].InstructorID;
      }
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const result = await pool.request()
      .input('username', sql.VarChar, username)
      .input('hash', sql.VarChar, hash)
      .input('role', sql.VarChar, role)
      .input('eno', sql.VarChar, linkedEnrollmentNo)
      .input('iid', sql.Int, linkedInstructorId)
      .query(`INSERT INTO Users (Username, PasswordHash, Role, EnrollmentNo, InstructorID)
              OUTPUT INSERTED.UserID, INSERTED.Username, INSERTED.Role
              VALUES (@username, @hash, @role, @eno, @iid)`);

    res.status(201).json({ message: 'User registered.', user: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const pool = await getPool();
    const result = await pool.request()
      .input('username', sql.VarChar, username)
      .query(`SELECT UserID, Username, PasswordHash, Role, EnrollmentNo, InstructorID,
              IsActive, FailedAttempts, LockedUntil FROM Users WHERE Username = @username`);

    if (result.recordset.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const user = result.recordset[0];

    if (!user.IsActive) {
      return res.status(403).json({ error: 'Account is deactivated.' });
    }

    // Check lock
    if (user.LockedUntil && new Date(user.LockedUntil) > new Date()) {
      return res.status(423).json({ error: 'Account locked. Try again later.' });
    }

    const valid = await bcrypt.compare(password, user.PasswordHash);
    if (!valid) {
      // Increment failed attempts, lock after 5
      const attempts = (user.FailedAttempts || 0) + 1;
      const lockUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      await pool.request()
        .input('uid', sql.Int, user.UserID)
        .input('attempts', sql.Int, attempts)
        .input('lock', sql.DateTime2, lockUntil)
        .query('UPDATE Users SET FailedAttempts=@attempts, LockedUntil=@lock WHERE UserID=@uid');
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    // Reset failed attempts, update last login
    await pool.request()
      .input('uid', sql.Int, user.UserID)
      .query('UPDATE Users SET FailedAttempts=0, LockedUntil=NULL, LastLogin=GETDATE() WHERE UserID=@uid');

    const token = jwt.sign(
      { userId: user.UserID, username: user.Username, role: user.Role,
        enrollmentNo: user.EnrollmentNo, instructorId: user.InstructorID },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      token,
      user: { userId: user.UserID, username: user.Username, role: user.Role,
              enrollmentNo: user.EnrollmentNo }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('uid', sql.Int, req.user.userId)
      .query(`SELECT u.UserID, u.Username, u.Role, u.EnrollmentNo, u.LastLogin,
              s.StudentName, s.Email, s.Department, s.Semester, s.CGPA
              FROM Users u LEFT JOIN Students s ON u.EnrollmentNo = s.EnrollmentNo
              WHERE u.UserID = @uid`);
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
