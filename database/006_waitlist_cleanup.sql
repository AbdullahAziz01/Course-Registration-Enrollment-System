USE CourseRegistrationDB;
GO

/*
  Optional: drop legacy Waitlist.Position if your database was built from an older script.
  Current design uses FIFO: ORDER BY RequestedAt, WaitlistID (no Position).
*/

IF COL_LENGTH('dbo.Waitlist', 'Position') IS NOT NULL
BEGIN
    ALTER TABLE dbo.Waitlist DROP COLUMN Position;
    PRINT 'Dropped legacy column Waitlist.Position.';
END
ELSE
    PRINT 'Waitlist.Position not present — OK.';
GO

IF COL_LENGTH('dbo.Waitlist', 'RequestedAt') IS NULL
BEGIN
    ALTER TABLE dbo.Waitlist ADD RequestedAt DATETIME2 NOT NULL CONSTRAINT DF_Waitlist_RequestedAt DEFAULT (SYSUTCDATETIME());
    PRINT 'Added Waitlist.RequestedAt (required for FIFO waitlist).';
END
ELSE
    PRINT 'Waitlist.RequestedAt already exists — OK.';
GO

PRINT '=== Waitlist cleanup finished ===';
GO
