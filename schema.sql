-- ========================================================
-- Automated Timetable Conflict Detector - Database Schema
-- Database: MySQL 8.0+
-- Run this script directly in MySQL Workbench
-- ========================================================

DROP DATABASE IF EXISTS timetable_db;
CREATE DATABASE timetable_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE timetable_db;

-- 1. Teachers Table
CREATE TABLE teachers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(30) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    department VARCHAR(80) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Classrooms Table
CREATE TABLE classrooms (
    id INT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(30) NOT NULL UNIQUE,
    building VARCHAR(60) NOT NULL,
    capacity INT NOT NULL,
    room_type ENUM('Lecture Hall', 'Computer Lab', 'Seminar Room') DEFAULT 'Lecture Hall',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 3. Courses Table
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_code VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(120) NOT NULL,
    credits INT NOT NULL DEFAULT 3,
    department VARCHAR(80) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Sections / Cohorts Table
CREATE TABLE sections (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section_name VARCHAR(40) NOT NULL UNIQUE,
    student_count INT NOT NULL,
    department VARCHAR(80) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Timetable Schedule Entries Table
CREATE TABLE schedule_entries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    classroom_id INT NOT NULL,
    course_id INT NOT NULL,
    section_id INT NOT NULL,
    day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    academic_term VARCHAR(30) DEFAULT 'Fall 2026',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_schedule_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    CONSTRAINT fk_schedule_classroom FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_schedule_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_schedule_section FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE,
    CONSTRAINT chk_time_window CHECK (start_time < end_time)
) ENGINE=InnoDB;

-- 6. Faculty Leave & Substitute Handler Table (Phase 2)
CREATE TABLE faculty_leaves (
    id INT AUTO_INCREMENT PRIMARY KEY,
    teacher_id INT NOT NULL,
    substitute_teacher_id INT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason VARCHAR(255) NOT NULL,
    status ENUM('APPROVED', 'PENDING', 'CANCELLED') DEFAULT 'APPROVED',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_leave_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    CONSTRAINT fk_leave_substitute FOREIGN KEY (substitute_teacher_id) REFERENCES teachers(id) ON DELETE SET NULL,
    CONSTRAINT chk_leave_dates CHECK (start_date <= end_date)
) ENGINE=InnoDB;

-- 7. Cross-Device User Workspace Sync Table
CREATE TABLE user_workspaces (
    email VARCHAR(120) PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    workspace_json LONGTEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ========================================================
-- Expanded Seed Data (Indian Faculty & Resources)
-- ========================================================

-- Teachers (10 Faculty Members)
INSERT INTO teachers (employee_code, full_name, email, department) VALUES
('EMP101', 'Dr. Rajesh Sharma', 'rajesh.sharma@chitkara.edu.in', 'Computer Science'),
('EMP102', 'Prof. Ananya Iyer', 'ananya.iyer@chitkara.edu.in', 'Computer Science'),
('EMP103', 'Dr. Vikramaditya Nair', 'vikram.nair@chitkara.edu.in', 'Information Technology'),
('EMP104', 'Prof. Priya Deshmukh', 'priya.deshmukh@chitkara.edu.in', 'Mathematics'),
('EMP105', 'Dr. Siddharth Verma', 'siddharth.verma@chitkara.edu.in', 'Computer Science'),
('EMP106', 'Prof. Kavita Kulkarni', 'kavita.kulkarni@chitkara.edu.in', 'Artificial Intelligence'),
('EMP107', 'Dr. Arjun Malhotra', 'arjun.malhotra@chitkara.edu.in', 'Data Science'),
('EMP108', 'Prof. Neha Kapoor', 'neha.kapoor@chitkara.edu.in', 'Electronics & Comm.'),
('EMP109', 'Dr. Rohan Chatterjee', 'rohan.chatterjee@chitkara.edu.in', 'Computer Science'),
('EMP110', 'Prof. Meera Krishnan', 'meera.krishnan@chitkara.edu.in', 'Mathematics');

-- Classrooms & Labs (8 Venues)
INSERT INTO classrooms (room_number, building, capacity, room_type) VALUES
('LH-101', 'Turing Academic Block', 70, 'Lecture Hall'),
('LH-102', 'Turing Academic Block', 60, 'Lecture Hall'),
('LH-103', 'Ramanujan Block', 55, 'Lecture Hall'),
('LH-204', 'Ramanujan Block', 45, 'Lecture Hall'),
('LAB-201', 'Computing Hub', 40, 'Computer Lab'),
('LAB-202', 'Computing Hub', 35, 'Computer Lab'),
('LAB-305', 'AI & Robotics Wing', 30, 'Computer Lab'),
('SEM-301', 'Aryabhata Hall', 25, 'Seminar Room');

-- Courses / Subjects (8 Subjects)
INSERT INTO courses (course_code, title, credits, department) VALUES
('CS101', 'Data Structures & Algorithms', 4, 'Computer Science'),
('CS202', 'Database Management Systems', 4, 'Computer Science'),
('CS304', 'Object-Oriented Programming in Java', 4, 'Computer Science'),
('AI401', 'Machine Learning Foundations', 3, 'Artificial Intelligence'),
('DS302', 'Big Data & Analytics', 3, 'Data Science'),
('IT301', 'Computer Networks & Security', 3, 'Information Technology'),
('MATH105', 'Discrete Mathematics', 3, 'Mathematics'),
('EC201', 'Digital Logic & Microprocessors', 3, 'Electronics & Comm.');

-- Student Sections / Cohorts (6 Sections)
INSERT INTO sections (section_name, student_count, department) VALUES
('CSE-3A', 55, 'Computer Science'),
('CSE-3B', 50, 'Computer Science'),
('CSE-3C', 42, 'Computer Science'),
('AI-DS-A', 35, 'Artificial Intelligence'),
('IT-3A', 32, 'Information Technology'),
('ECE-3A', 45, 'Electronics & Comm.');

-- Initial Valid Schedule Entries
INSERT INTO schedule_entries (teacher_id, classroom_id, course_id, section_id, day_of_week, start_time, end_time, academic_term) VALUES
(1, 1, 1, 1, 'Monday', '09:00:00', '10:30:00', 'Fall 2026'),
(2, 5, 2, 2, 'Monday', '10:30:00', '12:00:00', 'Fall 2026'),
(3, 2, 6, 5, 'Tuesday', '10:30:00', '12:00:00', 'Fall 2026'),
(4, 3, 7, 1, 'Wednesday', '13:30:00', '15:00:00', 'Fall 2026'),
(5, 6, 3, 3, 'Thursday', '09:00:00', '10:30:00', 'Fall 2026'),
(6, 7, 4, 4, 'Friday', '11:00:00', '12:30:00', 'Fall 2026'),
(7, 4, 5, 4, 'Wednesday', '10:30:00', '12:00:00', 'Fall 2026'),
(8, 2, 8, 6, 'Thursday', '13:30:00', '15:00:00', 'Fall 2026');

-- Initial Faculty Leaves (Phase 2)
INSERT INTO faculty_leaves (teacher_id, substitute_teacher_id, start_date, end_date, reason, status) VALUES
(3, 9, '2026-12-08', '2026-12-12', 'Medical Leave', 'APPROVED'),
(4, 10, '2026-12-09', '2026-12-11', 'National Mathematics Conference', 'APPROVED');
