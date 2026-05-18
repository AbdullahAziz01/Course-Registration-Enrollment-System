USE CourseRegistrationDB;
GO

-- Idempotent indexes for performance (DAM / registration experiments)

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_enrollments_student' AND object_id = OBJECT_ID('dbo.Enrollments'))
    CREATE INDEX idx_enrollments_student ON Enrollments(EnrollmentNo);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_enrollments_section' AND object_id = OBJECT_ID('dbo.Enrollments'))
    CREATE INDEX idx_enrollments_section ON Enrollments(SectionID);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_enrollments_status' AND object_id = OBJECT_ID('dbo.Enrollments'))
    CREATE INDEX idx_enrollments_status ON Enrollments(Status);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_enrollments_covering' AND object_id = OBJECT_ID('dbo.Enrollments'))
    CREATE INDEX idx_enrollments_covering
        ON Enrollments(EnrollmentNo, SectionID) INCLUDE (Status, Grade, EnrolledAt);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_sections_course' AND object_id = OBJECT_ID('dbo.Sections'))
    CREATE INDEX idx_sections_course ON Sections(CourseID);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_sections_semester' AND object_id = OBJECT_ID('dbo.Sections'))
    CREATE INDEX idx_sections_semester ON Sections(Semester);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_waitlist_section' AND object_id = OBJECT_ID('dbo.Waitlist'))
    CREATE INDEX idx_waitlist_section ON Waitlist(SectionID, RequestedAt, WaitlistID);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_timeslots_section' AND object_id = OBJECT_ID('dbo.TimeSlots'))
    CREATE INDEX idx_timeslots_section ON TimeSlots(SectionID);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_timeslots_day' AND object_id = OBJECT_ID('dbo.TimeSlots'))
    CREATE INDEX idx_timeslots_day ON TimeSlots(DayOfWeek, StartTime);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_audit_table_op' AND object_id = OBJECT_ID('dbo.AuditLog'))
    CREATE INDEX idx_audit_table_op ON AuditLog(TableName, Operation);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_audit_date' AND object_id = OBJECT_ID('dbo.AuditLog'))
    CREATE INDEX idx_audit_date ON AuditLog(PerformedAt DESC);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_users_role' AND object_id = OBJECT_ID('dbo.Users'))
    CREATE INDEX idx_users_role ON Users(Role);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_users_enrollment' AND object_id = OBJECT_ID('dbo.Users'))
    CREATE INDEX idx_users_enrollment ON Users(EnrollmentNo);

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_metrics_query' AND object_id = OBJECT_ID('dbo.QueryMetrics'))
    CREATE INDEX idx_metrics_query ON QueryMetrics(QueryName);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_metrics_date' AND object_id = OBJECT_ID('dbo.QueryMetrics'))
    CREATE INDEX idx_metrics_date ON QueryMetrics(RecordedAt DESC);

PRINT '=== Indexes ensured ===';
GO
