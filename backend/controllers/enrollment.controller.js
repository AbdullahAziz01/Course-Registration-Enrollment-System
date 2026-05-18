const { sql, getPool } = require('../config/db');

function assertEnrollmentAccess(req, enrollmentNo) {
  if (req.user.role === 'Admin' || req.user.role === 'Instructor') return null;
  if (req.user.role === 'Student') {
    if (!req.user.enrollmentNo || req.user.enrollmentNo !== enrollmentNo) {
      return { status: 403, error: 'Students may only enroll using their own enrollment number.' };
    }
  }
  return null;
}

// Enroll via stored procedure
exports.enroll = async (req, res) => {
  try {
    const { enrollmentNo, sectionId } = req.body;
    if (!enrollmentNo || !sectionId) {
      return res.status(400).json({ error: 'enrollmentNo and sectionId are required.' });
    }
    const denied = assertEnrollmentAccess(req, enrollmentNo);
    if (denied) return res.status(denied.status).json({ error: denied.error });
    const pool = await getPool();
    const result = await pool.request()
      .input('EnrollmentNo', sql.VarChar, enrollmentNo)
      .input('SectionID', sql.Int, sectionId)
      .output('Result', sql.VarChar(200))
      .execute('sp_EnrollStudent');

    const msg = result.output.Result;
    const status = msg.startsWith('SUCCESS') ? 200 : msg.startsWith('WAITLISTED') ? 202 : 400;
    res.status(status).json({ message: msg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Drop via stored procedure
exports.drop = async (req, res) => {
  try {
    const { enrollmentNo, sectionId } = req.body;
    if (!enrollmentNo || !sectionId) {
      return res.status(400).json({ error: 'enrollmentNo and sectionId are required.' });
    }
    const denied = assertEnrollmentAccess(req, enrollmentNo);
    if (denied) return res.status(denied.status).json({ error: denied.error });
    const pool = await getPool();
    const result = await pool.request()
      .input('EnrollmentNo', sql.VarChar, enrollmentNo)
      .input('SectionID', sql.Int, sectionId)
      .output('Result', sql.VarChar(200))
      .execute('sp_DropCourse');

    const msg = result.output.Result;
    const status = msg.startsWith('SUCCESS') ? 200 : 400;
    res.status(status).json({ message: msg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get waitlist for a section
exports.getWaitlist = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('sid', sql.Int, req.params.sectionId)
      .query(`
        SELECT w.WaitlistID, w.RequestedAt, s.EnrollmentNo, s.StudentName
        FROM Waitlist w JOIN Students s ON w.EnrollmentNo = s.EnrollmentNo
        WHERE w.SectionID = @sid ORDER BY w.RequestedAt, w.WaitlistID
      `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
