-- =====================================================
-- College AI System Database Schema
-- =====================================================
-- Created for MySQL Workbench
-- =====================================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `college_ai` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

-- Use the database
USE `college_ai`;

-- Drop existing tables if they exist (for fresh setup)
DROP TABLE IF EXISTS `subjects`;
DROP TABLE IF EXISTS `students`;

-- =====================================================
-- Table: students
-- Stores basic student information
-- =====================================================
CREATE TABLE `students` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `usn` VARCHAR(20) UNIQUE NOT NULL COMMENT 'University Seat Number - unique identifier',
    `name` VARCHAR(100) NOT NULL COMMENT 'Full name of the student',
    `department` VARCHAR(50) NOT NULL COMMENT 'Department/branch of study',
    `semester` INT NOT NULL COMMENT 'Current semester (1-8)',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    
    -- Indexes for better performance
    INDEX `idx_usn` (`usn`),
    INDEX `idx_department` (`department`),
    INDEX `idx_semester` (`semester`)
) ENGINE=InnoDB COMMENT='Student basic information table';

-- =====================================================
-- Table: subjects
-- Stores subject-wise performance data for each student
-- =====================================================
CREATE TABLE `subjects` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `student_id` INT NOT NULL COMMENT 'Foreign key to students table',
    `subject_name` VARCHAR(100) NOT NULL COMMENT 'Name of the subject/course',
    `ia1` INT DEFAULT 0 COMMENT 'Internal Assessment 1 score (0-20)',
    `ia2` INT DEFAULT 0 COMMENT 'Internal Assessment 2 score (0-20)',
    `ia3` INT DEFAULT 0 COMMENT 'Internal Assessment 3 score (0-20)',
    `assignment` INT DEFAULT 0 COMMENT 'Assignment score (0-10)',
    `attendance` INT DEFAULT 0 COMMENT 'Attendance percentage (0-100)',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
    
    -- Foreign key constraint
    FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE CASCADE,
    
    -- Indexes for better performance
    INDEX `idx_student_id` (`student_id`),
    INDEX `idx_subject_name` (`subject_name`),
    INDEX `idx_ia_avg` ((`ia1` + `ia2` + `ia3`) / 3),
    INDEX `idx_attendance` (`attendance`)
) ENGINE=InnoDB COMMENT='Subject-wise performance data table';

-- =====================================================
-- Insert sample data for testing (optional)
-- =====================================================

-- Sample Student 1
INSERT INTO `students` (`usn`, `name`, `department`, `semester`) VALUES 
('4JC21CS001', 'John Doe', 'Computer Science', 5);

INSERT INTO `subjects` (`student_id`, `subject_name`, `ia1`, `ia2`, `ia3`, `assignment`, `attendance`) VALUES 
(1, 'Mathematics', 18, 17, 19, 9, 85),
(1, 'Data Structures', 16, 18, 17, 8, 92),
(1, 'Database Systems', 15, 16, 18, 7, 78),
(1, 'Web Development', 19, 18, 20, 10, 95);

-- Sample Student 2
INSERT INTO `students` (`usn`, `name`, `department`, `semester`) VALUES 
('4JC21CS002', 'Jane Smith', 'Computer Science', 5);

INSERT INTO `subjects` (`student_id`, `subject_name`, `ia1`, `ia2`, `ia3`, `assignment`, `attendance`) VALUES 
(2, 'Mathematics', 12, 14, 13, 6, 65),
(2, 'Data Structures', 8, 10, 9, 5, 55),
(2, 'Database Systems', 11, 12, 10, 6, 70),
(2, 'Web Development', 15, 14, 16, 8, 80);

-- Sample Student 3 (At Risk)
INSERT INTO `students` (`usn`, `name`, `department`, `semester`) VALUES 
('4JC21CS003', 'Bob Johnson', 'Computer Science', 5);

INSERT INTO `subjects` (`student_id`, `subject_name`, `ia1`, `ia2`, `ia3`, `assignment`, `attendance`) VALUES 
(3, 'Mathematics', 6, 7, 5, 3, 45),
(3, 'Data Structures', 5, 6, 4, 2, 40),
(3, 'Database Systems', 7, 8, 6, 3, 50),
(3, 'Web Development', 8, 7, 9, 4, 55);

-- =====================================================
-- Useful Views for Analytics (Optional)
-- =====================================================

