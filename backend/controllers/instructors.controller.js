const { getPool } = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT InstructorID, InstructorName, Department, Email, Designation, IsActive
      FROM Instructors WHERE IsActive = 1
      ORDER BY InstructorName
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
