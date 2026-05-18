USE master;
GO
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'CourseRegistrationDB')
    CREATE DATABASE CourseRegistrationDB;
GO
USE CourseRegistrationDB;
GO

-- Drop in dependency order
IF OBJECT_ID('dbo.QueryMetrics','U') IS NOT NULL DROP TABLE dbo.QueryMetrics;
IF OBJECT_ID('dbo.BackupHistory','U') IS NOT NULL DROP TABLE dbo.BackupHistory;
IF OBJECT_ID('dbo.AuditLog','U') IS NOT NULL DROP TABLE dbo.AuditLog;
IF OBJECT_ID('dbo.TimeSlots','U') IS NOT NULL DROP TABLE dbo.TimeSlots;
IF OBJECT_ID('dbo.Waitlist','U') IS NOT NULL DROP TABLE dbo.Waitlist;
IF OBJECT_ID('dbo.Prerequisites','U') IS NOT NULL DROP TABLE dbo.Prerequisites;
IF OBJECT_ID('dbo.Enrollments','U') IS NOT NULL DROP TABLE dbo.Enrollments;
IF OBJECT_ID('dbo.Users','U') IS NOT NULL DROP TABLE dbo.Users;
IF OBJECT_ID('dbo.Sections','U') IS NOT NULL DROP TABLE dbo.Sections;
IF OBJECT_ID('dbo.Instructors','U') IS NOT NULL DROP TABLE dbo.Instructors;
IF OBJECT_ID('dbo.Courses','U') IS NOT NULL DROP TABLE dbo.Courses;
IF OBJECT_ID('dbo.Students','U') IS NOT NULL DROP TABLE dbo.Students;
GO

CREATE TABLE Students (
    EnrollmentNo VARCHAR(20) PRIMARY KEY,
    StudentName VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE,
    Phone VARCHAR(20),
    Department VARCHAR(100),
    Semester INT CHECK (Semester BETWEEN 1 AND 8),
    CGPA DECIMAL(3,2) CHECK (CGPA BETWEEN 0.00 AND 4.00),
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    IsActive BIT DEFAULT 1
);
GO

CREATE TABLE Courses (
    CourseID INT PRIMARY KEY,
    CourseCode VARCHAR(20) UNIQUE NOT NULL,
    CourseName VARCHAR(100) NOT NULL,
    CreditHours INT CHECK (CreditHours BETWEEN 1 AND 6) DEFAULT 3,
    Department VARCHAR(100),
    Description NVARCHAR(500),
    IsActive BIT DEFAULT 1
);
GO

CREATE TABLE Instructors (
    InstructorID INT IDENTITY(1,1) PRIMARY KEY,
    InstructorName VARCHAR(100) NOT NULL,
    Department VARCHAR(100),
    Email VARCHAR(100) UNIQUE,
    Designation VARCHAR(50),
    IsActive BIT DEFAULT 1
);
GO

CREATE TABLE Sections (
    SectionID INT IDENTITY(1,1) PRIMARY KEY,
    CourseID INT NOT NULL,
    SectionName CHAR(1) NOT NULL,
    InstructorID INT,
    SeatsAvailable INT CHECK (SeatsAvailable >= 0),
    TotalSeats INT NOT NULL DEFAULT 30,
    Semester VARCHAR(20) NOT NULL DEFAULT 'Spring 2026',
    IsActive BIT DEFAULT 1,
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID),
    FOREIGN KEY (InstructorID) REFERENCES Instructors(InstructorID),
    UNIQUE (CourseID, SectionName, Semester)
);
GO

CREATE TABLE Prerequisites (
    CourseID INT NOT NULL,
    PrerequisiteCourseID INT NOT NULL,
    PRIMARY KEY (CourseID, PrerequisiteCourseID),
    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID),
    FOREIGN KEY (PrerequisiteCourseID) REFERENCES Courses(CourseID),
    CHECK (CourseID <> PrerequisiteCourseID)
);
GO

