USE CourseRegistrationDB;
GO

-- Seed Students
INSERT INTO Students (EnrollmentNo, StudentName, Email, Phone, Department, Semester, CGPA) VALUES
('FA21-BCS-001','Ali Ahmed','ali.ahmed@bahria.edu.pk','0300-1234567','Computer Science',7,3.45),
('FA21-BCS-002','Ahmed Khan','ahmed.khan@bahria.edu.pk','0301-2345678','Computer Science',7,3.20),
('FA21-BCS-003','Sara Malik','sara.malik@bahria.edu.pk','0302-3456789','Computer Science',7,3.78),
('FA21-BCS-004','Fatima Noor','fatima.noor@bahria.edu.pk','0303-4567890','Computer Science',7,3.55),
('FA21-BCS-005','Usman Tariq','usman.tariq@bahria.edu.pk','0304-5678901','Computer Science',7,2.90),
('FA22-BCS-010','Zainab Raza','zainab.raza@bahria.edu.pk','0305-6789012','Computer Science',5,3.60),
('FA22-BCS-011','Hassan Ali','hassan.ali@bahria.edu.pk','0306-7890123','Computer Science',5,3.10),
('FA22-BCS-012','Ayesha Siddiqui','ayesha.sid@bahria.edu.pk','0307-8901234','Computer Science',5,3.85),
('FA23-BCS-020','Bilal Hussain','bilal.h@bahria.edu.pk','0308-9012345','Software Engineering',3,3.30),
('FA23-BCS-021','Mehreen Shah','mehreen.s@bahria.edu.pk','0309-0123456','Software Engineering',3,3.70);
GO

-- Seed Courses
INSERT INTO Courses (CourseID, CourseCode, CourseName, CreditHours, Department, Description) VALUES
(101,'CS301','Database Systems',3,'CS','Fundamentals of relational databases, SQL, and normalization'),
(102,'CS302','Database Administration',3,'CS','Advanced DB administration: transactions, indexing, backup, recovery'),
(103,'CS201','Data Structures',3,'CS','Arrays, linked lists, trees, graphs, and algorithms'),
(104,'CS401','Software Engineering',3,'CS','Software development lifecycle and project management'),
(105,'CS303','Operating Systems',3,'CS','Process management, memory, file systems'),
(106,'CS202','Object Oriented Programming',3,'CS','OOP concepts using Java/C++'),
(107,'CS102','Programming Fundamentals',3,'CS','Introduction to programming using C/C++'),
(108,'CS403','Artificial Intelligence',3,'CS','Search algorithms, knowledge representation, ML basics');
GO

-- Seed Prerequisites
INSERT INTO Prerequisites (CourseID, PrerequisiteCourseID) VALUES
(101, 107),  -- DB Systems requires Programming Fundamentals
(102, 101),  -- DB Admin requires DB Systems
(103, 107),  -- Data Structures requires Programming Fundamentals
(104, 106),  -- SE requires OOP
(105, 103),  -- OS requires Data Structures
(106, 107),  -- OOP requires Programming Fundamentals
(108, 103);  -- AI requires Data Structures
GO

-- Seed Instructors
INSERT INTO Instructors (InstructorName, Department, Email, Designation) VALUES
('Dr. Muhammad Asif','Computer Science','m.asif@bahria.edu.pk','Associate Professor'),
('Dr. Sana Fatima','Computer Science','s.fatima@bahria.edu.pk','Assistant Professor'),
('Prof. Kamran Malik','Computer Science','k.malik@bahria.edu.pk','Professor'),
('Ms. Nadia Hassan','Software Engineering','n.hassan@bahria.edu.pk','Lecturer');
GO

-- Seed Sections
INSERT INTO Sections (CourseID, SectionName, InstructorID, SeatsAvailable, TotalSeats) VALUES
(101,'A',2,28,30),(101,'B',2,30,30),
(102,'A',1,2,30),(102,'B',1,30,30),  -- Section A nearly full for testing
(103,'A',3,15,30),(103,'B',4,20,30),
(104,'A',3,25,30),
(105,'A',2,30,30),
(106,'A',4,10,30),(106,'B',4,5,30),
(107,'A',3,30,30),(107,'B',4,30,30),
(108,'A',1,30,30);
GO

-- Seed TimeSlots
INSERT INTO TimeSlots (SectionID, DayOfWeek, StartTime, EndTime, RoomNumber) VALUES
(1,'Monday','09:00','10:30','CS-Lab-1'),(1,'Wednesday','09:00','10:30','CS-Lab-1'),
(2,'Monday','11:00','12:30','CS-Lab-2'),(2,'Wednesday','11:00','12:30','CS-Lab-2'),
(3,'Tuesday','09:00','10:30','CS-Lab-1'),(3,'Thursday','09:00','10:30','CS-Lab-1'),
(4,'Tuesday','11:00','12:30','CS-Lab-2'),(4,'Thursday','11:00','12:30','CS-Lab-2'),
(5,'Monday','14:00','15:30','Room-201'),(5,'Wednesday','14:00','15:30','Room-201'),
(6,'Tuesday','14:00','15:30','Room-201'),(6,'Thursday','14:00','15:30','Room-201'),
(7,'Friday','09:00','10:30','Room-301'),
(8,'Friday','11:00','12:30','Room-301'),
(9,'Monday','09:00','10:30','Room-302'),(9,'Wednesday','09:00','10:30','Room-302'),  -- Conflicts with Section 1
(10,'Monday','11:00','12:30','Room-302'),(10,'Wednesday','11:00','12:30','Room-302'),
(11,'Tuesday','09:00','10:30','Room-303'),(11,'Thursday','09:00','10:30','Room-303'),
(12,'Tuesday','11:00','12:30','Room-303'),(12,'Thursday','11:00','12:30','Room-303'),
(13,'Friday','14:00','15:30','CS-Lab-1');
GO

-- Seed some completed enrollments (for prerequisite testing)
INSERT INTO Enrollments (EnrollmentNo, SectionID, Status, Grade, CompletedAt) VALUES
('FA21-BCS-001',11,'Completed','A','2023-06-15'),  -- Ali completed Prog Fund
('FA21-BCS-001',5,'Completed','B+','2024-01-20'),  -- Ali completed DS
('FA21-BCS-001',1,'Completed','A-','2024-06-15'),  -- Ali completed DB Systems
('FA21-BCS-002',12,'Completed','B','2023-06-15'),  -- Ahmed completed Prog Fund
('FA21-BCS-002',6,'Completed','C+','2024-01-20'), -- Ahmed completed DS
('FA21-BCS-003',11,'Completed','A+','2023-06-15'), -- Sara completed Prog Fund
('FA21-BCS-003',5,'Completed','A','2024-01-20'),   -- Sara completed DS
('FA21-BCS-003',1,'Completed','A','2024-06-15'),   -- Sara completed DB Systems
('FA21-BCS-004',12,'Completed','B-','2023-06-15'), -- Fatima completed Prog Fund
('FA21-BCS-005',11,'Completed','C','2023-06-15');  -- Usman completed Prog Fund
GO

-- Seed Users — password for both: password
IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'admin')
INSERT INTO Users (Username, PasswordHash, Role, EnrollmentNo) VALUES
('admin','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Admin',NULL);
GO

IF NOT EXISTS (SELECT 1 FROM Users WHERE Username = 'ali.student')
INSERT INTO Users (Username, PasswordHash, Role, EnrollmentNo) VALUES
('ali.student','$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi','Student','FA21-BCS-001');
GO

PRINT '=== Seed data inserted successfully ===';
GO