-- View: Student Performance Summary
CREATE OR REPLACE VIEW `student_performance_summary` AS
SELECT 
    s.id,
    s.usn,
    s.name,
    s.department,
    s.semester,
    COUNT(sub.id) as total_subjects,
    ROUND(AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3), 2) as ia_average,
    ROUND(AVG(sub.attendance), 2) as attendance_average,
    CASE 
        WHEN AVG(sub.attendance) < 50 OR AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) < 8 THEN 'HIGH'
        WHEN AVG(sub.attendance) < 60 OR AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) < 12 THEN 'MEDIUM'
        ELSE 'LOW'
    END as risk_level,
    CASE 
        WHEN AVG(sub.attendance) >= 75 AND AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) >= 15 THEN 'PASS'
        ELSE 'FAIL'
    END as predicted_status
FROM students s
LEFT JOIN subjects sub ON s.id = sub.student_id
GROUP BY s.id, s.usn, s.name, s.department, s.semester;

-- =====================================================
-- Stored Procedures for Common Operations (Optional)
-- =====================================================

DELIMITER //

-- Procedure: Get Statistics Dashboard Data
CREATE PROCEDURE `GetDashboardStatistics`()
BEGIN
    -- Total Students
    SELECT COUNT(*) as total_students FROM students;
    
    -- Average Attendance
    SELECT COALESCE(AVG(attendance), 0) as avg_attendance FROM subjects;
    
    -- Low Attendance Count (<60%)
    SELECT COUNT(DISTINCT s.id) as low_attendance_count 
    FROM students s 
    JOIN subjects sub ON s.id = sub.student_id 
    WHERE sub.attendance < 60;
    
    -- Low IA Count (average IA < 10)
    SELECT COUNT(*) as low_ia_count
    FROM (
        SELECT s.id, AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) as avg_ia
        FROM students s 
        JOIN subjects sub ON s.id = sub.student_id 
        GROUP BY s.id
        HAVING avg_ia < 10
    ) as low_ia_students;
    
    -- Pass Percentage
    SELECT 
        CASE 
            WHEN (SELECT COUNT(*) FROM students) = 0 THEN 0
            ELSE ROUND(
                (COUNT(*) / (SELECT COUNT(*) FROM students)) * 100, 2
            )
        END as pass_percentage
    FROM (
        SELECT s.id
        FROM students s 
        JOIN subjects sub ON s.id = sub.student_id 
        GROUP BY s.id 
        HAVING AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) >= 15 AND AVG(sub.attendance) >= 75
    ) as passing_students;
    
    -- At Risk Students
    SELECT COUNT(*) as at_risk_students
    FROM (
        SELECT s.id
        FROM students s 
        JOIN subjects sub ON s.id = sub.student_id 
        GROUP BY s.id 
        HAVING AVG((sub.ia1 + sub.ia2 + sub.ia3) / 3) < 10 OR AVG(sub.attendance) < 60
    ) as at_risk;
END//

DELIMITER ;

-- =====================================================
-- Database Documentation
-- =====================================================

/*
TABLE STRUCTURE:

1. students table:
   - id: Primary key, auto-increment
   - usn: Unique University Seat Number (string, 20 chars)
   - name: Student full name (string, 100 chars)
   - department: Department/branch (string, 50 chars)
   - semester: Current semester (integer, 1-8)
   - created_at/updated_at: Timestamps

2. subjects table:
   - id: Primary key, auto-increment
   - student_id: Foreign key to students.id
   - subject_name: Subject/course name (string, 100 chars)
   - ia1, ia2, ia3: Internal assessment scores (0-20)
   - assignment: Assignment score (0-10)
   - attendance: Attendance percentage (0-100)
   - created_at/updated_at: Timestamps

RELATIONSHIPS:
- One student can have multiple subjects (1:N relationship)
- Deleting a student automatically deletes their subject records (CASCADE)

INDEXES:
- Optimized for common queries on USN, department, semester
- Performance indexes for IA averages and attendance

BUSINESS LOGIC:
- IA scores: 0-20 points each
- Assignment: 0-10 points
- Attendance: 0-100 percentage
- Risk calculation based on attendance < 60% and IA average < 10
- Pass criteria: IA average >= 15 AND attendance >= 75%

USAGE:
1. Execute this script in MySQL Workbench
2. The database 'college_ai' will be created
3. Sample data will be inserted for testing
4. Views and stored procedures are available for analytics
*/

-- =====================================================
-- Verification Queries (Run to verify setup)
-- =====================================================

-- Check if tables were created successfully
SHOW TABLES;

-- Verify sample data
SELECT * FROM students;
SELECT * FROM subjects;

-- Test the performance summary view
SELECT * FROM student_performance_summary;

-- Test the stored procedure
CALL GetDashboardStatistics();
