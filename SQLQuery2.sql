--Create Tables
CREATE TABLE Students(
    EnrollmentNo VARCHAR(20) PRIMARY KEY,
    StudentName VARCHAR(50) NOT NULL
);

CREATE TABLE Courses(
    CourseID INT PRIMARY KEY,
    CourseName VARCHAR(50) NOT NULL
);

CREATE TABLE Sections(
    SectionID INT PRIMARY KEY,
    CourseID INT,
    Section CHAR(1),   -- A, B, C
    SeatsAvailable INT CHECK (SeatsAvailable >= 0),

    FOREIGN KEY (CourseID) REFERENCES Courses(CourseID)
);

CREATE TABLE Enrollments(
    EnrollmentID INT IDENTITY(1,1) PRIMARY KEY,
    EnrollmentNo VARCHAR(20),
    SectionID INT,

    FOREIGN KEY (EnrollmentNo) REFERENCES Students(EnrollmentNo),
    FOREIGN KEY (SectionID) REFERENCES Sections(SectionID)
);

--Insert Sample Data
INSERT INTO Students VALUES
('FA21-BCS-001','Ali'),
('FA21-BCS-002','Ahmed'),
('FA21-BCS-003','Sara');

INSERT INTO Courses VALUES
(101,'Database Systems');

INSERT INTO Sections VALUES
(1,101,'A',2),
(2,101,'B',2);
GO

--Create Transaction Stored Procedure

CREATE PROCEDURE EnrollStudent
    @EnrollmentNo VARCHAR(20),
    @SectionID INT
AS
BEGIN

    BEGIN TRANSACTION;

    IF (SELECT SeatsAvailable FROM Sections WHERE SectionID=@SectionID) > 0
    BEGIN

        INSERT INTO Enrollments(EnrollmentNo, SectionID)
        VALUES(@EnrollmentNo, @SectionID);

        UPDATE Sections
        SET SeatsAvailable = SeatsAvailable - 1
        WHERE SectionID=@SectionID;

        COMMIT TRANSACTION;
        PRINT 'Enrollment Successful';

    END

    ELSE
    BEGIN
        ROLLBACK TRANSACTION;
        PRINT 'No Seats Available';
    END

END;
GO

--Test the Prototype
EXEC EnrollStudent 'FA21-BCS-001',1;
EXEC EnrollStudent 'FA21-BCS-002',1;
EXEC EnrollStudent 'FA21-BCS-003',1;

--Show Index Optimization
SELECT * FROM Enrollments
WHERE EnrollmentNo='FA21-BCS-001';

CREATE INDEX idx_enrollment
ON Enrollments(EnrollmentNo);

--Show Backup Command
BACKUP DATABASE CourseRegistrationDB
TO DISK = 'D:\CourseRegistrationDB.bak';