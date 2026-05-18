USE CourseRegistrationDB;
GO

-- Audit trigger for Enrollments
IF OBJECT_ID('dbo.trg_Enrollment_Audit','TR') IS NOT NULL DROP TRIGGER dbo.trg_Enrollment_Audit;
GO

CREATE TRIGGER trg_Enrollment_Audit ON Enrollments
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS(SELECT 1 FROM inserted) AND EXISTS(SELECT 1 FROM deleted)
        INSERT INTO AuditLog(TableName, Operation, RecordID, OldValues, NewValues, PerformedBy)
        SELECT 'Enrollments','UPDATE', CAST(i.EnrollmentID AS VARCHAR),
            (SELECT d.EnrollmentID,d.EnrollmentNo,d.SectionID,d.Status,d.Grade FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
            (SELECT i.EnrollmentID,i.EnrollmentNo,i.SectionID,i.Status,i.Grade FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
            SYSTEM_USER
        FROM inserted i JOIN deleted d ON i.EnrollmentID = d.EnrollmentID;
    ELSE IF EXISTS(SELECT 1 FROM inserted)
        INSERT INTO AuditLog(TableName, Operation, RecordID, NewValues, PerformedBy)
        SELECT 'Enrollments','INSERT', CAST(EnrollmentID AS VARCHAR),
            (SELECT inserted.EnrollmentID,inserted.EnrollmentNo,inserted.SectionID,inserted.Status FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
            SYSTEM_USER
        FROM inserted;
    ELSE IF EXISTS(SELECT 1 FROM deleted)
        INSERT INTO AuditLog(TableName, Operation, RecordID, OldValues, PerformedBy)
        SELECT 'Enrollments','DELETE', CAST(EnrollmentID AS VARCHAR),
            (SELECT deleted.EnrollmentID,deleted.EnrollmentNo,deleted.SectionID,deleted.Status FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
            SYSTEM_USER
        FROM deleted;
END;
GO

-- Audit trigger for Sections (seat changes)
IF OBJECT_ID('dbo.trg_Section_Audit','TR') IS NOT NULL DROP TRIGGER dbo.trg_Section_Audit;
GO

CREATE TRIGGER trg_Section_Audit ON Sections
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO AuditLog(TableName, Operation, RecordID, OldValues, NewValues, PerformedBy)
    SELECT 'Sections','UPDATE', CAST(i.SectionID AS VARCHAR),
        (SELECT d.SectionID,d.SeatsAvailable,d.TotalSeats FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
        (SELECT i.SectionID,i.SeatsAvailable,i.TotalSeats FOR JSON PATH, WITHOUT_ARRAY_WRAPPER),
        SYSTEM_USER
    FROM inserted i JOIN deleted d ON i.SectionID = d.SectionID;
END;
GO

-- Prevent over-enrollment trigger (safety net)
IF OBJECT_ID('dbo.trg_PreventOverEnrollment','TR') IS NOT NULL DROP TRIGGER dbo.trg_PreventOverEnrollment;
GO

CREATE TRIGGER trg_PreventOverEnrollment ON Sections
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM inserted WHERE SeatsAvailable < 0)
    BEGIN
        RAISERROR('Seat count cannot go below zero. Enrollment rejected.', 16, 1);
        ROLLBACK TRANSACTION;
    END
END;
GO

PRINT '=== All triggers created ===';
GO
