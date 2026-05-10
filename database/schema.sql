-- ============================================
-- Quiz Application Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS quizdb;
USE quizdb;

-- Users Table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'USER') DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories Table
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Questions Table
CREATE TABLE questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_id BIGINT,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    correct_answer ENUM('A','B','C','D') NOT NULL,
    difficulty ENUM('EASY','MEDIUM','HARD') DEFAULT 'MEDIUM',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Quiz Sessions Table
CREATE TABLE quiz_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category_id BIGINT,
    total_questions INT NOT NULL,
    correct_answers INT DEFAULT 0,
    score DECIMAL(5,2) DEFAULT 0.0,
    time_taken INT DEFAULT 0,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Quiz Answers Table (stores user answers per session)
CREATE TABLE quiz_answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    selected_answer ENUM('A','B','C','D'),
    is_correct BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (session_id) REFERENCES quiz_sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
);

-- ============================================
-- Seed Data
-- ============================================

INSERT INTO users (username, email, password, role) VALUES
('admin', 'admin@quiz.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN'),
('john_doe', 'john@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'USER');
-- Default password: password123

INSERT INTO categories (name, description) VALUES
('General Knowledge', 'Test your general knowledge across various topics'),
('Science', 'Questions about physics, chemistry, biology and more'),
('Technology', 'Questions about computers, software, and tech trends'),
('History', 'Historical events and personalities from around the world');

INSERT INTO questions 
(category_id, question_text, option_a, option_b, option_c, option_d, correct_answer, difficulty) 
VALUES

(1, 'What is the capital of France?', 'London', 'Berlin', 'Paris', 'Madrid', 'C', 'EASY'),
(1, 'Which planet is known as the Red Planet?', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'B', 'EASY'),
(1, 'What is the largest ocean on Earth?', 'Atlantic', 'Indian', 'Arctic', 'Pacific', 'D', 'EASY'),
(1, 'Who painted the Mona Lisa?', 'Michelangelo', 'Raphael', 'Leonardo da Vinci', 'Donatello', 'C', 'MEDIUM'),
(1, 'Which country is called the Land of Rising Sun?', 'China', 'Japan', 'Thailand', 'Korea', 'B', 'EASY'),

(2, 'What is the chemical symbol for Gold?', 'Go', 'Gd', 'Au', 'Ag', 'C', 'MEDIUM'),
(2, 'What is the speed of light?', '3x10^6 m/s', '3x10^8 m/s', '3x10^10 m/s', '3x10^4 m/s', 'B', 'HARD'),
(2, 'What is the powerhouse of the cell?', 'Nucleus', 'Ribosome', 'Mitochondria', 'Chloroplast', 'C', 'EASY'),
(2, 'Which gas do plants absorb from atmosphere?', 'Oxygen', 'Hydrogen', 'Carbon Dioxide', 'Nitrogen', 'C', 'EASY'),
(2, 'What is H2O commonly known as?', 'Salt', 'Water', 'Hydrogen', 'Oxygen', 'B', 'EASY'),

(3, 'What does CPU stand for?', 'Central Processing Unit', 'Computer Personal Unit', 'Central Peripheral Unit', 'Core Processing Unit', 'A', 'EASY'),
(3, 'Which language is used for Android development?', 'Swift', 'Kotlin', 'Ruby', 'PHP', 'B', 'MEDIUM'),
(3, 'What does HTML stand for?', 'Hyper Text Markup Language', 'High Text Machine Language', 'Hyper Transfer Markup Language', 'None of these', 'A', 'EASY'),
(3, 'Which company developed Java?', 'Microsoft', 'Sun Microsystems', 'Apple', 'Google', 'B', 'MEDIUM'),
(3, 'Which device is used to store data permanently?', 'RAM', 'Cache', 'Hard Disk', 'CPU', 'C', 'EASY'),

(4, 'In which year did World War II end?', '1943', '1944', '1945', '1946', 'C', 'MEDIUM'),
(4, 'Who was the first President of the United States?', 'Thomas Jefferson', 'Abraham Lincoln', 'George Washington', 'John Adams', 'C', 'EASY'),
(4, 'Who built the Taj Mahal?', 'Akbar', 'Shah Jahan', 'Aurangzeb', 'Babur', 'B', 'EASY'),
(4, 'Which ancient civilization built pyramids?', 'Romans', 'Greeks', 'Egyptians', 'Chinese', 'C', 'EASY'),
(4, 'Who discovered America?', 'Vasco da Gama', 'Christopher Columbus', 'Magellan', 'Cook', 'B', 'MEDIUM');