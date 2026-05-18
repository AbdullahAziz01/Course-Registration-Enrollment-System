const { sql, getPool } = require('../config/db');

exports.getAllCourses = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM Sections s WHERE s.CourseID = c.CourseID AND s.IsActive=1) AS SectionCount,
        (SELECT STRING_AGG(pc.CourseCode, ', ') FROM Prerequisites p 
         JOIN Courses pc ON p.PrerequisiteCourseID = pc.CourseID 
         WHERE p.CourseID = c.CourseID) AS PrerequisitesList
      FROM Courses c WHERE c.IsActive = 1 ORDER BY c.CourseCode
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCourseById = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT c.*, 
          (SELECT p.PrerequisiteCourseID, pc.CourseCode, pc.CourseName 
           FROM Prerequisites p JOIN Courses pc ON p.PrerequisiteCourseID=pc.CourseID 
           WHERE p.CourseID=c.CourseID FOR JSON PATH) AS Prerequisites
        FROM Courses c WHERE c.CourseID = @id
      `);
    if (result.recordset.length === 0) return res.status(404).json({ error: 'Course not found' });
    const course = result.recordset[0];
    if (course.Prerequisites) course.Prerequisites = JSON.parse(course.Prerequisites);
    res.json(course);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSections = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('cid', sql.Int, req.params.courseId)
      .query(`
        SELECT s.SectionID, s.SectionName, s.SeatsAvailable, s.TotalSeats, s.Semester,
          i.InstructorName, i.Designation,
          s.TotalSeats - s.SeatsAvailable AS Enrolled,
          CAST((s.TotalSeats - s.SeatsAvailable)*100.0 / NULLIF(s.TotalSeats,0) AS DECIMAL(5,1)) AS CapacityPct,
          (SELECT COUNT(*) FROM Waitlist w WHERE w.SectionID = s.SectionID) AS WaitlistCount,
          (SELECT t.DayOfWeek, CONVERT(VARCHAR(5),t.StartTime,108) AS StartTime,
                  CONVERT(VARCHAR(5),t.EndTime,108) AS EndTime, t.RoomNumber
           FROM TimeSlots t WHERE t.SectionID = s.SectionID FOR JSON PATH) AS Schedule
        FROM Sections s
        LEFT JOIN Instructors i ON s.InstructorID = i.InstructorID
        WHERE s.CourseID = @cid AND s.IsActive = 1
        ORDER BY s.SectionName
      `);
    const sections = result.recordset.map(s => {
      if (s.Schedule) s.Schedule = JSON.parse(s.Schedule);
      return s;
    });
    res.json(sections);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getEnrollmentReport = async (req, res) => {
  try {
    const pool = await getPool();
    const request = pool.request();
    if (req.query.courseId != null && req.query.courseId !== '') {
      request.input('CourseID', sql.Int, parseInt(req.query.courseId, 10));
    }
    const result = await request.execute('sp_GetEnrollmentReport');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
