USE CourseRegistrationDB;
GO

-- =============================================
-- SP 1: ENROLL STUDENT (Complex — prerequisite check, conflict detection, waitlist)
-- =============================================
IF OBJECT_ID('dbo.sp_EnrollStudent','P') IS NOT NULL DROP PROCEDURE dbo.sp_EnrollStudent;
GO

CREATE PROCEDURE sp_EnrollStudent
    @EnrollmentNo VARCHAR(20),
    @SectionID INT,
    @Result VARCHAR(200) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @CourseID INT = (SELECT CourseID FROM Sections WHERE SectionID = @SectionID);

        -- 1. Check prerequisites
        IF EXISTS (
            SELECT 1 FROM Prerequisites p
            WHERE p.CourseID = @CourseID
            AND p.PrerequisiteCourseID NOT IN (
                SELECT s.CourseID FROM Enrollments e
                JOIN Sections s ON e.SectionID = s.SectionID
                WHERE e.EnrollmentNo = @EnrollmentNo AND e.Status = 'Completed'
            )
        )
        BEGIN
            SET @Result = 'FAILED: Prerequisites not met';
            ROLLBACK; RETURN;
        END

        -- 2. Check duplicate enrollment
        IF EXISTS (
            SELECT 1 FROM Enrollments
            WHERE EnrollmentNo = @EnrollmentNo AND SectionID = @SectionID
            AND Status IN ('Active','Waitlisted')
        )
        BEGIN
            SET @Result = 'FAILED: Already enrolled in this section';
            ROLLBACK; RETURN;
        END

        -- 3. Check same course different section
        IF EXISTS (
            SELECT 1 FROM Enrollments e
            JOIN Sections s ON e.SectionID = s.SectionID
            WHERE e.EnrollmentNo = @EnrollmentNo AND s.CourseID = @CourseID
            AND e.Status = 'Active'
        )
        BEGIN
            SET @Result = 'FAILED: Already enrolled in another section of this course';
            ROLLBACK; RETURN;
        END

        -- 4. Check time conflict
        IF EXISTS (
            SELECT 1 FROM Enrollments e
            JOIN TimeSlots t1 ON e.SectionID = t1.SectionID
            JOIN TimeSlots t2 ON t2.SectionID = @SectionID
            WHERE e.EnrollmentNo = @EnrollmentNo AND e.Status = 'Active'
            AND t1.DayOfWeek = t2.DayOfWeek
            AND t1.StartTime < t2.EndTime AND t2.StartTime < t1.EndTime
        )
        BEGIN
            SET @Result = 'FAILED: Schedule conflict detected';
            ROLLBACK; RETURN;
        END

        -- 5. Check seat availability with row-level lock
        DECLARE @Seats INT;
        SELECT @Seats = SeatsAvailable FROM Sections WITH (UPDLOCK, ROWLOCK)
        WHERE SectionID = @SectionID;

        IF @Seats > 0
        BEGIN
            INSERT INTO Enrollments(EnrollmentNo, SectionID, Status)
            VALUES(@EnrollmentNo, @SectionID, 'Active');

            UPDATE Sections SET SeatsAvailable = SeatsAvailable - 1
            WHERE SectionID = @SectionID;

            SET @Result = 'SUCCESS: Enrolled successfully';
            COMMIT;
        END
        ELSE
        BEGIN
            INSERT INTO Waitlist(EnrollmentNo, SectionID)
            VALUES(@EnrollmentNo, @SectionID);

            DECLARE @Q INT = (
                SELECT COUNT(*) FROM Waitlist WHERE SectionID = @SectionID);

            SET @Result = 'WAITLISTED: Queue size ' + CAST(@Q AS VARCHAR);
            COMMIT;
        END
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @Result = 'ERROR: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

-- =============================================
-- SP 2: DROP COURSE (with waitlist auto-promotion)
-- =============================================
IF OBJECT_ID('dbo.sp_DropCourse','P') IS NOT NULL DROP PROCEDURE dbo.sp_DropCourse;
GO

CREATE PROCEDURE sp_DropCourse
    @EnrollmentNo VARCHAR(20),
    @SectionID INT,
    @Result VARCHAR(200) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        UPDATE Enrollments SET Status = 'Dropped', DroppedAt = GETDATE()
        WHERE EnrollmentNo = @EnrollmentNo AND SectionID = @SectionID AND Status = 'Active';

        IF @@ROWCOUNT = 0
        BEGIN
            SET @Result = 'FAILED: No active enrollment found';
            ROLLBACK; RETURN;
        END

        UPDATE Sections SET SeatsAvailable = SeatsAvailable + 1
        WHERE SectionID = @SectionID;

        -- Auto-promote from waitlist (FIFO: oldest RequestedAt, then WaitlistID)
        DECLARE @NextStudent VARCHAR(20);
        SELECT TOP 1 @NextStudent = EnrollmentNo
        FROM Waitlist
        WHERE SectionID = @SectionID
        ORDER BY RequestedAt, WaitlistID;

        IF @NextStudent IS NOT NULL
        BEGIN
            INSERT INTO Enrollments(EnrollmentNo, SectionID, Status)
            VALUES(@NextStudent, @SectionID, 'Active');

            UPDATE Sections SET SeatsAvailable = SeatsAvailable - 1
            WHERE SectionID = @SectionID;

            DELETE FROM Waitlist WHERE EnrollmentNo = @NextStudent AND SectionID = @SectionID;
        END

        SET @Result = 'SUCCESS: Course dropped';
        COMMIT;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK;
        SET @Result = 'ERROR: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

