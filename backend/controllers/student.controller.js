const { sql, getPool } = require('../config/db');

function canViewStudent(req, enrollmentNo) {
  if (req.user.role === 'Admin' || req.user.role === 'Instructor') return true;
  if (req.user.role === 'Student' && req.user.enrollmentNo === enrollmentNo) return true;
  return false;
}

exports.getAll = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT s.*, 
        (SELECT COUNT(*) FROM Enrollments e WHERE e.EnrollmentNo=s.EnrollmentNo AND e.Status='Active') AS ActiveCourses,
        (SELECT COUNT(*) FROM Enrollments e WHERE e.EnrollmentNo=s.EnrollmentNo AND e.Status='Completed') AS CompletedCourses
      FROM Students s WHERE s.IsActive=1 ORDER BY s.EnrollmentNo
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    if (!canViewStudent(req, req.params.id)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    const pool = await getPool();
    const result = await pool.request()
      .input('eno', sql.VarChar, req.params.id)
      .query('SELECT * FROM Students WHERE EnrollmentNo = @eno');
    if (result.recordset.length === 0) return res.status(404).json({ error: 'Student not found' });
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEnrollments = async (req, res) => {
  try {
    if (!canViewStudent(req, req.params.id)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    const pool = await getPool();
    const result = await pool.request()
      .input('eno', sql.VarChar, req.params.id)
      .query(`
        SELECT e.EnrollmentID, e.SectionID, e.Status, e.Grade, e.EnrolledAt, e.DroppedAt,
          c.CourseCode, c.CourseName, c.CreditHours,
          s.SectionName, s.Semester,
          i.InstructorName,
          (SELECT t.DayOfWeek, CONVERT(VARCHAR(5),t.StartTime,108) AS StartTime,
                  CONVERT(VARCHAR(5),t.EndTime,108) AS EndTime, t.RoomNumber
           FROM TimeSlots t WHERE t.SectionID = s.SectionID FOR JSON PATH) AS Schedule
        FROM Enrollments e
        JOIN Sections s ON e.SectionID = s.SectionID
        JOIN Courses c ON s.CourseID = c.CourseID
        LEFT JOIN Instructors i ON s.InstructorID = i.InstructorID
        WHERE e.EnrollmentNo = @eno
        ORDER BY CASE e.Status WHEN 'Active' THEN 0 WHEN 'Waitlisted' THEN 1 ELSE 2 END, e.EnrolledAt DESC
      `);
    const enrollments = result.recordset.map(e => {
      if (e.Schedule) e.Schedule = JSON.parse(e.Schedule);
      return e;
    });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSchedule = async (req, res) => {
  try {
    if (!canViewStudent(req, req.params.id)) {
      return res.status(403).json({ error: 'Forbidden.' });
    }
    const pool = await getPool();
    const result = await pool.request()
      .input('eno', sql.VarChar, req.params.id)
      .query(`
        SELECT c.CourseCode, c.CourseName, sec.SectionName,
          t.DayOfWeek, CONVERT(VARCHAR(5),t.StartTime,108) AS StartTime,
          CONVERT(VARCHAR(5),t.EndTime,108) AS EndTime, t.RoomNumber,
          i.InstructorName
        FROM Enrollments e
        JOIN Sections sec ON e.SectionID = sec.SectionID
        JOIN Courses c ON sec.CourseID = c.CourseID
        JOIN TimeSlots t ON sec.SectionID = t.SectionID
        LEFT JOIN Instructors i ON sec.InstructorID = i.InstructorID
        WHERE e.EnrollmentNo = @eno AND e.Status = 'Active'
        ORDER BY CASE t.DayOfWeek 
          WHEN 'Monday' THEN 1 WHEN 'Tuesday' THEN 2 WHEN 'Wednesday' THEN 3 
          WHEN 'Thursday' THEN 4 WHEN 'Friday' THEN 5 END, t.StartTime
      `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
