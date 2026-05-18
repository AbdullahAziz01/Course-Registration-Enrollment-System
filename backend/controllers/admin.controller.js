const { sql, getPool } = require('../config/db');

function bindAuditFilters(request, query) {
  let where = '1=1';
  const { table, operation, from, to } = query;
  if (table) {
    request.input('table', sql.VarChar, table);
    where += ' AND TableName=@table';
  }
  if (operation) {
    request.input('op', sql.VarChar, operation);
    where += ' AND Operation=@op';
  }
  if (from) {
    request.input('from', sql.DateTime2, from);
    where += ' AND PerformedAt>=@from';
  }
  if (to) {
    request.input('to', sql.DateTime2, to);
    where += ' AND PerformedAt<=@to';
  }
  return where;
}

// Audit Log with filtering
exports.getAuditLog = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const pool = await getPool();

    const countReq = pool.request();
    const where = bindAuditFilters(countReq, req.query);
    const countResult = await countReq.query(`SELECT COUNT(*) AS total FROM AuditLog WHERE ${where}`);

    const dataReq = pool.request();
    bindAuditFilters(dataReq, req.query);
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    dataReq.input('offset', sql.Int, offset);
    dataReq.input('limit', sql.Int, parseInt(limit, 10));

    const result = await dataReq.query(`
      SELECT * FROM AuditLog WHERE ${where}
      ORDER BY PerformedAt DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `);

    res.json({
      data: result.recordset,
      total: countResult.recordset[0].total,
      page: parseInt(page, 10),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Concurrency test
exports.testConcurrency = async (req, res) => {
  try {
    const { isolationLevel, sectionId } = req.body;
    const pool = await getPool();
    const result = await pool.request()
      .input('IsolationLevel', sql.VarChar, isolationLevel || 'READ_COMMITTED')
      .input('SectionID', sql.Int, sectionId || 3)
      .output('Result', sql.NVarChar(sql.MAX))
      .execute('sp_TestConcurrency');

    res.json(JSON.parse(result.output.Result));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Query metrics
exports.getQueryMetrics = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT * FROM QueryMetrics ORDER BY RecordedAt DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Index analysis
exports.getIndexAnalysis = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT 
        OBJECT_NAME(s.object_id) AS TableName,
        i.name AS IndexName, i.type_desc AS IndexType,
        s.user_seeks, s.user_scans, s.user_lookups, s.user_updates,
        s.last_user_seek, s.last_user_scan
      FROM sys.dm_db_index_usage_stats s
      JOIN sys.indexes i ON s.object_id = i.object_id AND s.index_id = i.index_id
      WHERE s.database_id = DB_ID() AND OBJECT_NAME(s.object_id) NOT LIKE 'sys%'
      ORDER BY s.user_seeks + s.user_scans DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Trigger backup
exports.triggerBackup = async (req, res) => {
  try {
    const { backupType } = req.body;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupPath = `${process.env.BACKUP_PATH || 'D:\\\\Backups'}\\\\CourseRegistrationDB_${backupType}_${timestamp}.bak`;

    const pool = await getPool();
    await pool.request()
      .input('BackupType', sql.VarChar, backupType || 'Full')
      .input('BackupPath', sql.VarChar, backupPath)
      .execute('sp_BackupDatabase');

    res.json({ message: `${backupType} backup initiated`, path: backupPath });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Backup history
exports.getBackupHistory = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query('SELECT * FROM BackupHistory ORDER BY StartedAt DESC');
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Dashboard stats
exports.getDashboardStats = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM Students WHERE IsActive=1) AS totalStudents,
        (SELECT COUNT(*) FROM Courses WHERE IsActive=1) AS totalCourses,
        (SELECT COUNT(*) FROM Sections WHERE IsActive=1) AS totalSections,
        (SELECT COUNT(*) FROM Enrollments WHERE Status='Active') AS activeEnrollments,
        (SELECT COUNT(*) FROM Waitlist) AS totalWaitlisted,
        (SELECT COUNT(*) FROM AuditLog) AS totalAuditEntries,
        (SELECT COUNT(*) FROM Users WHERE IsActive=1) AS totalUsers
    `);
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Users management
exports.getUsers = async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query(`
      SELECT UserID, Username, Role, EnrollmentNo, CreatedAt, LastLogin, IsActive, FailedAttempts
      FROM Users ORDER BY CreatedAt DESC
    `);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.searchStudents = async (req, res) => {
  try {
    const search = (req.query.q || '').trim();
    const pool = await getPool();
    const request = pool.request();

    let queryText = `
      SELECT s.EnrollmentNo, s.StudentName, s.Department, s.Semester, s.CGPA,
        (SELECT COUNT(*) FROM Enrollments e WHERE e.EnrollmentNo = s.EnrollmentNo AND e.Status = 'Active') AS ActiveCourses,
        (SELECT COUNT(*) FROM Enrollments e WHERE e.EnrollmentNo = s.EnrollmentNo AND e.Status = 'Completed') AS CompletedCourses
      FROM Students s
      WHERE s.IsActive = 1`;

    if (search) {
      request.input('q', sql.VarChar, `%${search}%`);
      queryText += ` AND (s.EnrollmentNo LIKE @q OR s.StudentName LIKE @q)`;
      queryText += ` ORDER BY s.EnrollmentNo`;
    } else {
      queryText += ` ORDER BY s.EnrollmentNo OFFSET 0 ROWS FETCH NEXT 100 ROWS ONLY`;
    }

    const result = await request.query(queryText);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateEnrollmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, grade } = req.body;
    const allowed = ['Active', 'Completed', 'Dropped', 'Failed'];

    if (!allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const pool = await getPool();
    const request = pool.request().input('id', sql.Int, id).input('status', sql.VarChar, status);

    let queryText = `UPDATE Enrollments SET Status = @status`;
    if (status === 'Completed' || status === 'Failed') {
      queryText += `, CompletedAt = COALESCE(CompletedAt, GETDATE())`;
    }
    if (status === 'Dropped') {
      queryText += `, DroppedAt = COALESCE(DroppedAt, GETDATE())`;
    }
    if (grade) {
      request.input('grade', sql.VarChar, grade);
      queryText += `, Grade = @grade`;
    }
    queryText += ` WHERE EnrollmentID = @id`;

    const result = await request.query(queryText + `; SELECT @@ROWCOUNT AS RowsAffected`);

    if (result.recordset[0]?.RowsAffected === 0) {
      return res.status(404).json({ error: 'Enrollment record not found.' });
    }

    res.json({ message: 'Enrollment status updated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('uid', sql.Int, req.params.id)
      .query('UPDATE Users SET IsActive = CASE WHEN IsActive=1 THEN 0 ELSE 1 END WHERE UserID=@uid');
    res.json({ message: 'User status toggled.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