-- =============================================
-- SP 3: GET ENROLLMENT REPORT (complex join)
-- =============================================
IF OBJECT_ID('dbo.sp_GetEnrollmentReport','P') IS NOT NULL DROP PROCEDURE dbo.sp_GetEnrollmentReport;
GO

CREATE PROCEDURE sp_GetEnrollmentReport
    @CourseID INT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        c.CourseCode, c.CourseName, s.SectionName,
        i.InstructorName,
        s.TotalSeats, s.SeatsAvailable,
        s.TotalSeats - s.SeatsAvailable AS Enrolled,
        (SELECT COUNT(*) FROM Waitlist w WHERE w.SectionID = s.SectionID) AS Waitlisted,
        CAST((s.TotalSeats - s.SeatsAvailable) * 100.0 / NULLIF(s.TotalSeats,0) AS DECIMAL(5,1)) AS CapacityPct
    FROM Sections s
    JOIN Courses c ON s.CourseID = c.CourseID
    LEFT JOIN Instructors i ON s.InstructorID = i.InstructorID
    WHERE (@CourseID IS NULL OR c.CourseID = @CourseID)
    AND s.IsActive = 1
    ORDER BY c.CourseCode, s.SectionName;
END;
GO

-- =============================================
-- SP 4: CONCURRENCY TEST
-- =============================================
IF OBJECT_ID('dbo.sp_TestConcurrency','P') IS NOT NULL DROP PROCEDURE dbo.sp_TestConcurrency;
GO

CREATE PROCEDURE sp_TestConcurrency
    @IsolationLevel VARCHAR(30),
    @SectionID INT,
    @Result NVARCHAR(MAX) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Start DATETIME2 = SYSDATETIME();
    DECLARE @Seats1 INT, @Seats2 INT;

    IF @IsolationLevel = 'READ_COMMITTED'
        SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
    ELSE IF @IsolationLevel = 'SERIALIZABLE'
        SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
    ELSE IF @IsolationLevel = 'READ_UNCOMMITTED'
        SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    BEGIN TRANSACTION;
    SELECT @Seats1 = SeatsAvailable FROM Sections WHERE SectionID = @SectionID;
    WAITFOR DELAY '00:00:01';
    SELECT @Seats2 = SeatsAvailable FROM Sections WHERE SectionID = @SectionID;
    COMMIT;

    DECLARE @Duration DECIMAL(10,2) = DATEDIFF(MICROSECOND, @Start, SYSDATETIME()) / 1000.0;

    INSERT INTO QueryMetrics(QueryName, ExecutionTimeMs, IsolationLevel)
    VALUES('ConcurrencyTest', @Duration, @IsolationLevel);

    SET @Result = '{"firstRead":' + CAST(@Seats1 AS VARCHAR) +
        ',"secondRead":' + CAST(@Seats2 AS VARCHAR) +
        ',"consistent":' + CASE WHEN @Seats1=@Seats2 THEN 'true' ELSE 'false' END +
        ',"durationMs":' + CAST(@Duration AS VARCHAR) +
        ',"isolationLevel":"' + @IsolationLevel + '"}';
END;
GO

-- =============================================
-- SP 5: INDEX PERFORMANCE ANALYSIS
-- =============================================
IF OBJECT_ID('dbo.sp_AnalyzeIndexPerformance','P') IS NOT NULL DROP PROCEDURE dbo.sp_AnalyzeIndexPerformance;
GO

CREATE PROCEDURE sp_AnalyzeIndexPerformance
    @QueryName VARCHAR(100),
    @TestQuery NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Start DATETIME2 = SYSDATETIME();

    SET STATISTICS IO ON;
    EXEC sp_executesql @TestQuery;
    SET STATISTICS IO OFF;

    DECLARE @Duration DECIMAL(10,2) = DATEDIFF(MICROSECOND, @Start, SYSDATETIME()) / 1000.0;

    INSERT INTO QueryMetrics(QueryName, QueryText, ExecutionTimeMs, RecordedAt)
    VALUES(@QueryName, @TestQuery, @Duration, GETDATE());
END;
GO

-- =============================================
-- SP 6: BACKUP DATABASE
-- =============================================
IF OBJECT_ID('dbo.sp_BackupDatabase','P') IS NOT NULL DROP PROCEDURE dbo.sp_BackupDatabase;
GO

CREATE PROCEDURE sp_BackupDatabase
    @BackupType VARCHAR(20),
    @BackupPath VARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Start DATETIME2 = GETDATE();
    DECLARE @BackupID INT;

    INSERT INTO BackupHistory(BackupType, BackupPath, StartedAt, Status)
    VALUES(@BackupType, @BackupPath, @Start, 'InProgress');
    SET @BackupID = SCOPE_IDENTITY();

    BEGIN TRY
        IF @BackupType = 'Full'
            BACKUP DATABASE CourseRegistrationDB TO DISK = @BackupPath WITH INIT, COMPRESSION;
        ELSE IF @BackupType = 'Differential'
            BACKUP DATABASE CourseRegistrationDB TO DISK = @BackupPath WITH DIFFERENTIAL, COMPRESSION;

        UPDATE BackupHistory SET CompletedAt = GETDATE(), Status = 'Success'
        WHERE BackupID = @BackupID;
    END TRY
    BEGIN CATCH
        UPDATE BackupHistory SET CompletedAt = GETDATE(), Status = 'Failed',
            ErrorMessage = ERROR_MESSAGE()
        WHERE BackupID = @BackupID;
    END CATCH
END;
GO

PRINT '=== All stored procedures created ===';
GO