CREATE TABLE Enrollments (
    EnrollmentID INT IDENTITY(1,1) PRIMARY KEY,
    EnrollmentNo VARCHAR(20) NOT NULL,
    SectionID INT NOT NULL,
    EnrolledAt DATETIME2 DEFAULT GETDATE(),
    Status VARCHAR(20) DEFAULT 'Active'
        CHECK (Status IN ('Active','Dropped','Waitlisted','Completed','Failed')),
    Grade VARCHAR(2) NULL,
    DroppedAt DATETIME2 NULL,
    CompletedAt DATETIME2 NULL,
    FOREIGN KEY (EnrollmentNo) REFERENCES Students(EnrollmentNo),
    FOREIGN KEY (SectionID) REFERENCES Sections(SectionID)
);
GO

CREATE TABLE Waitlist (
    WaitlistID INT IDENTITY(1,1) PRIMARY KEY,
    EnrollmentNo VARCHAR(20) NOT NULL,
    SectionID INT NOT NULL,
    RequestedAt DATETIME2 DEFAULT GETDATE(),
    FOREIGN KEY (EnrollmentNo) REFERENCES Students(EnrollmentNo),
    FOREIGN KEY (SectionID) REFERENCES Sections(SectionID),
    UNIQUE (EnrollmentNo, SectionID)
);
GO

CREATE TABLE Users (
    UserID INT IDENTITY(1,1) PRIMARY KEY,
    Username VARCHAR(50) UNIQUE NOT NULL,
    PasswordHash VARCHAR(255) NOT NULL,
    Role VARCHAR(20) CHECK (Role IN ('Admin','Student','Instructor')) NOT NULL,
    EnrollmentNo VARCHAR(20) NULL,
    InstructorID INT NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    LastLogin DATETIME2 NULL,
    IsActive BIT DEFAULT 1,
    FailedAttempts INT DEFAULT 0,
    LockedUntil DATETIME2 NULL,
    FOREIGN KEY (EnrollmentNo) REFERENCES Students(EnrollmentNo),
    FOREIGN KEY (InstructorID) REFERENCES Instructors(InstructorID)
);
GO

CREATE TABLE TimeSlots (
    SlotID INT IDENTITY(1,1) PRIMARY KEY,
    SectionID INT NOT NULL,
    DayOfWeek VARCHAR(10) CHECK (DayOfWeek IN ('Monday','Tuesday','Wednesday','Thursday','Friday')) NOT NULL,
    StartTime TIME NOT NULL,
    EndTime TIME NOT NULL,
    RoomNumber VARCHAR(20),
    FOREIGN KEY (SectionID) REFERENCES Sections(SectionID),
    CHECK (EndTime > StartTime)
);
GO

CREATE TABLE AuditLog (
    LogID INT IDENTITY(1,1) PRIMARY KEY,
    TableName VARCHAR(50) NOT NULL,
    Operation VARCHAR(10) CHECK (Operation IN ('INSERT','UPDATE','DELETE')) NOT NULL,
    RecordID VARCHAR(50),
    OldValues NVARCHAR(MAX),
    NewValues NVARCHAR(MAX),
    PerformedBy VARCHAR(100),
    PerformedAt DATETIME2 DEFAULT GETDATE()
);
GO

CREATE TABLE QueryMetrics (
    MetricID INT IDENTITY(1,1) PRIMARY KEY,
    QueryName VARCHAR(100) NOT NULL,
    QueryText NVARCHAR(MAX),
    ExecutionTimeMs DECIMAL(10,2),
    LogicalReads INT,
    PhysicalReads INT,
    RowsAffected INT,
    WithIndex BIT,
    IsolationLevel VARCHAR(30),
    RecordedAt DATETIME2 DEFAULT GETDATE()
);
GO

CREATE TABLE BackupHistory (
    BackupID INT IDENTITY(1,1) PRIMARY KEY,
    BackupType VARCHAR(20) CHECK (BackupType IN ('Full','Differential','Log')) NOT NULL,
    BackupPath VARCHAR(500) NOT NULL,
    SizeBytes BIGINT,
    StartedAt DATETIME2 NOT NULL,
    CompletedAt DATETIME2,
    Status VARCHAR(20) DEFAULT 'InProgress' CHECK (Status IN ('InProgress','Success','Failed')),
    ErrorMessage NVARCHAR(500)
);
GO

PRINT '=== All tables created successfully ===';
GO
