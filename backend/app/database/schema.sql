
-- ==========================================
-- UniBridge Database Schema
-- PostgreSQL
-- ==========================================

-- 1. Departments
CREATE TABLE IF NOT EXISTS departments (
    department_id SERIAL PRIMARY KEY,
    department_name VARCHAR(150) NOT NULL UNIQUE
);


-- 2. Central Users Table
CREATE TABLE IF NOT EXISTS users (
    user_code VARCHAR(30) PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    institutional_email VARCHAR(150) NOT NULL UNIQUE,
    role VARCHAR(20) NOT NULL CHECK (
        role IN ('student', 'professor', 'employee', 'admin', 'superadmin')
    ),
    password_hash TEXT,
    profile_photo TEXT
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo TEXT;

-- 3. Students
CREATE TABLE IF NOT EXISTS students (
    user_code VARCHAR(30) PRIMARY KEY,
    program VARCHAR(100),
    specialization VARCHAR(100),
    academic_year VARCHAR(50),
    phone VARCHAR(18),
    about VARCHAR(160),
    FOREIGN KEY (user_code) REFERENCES users(user_code)
        ON DELETE CASCADE
);

ALTER TABLE students ADD COLUMN IF NOT EXISTS phone VARCHAR(18);
ALTER TABLE students ADD COLUMN IF NOT EXISTS about VARCHAR(160);


-- 4. Professors
CREATE TABLE IF NOT EXISTS professors (
    user_code VARCHAR(30) PRIMARY KEY,
    FOREIGN KEY (user_code) REFERENCES users(user_code)
        ON DELETE CASCADE
);


-- 5. Employees
CREATE TABLE IF NOT EXISTS employees (
    user_code VARCHAR(30) PRIMARY KEY,
    FOREIGN KEY (user_code) REFERENCES users(user_code)
        ON DELETE CASCADE
);


-- 6. Admins
CREATE TABLE IF NOT EXISTS admins (
    user_code VARCHAR(30) PRIMARY KEY,
    FOREIGN KEY (user_code) REFERENCES users(user_code)
        ON DELETE CASCADE
);


-- 7. Opportunities
CREATE TABLE IF NOT EXISTS opportunities (
    opportunity_id VARCHAR(30) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    provider VARCHAR(150) NOT NULL,
    deadline DATE NOT NULL,
    required_skills TEXT,
    eligibility TEXT
);


-- 8. Courses
CREATE TABLE IF NOT EXISTS courses (
    course_id SERIAL PRIMARY KEY,
    course_code VARCHAR(30) NOT NULL UNIQUE,
    course_name VARCHAR(150) NOT NULL,
    credit_hours INTEGER NOT NULL CHECK (credit_hours > 0),
    department_id INTEGER NOT NULL,
    professor_code VARCHAR(30),

    FOREIGN KEY (department_id)
        REFERENCES departments(department_id),

    FOREIGN KEY (professor_code)
        REFERENCES professors(user_code)
        ON DELETE SET NULL
);


-- ==========================================
-- Indexes
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_users_role
    ON users(role);

CREATE INDEX IF NOT EXISTS idx_opportunities_type
    ON opportunities(type);

CREATE INDEX IF NOT EXISTS idx_opportunities_deadline
    ON opportunities(deadline);

CREATE INDEX IF NOT EXISTS idx_courses_department
    ON courses(department_id);

CREATE INDEX IF NOT EXISTS idx_courses_professor
    ON courses(professor_code);

-- Course enrollment and assessment
CREATE TABLE IF NOT EXISTS course_enrollments (
    enrollment_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    enrollment_date DATE DEFAULT CURRENT_DATE,
    UNIQUE (student_code, course_id)
);

CREATE TABLE IF NOT EXISTS assignments (
    assignment_id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    title VARCHAR NOT NULL,
    description TEXT,
    due_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
    submission_id SERIAL PRIMARY KEY,
    assignment_id INTEGER NOT NULL REFERENCES assignments(assignment_id),
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    submission_text TEXT,
    file_url TEXT,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (assignment_id, student_code)
);

CREATE TABLE IF NOT EXISTS grades (
    grade_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    grade NUMERIC NOT NULL,
    assessment_name VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS attendance (
    attendance_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    attendance_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR NOT NULL,
    UNIQUE (student_code, course_id, attendance_date)
);

CREATE TABLE IF NOT EXISTS announcements (
    announcement_id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    title VARCHAR NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS course_materials (
    material_id SERIAL PRIMARY KEY,
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    title VARCHAR NOT NULL,
    description TEXT,
    file_url TEXT NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- University services and career opportunities
CREATE TABLE IF NOT EXISTS service_requests (
    request_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    assigned_employee VARCHAR REFERENCES employees(user_code),
    title VARCHAR NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR,
    priority VARCHAR DEFAULT 'medium',
    status VARCHAR DEFAULT 'pending',
    resolution_note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS opportunities (
    opportunity_id VARCHAR PRIMARY KEY,
    title VARCHAR NOT NULL,
    type VARCHAR NOT NULL,
    description TEXT NOT NULL,
    provider VARCHAR NOT NULL,
    deadline DATE NOT NULL,
    required_skills TEXT,
    eligibility TEXT
);

CREATE TABLE IF NOT EXISTS opportunity_applications (
    application_id SERIAL PRIMARY KEY,
    opportunity_id VARCHAR NOT NULL REFERENCES opportunities(opportunity_id),
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    status VARCHAR NOT NULL DEFAULT 'pending',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (opportunity_id, student_code)
);

-- Personal Command Center
CREATE TABLE IF NOT EXISTS personal_projects (
    project_id SERIAL PRIMARY KEY,
    user_code VARCHAR NOT NULL REFERENCES users(user_code),
    title VARCHAR NOT NULL,
    description TEXT,
    status VARCHAR DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS personal_tasks (
    task_id SERIAL PRIMARY KEY,
    user_code VARCHAR NOT NULL REFERENCES users(user_code),
    project_id INTEGER REFERENCES personal_projects(project_id),
    title VARCHAR NOT NULL,
    description TEXT,
    priority VARCHAR DEFAULT 'medium',
    status VARCHAR DEFAULT 'pending',
    due_date TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS personal_notes (
    note_id SERIAL PRIMARY KEY,
    user_code VARCHAR NOT NULL REFERENCES users(user_code),
    title VARCHAR NOT NULL,
    content TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS personal_goals (
    goal_id SERIAL PRIMARY KEY,
    user_code VARCHAR NOT NULL REFERENCES users(user_code),
    title VARCHAR NOT NULL,
    description TEXT,
    target_date DATE,
    status VARCHAR DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS personal_events (
    event_id SERIAL PRIMARY KEY,
    user_code VARCHAR NOT NULL REFERENCES users(user_code),
    title VARCHAR NOT NULL,
    description TEXT,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    location VARCHAR,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Student intelligence and onboarding
CREATE TABLE IF NOT EXISTS student_activation_codes (
    activation_id SERIAL PRIMARY KEY,
    user_code VARCHAR NOT NULL REFERENCES users(user_code),
    activation_code_hash TEXT NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_skills (
    skill_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    skill_name VARCHAR NOT NULL,
    proficiency VARCHAR DEFAULT 'beginner',
    verified BOOLEAN DEFAULT FALSE,
    UNIQUE (student_code, skill_name)
);

CREATE TABLE IF NOT EXISTS student_interests (
    interest_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    interest_name VARCHAR NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (student_code, interest_name)
);

CREATE TABLE IF NOT EXISTS student_achievements (
    achievement_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    title VARCHAR NOT NULL,
    description TEXT,
    achievement_type VARCHAR,
    issuing_organization VARCHAR,
    achievement_date DATE,
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS technical_assessments (
    assessment_id SERIAL PRIMARY KEY,
    student_code VARCHAR NOT NULL REFERENCES students(user_code),
    assessment_name VARCHAR NOT NULL,
    category VARCHAR,
    score NUMERIC NOT NULL,
    maximum_score NUMERIC NOT NULL,
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activation_user_unused
    ON student_activation_codes(user_code, expires_at)
    WHERE used_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_service_requests_student
    ON service_requests(student_code);

CREATE INDEX IF NOT EXISTS idx_personal_records_user
    ON personal_tasks(user_code);
