-- Database Setup Script
-- This script sets up the complete database schema for the AI Interview Pro application.
-- It includes tables for users, profiles, roles, and interview sessions.

-- 1. Create Users Table (Compatible with backend/src/models/userModel.js)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT, -- For storing hashed passwords
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 2. Create Roles Enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- 3. Create User Roles Table
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- 4. Create Profiles Table (For extended user information)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    full_name TEXT,
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 5. Create Interview Sessions Table
CREATE TABLE IF NOT EXISTS public.interview_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    interview_type TEXT NOT NULL,
    target_role TEXT NOT NULL,
    target_company TEXT,
    overall_score INTEGER CHECK (overall_score >= 0 AND overall_score <= 100),
    communication_score INTEGER CHECK (communication_score >= 0 AND communication_score <= 100),
    technical_score INTEGER CHECK (technical_score >= 0 AND technical_score <= 100),
    problem_solving_score INTEGER CHECK (problem_solving_score >= 0 AND problem_solving_score <= 100),
    confidence_score INTEGER CHECK (confidence_score >= 0 AND confidence_score <= 100),
    duration_seconds INTEGER,
    questions_answered INTEGER,
    transcript JSONB,
    strengths TEXT[],
    improvements TEXT[],
    recommendation TEXT,
    status TEXT DEFAULT 'completed' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 5a. Create Aptitude Results Table
CREATE TABLE IF NOT EXISTS public.aptitude_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    percentage DECIMAL(5, 2),
    difficulty TEXT,
    attempted INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 5b. Create DSA Results Table
CREATE TABLE IF NOT EXISTS public.dsa_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    problem_id TEXT NOT NULL,
    problem_title TEXT,
    difficulty TEXT,
    status TEXT NOT NULL, -- 'solved', 'attempted'
    code_submitted TEXT,
    language TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 5c. Create Course Registrations Table
CREATE TABLE IF NOT EXISTS public.course_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    course_id TEXT NOT NULL,
    course_title TEXT,
    status TEXT DEFAULT 'enrolled', -- 'enrolled', 'completed'
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, course_id)
);

-- 5d. Create Courses Table
CREATE TABLE IF NOT EXISTS public.courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT,
    difficulty TEXT,
    image_url TEXT,
    video_url TEXT,
    pdf_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 6. Indices for Performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_user_id ON public.interview_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_created_at ON public.interview_sessions(created_at DESC);

-- 7. Trigger to update updated_at column automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_courses_updated_at
    BEFORE UPDATE ON public.courses
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();


-- 8. Trigger to Create User/Profile on Sign Up
-- (Removed Supabase-specific trigger 'on_auth_user_created' as we are using local auth)
-- The application logic in authController.js now handles creating the user and profile records directly.



-- 9. Create Interview Questions Table (Tracks questions asked to users for uniqueness)
CREATE TABLE IF NOT EXISTS public.interview_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    question_text TEXT NOT NULL,
    question_hash TEXT NOT NULL, -- SHA256 hash for fast uniqueness check
    category TEXT,
    difficulty TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_interview_questions_user_id ON public.interview_questions(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_questions_hash ON public.interview_questions(question_hash);

-- 10. Create Interview Responses Table (Tracks answers, feedback, and scores)
CREATE TABLE IF NOT EXISTS public.interview_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_session_id UUID REFERENCES public.interview_sessions(id) ON DELETE CASCADE, -- Optional, if linked to a session
    question_id UUID REFERENCES public.interview_questions(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    user_response_text TEXT,
    user_audio_url TEXT, -- In case we upload audio later
    ai_feedback TEXT,
    technical_score INTEGER,
    communication_score INTEGER,
    confidence_score INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_interview_responses_user_id ON public.interview_responses(user_id);


-- 11. Custom Question Bank
CREATE TABLE IF NOT EXISTS public.question_bank (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question_text TEXT NOT NULL,
    category TEXT,
    role TEXT,
    difficulty TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 12. User Progress Tracking Table (Unified Progress Dashboard)
CREATE TABLE IF NOT EXISTS public.user_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    
    -- Overall Statistics
    total_interviews_completed INTEGER DEFAULT 0,
    average_interview_score DECIMAL(5, 2) DEFAULT 0,
    
    -- Aptitude Stats
    aptitude_tests_attempted INTEGER DEFAULT 0,
    aptitude_best_score INTEGER DEFAULT 0,
    aptitude_average_score DECIMAL(5, 2) DEFAULT 0,
    
    -- DSA Stats
    dsa_problems_solved INTEGER DEFAULT 0,
    dsa_problems_attempted INTEGER DEFAULT 0,
    dsa_easy_solved INTEGER DEFAULT 0,
    dsa_medium_solved INTEGER DEFAULT 0,
    dsa_hard_solved INTEGER DEFAULT 0,
    
    -- Course Stats
    courses_enrolled INTEGER DEFAULT 0,
    courses_completed INTEGER DEFAULT 0,
    courses_in_progress INTEGER DEFAULT 0,
    
    -- Interview Performance Stats
    interview_technical_avg DECIMAL(5, 2) DEFAULT 0,
    interview_communication_avg DECIMAL(5, 2) DEFAULT 0,
    interview_problem_solving_avg DECIMAL(5, 2) DEFAULT 0,
    interview_confidence_avg DECIMAL(5, 2) DEFAULT 0,
    
    -- Time Tracking
    total_study_hours DECIMAL(8, 2) DEFAULT 0,
    last_activity TIMESTAMP WITH TIME ZONE,
    
    -- Streaks
    current_study_streak INTEGER DEFAULT 0,
    longest_study_streak INTEGER DEFAULT 0,
    last_study_date DATE,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Create Index for User Progress
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON public.user_progress(user_id);

-- Create Trigger to Update Timestamp for User Progress
CREATE TRIGGER update_user_progress_updated_at
    BEFORE UPDATE ON public.user_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create Function to Auto-Insert Progress on User Creation
CREATE OR REPLACE FUNCTION create_user_progress()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.user_progress(user_id)
    VALUES (NEW.id);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create Trigger to Create Progress Record on New User Signup
CREATE TRIGGER create_progress_on_user_signup
    AFTER INSERT ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION create_user_progress();

-- End of Script
