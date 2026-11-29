SELECT VERSION();

SHOW DATABASES;


CREATE DATABASE IF NOT EXISTS shield_db;
USE shield_db;

-- Now create the users table:
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    mobile VARCHAR(10) NOT NULL UNIQUE,
    email VARCHAR(150) UNIQUE,
    identity ENUM(
        'normal_user',
        'student',
        'government_staff',
        'ngo_user',
        'educator',
        'researcher'
    ) NOT NULL DEFAULT 'normal_user',
    role VARCHAR(30) NOT NULL DEFAULT 'user',
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =============== OTP verification ==========================
CREATE TABLE otp_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    mobile VARCHAR(10) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    attempts INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_mobile (mobile)
);

USE shield_db;

SHOW TABLES;

DESCRIBE users;
DESCRIBE otp_verifications;



-- =============== OTP TABLE =================================
USE shield_db;

ALTER TABLE otp_verifications
ADD COLUMN purpose ENUM('register', 'login') NOT NULL DEFAULT 'login',
ADD COLUMN name VARCHAR(100) NULL,
ADD COLUMN email VARCHAR(150) NULL,
ADD COLUMN identity ENUM(
    'normal_user',
    'student',
    'government_staff',
    'ngo_user',
    'educator',
    'researcher'
) NULL;