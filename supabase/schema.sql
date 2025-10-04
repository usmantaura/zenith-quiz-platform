-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create enums
CREATE TYPE user_role AS ENUM ('creator', 'admin');
CREATE TYPE quiz_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE question_type AS ENUM ('multiple-choice', 'true-false', 'fill-blank', 'short-answer');
CREATE TYPE notification_type AS ENUM ('quiz_completion', 'performance_alert', 'system_update', 'collaboration', 'reminder');
CREATE TYPE notification_priority AS ENUM ('low', 'medium', 'high');
CREATE TYPE show_results_type AS ENUM ('immediate', 'after-submission', 'manual');
CREATE TYPE theme_type AS ENUM ('light', 'dark', 'auto');
CREATE TYPE layout_type AS ENUM ('grid', 'list', 'compact');
CREATE TYPE notification_frequency AS ENUM ('daily', 'weekly', 'monthly');
CREATE TYPE metric_type AS ENUM ('completion_rate', 'average_score', 'time_spent', 'difficulty', 'discrimination');
CREATE TYPE period_type AS ENUM ('daily', 'weekly', 'monthly', 'all_time');

-- Users table (creators/educators)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NOT NULL,
    department VARCHAR(255) NOT NULL,
    title VARCHAR(100) NOT NULL,
    bio TEXT,
    avatar_url TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    quizzes_created INTEGER DEFAULT 0,
    role user_role DEFAULT 'creator'
);

-- Students table
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    student_id VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255),
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_active TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    quizzes_taken INTEGER DEFAULT 0
);

-- Quizzes table
CREATE TABLE quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    creator_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status quiz_status DEFAULT 'draft',
    settings JSONB NOT NULL DEFAULT '{
        "timeLimit": 30,
        "shuffleQuestions": false,
        "shuffleAnswers": false,
        "showResults": "immediate",
        "allowRetakes": true,
        "requiredToPass": 70
    }',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE,
    total_questions INTEGER DEFAULT 0,
    total_points INTEGER DEFAULT 0,
    responses_count INTEGER DEFAULT 0,
    average_score DECIMAL(5,2),
    pass_rate DECIMAL(5,2),
    is_public BOOLEAN DEFAULT FALSE,
    tags TEXT[] DEFAULT '{}',
    category VARCHAR(100)
);

-- Questions table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    type question_type NOT NULL,
    question_text TEXT NOT NULL,
    options TEXT[],
    correct_answer JSONB NOT NULL,
    points INTEGER DEFAULT 1,
    order_index INTEGER NOT NULL,
    explanation TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quiz responses table
CREATE TABLE quiz_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    student_name VARCHAR(255) NOT NULL,
    student_identifier VARCHAR(100) NOT NULL,
    answers JSONB NOT NULL DEFAULT '{}',
    score INTEGER NOT NULL DEFAULT 0,
    percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    time_spent INTEGER NOT NULL DEFAULT 0, -- in seconds
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_graded BOOLEAN DEFAULT FALSE,
    graded_by UUID REFERENCES users(id),
    graded_at TIMESTAMP WITH TIME ZONE,
    feedback TEXT
);

-- Notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    is_read BOOLEAN DEFAULT FALSE,
    priority notification_priority DEFAULT 'medium',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    read_at TIMESTAMP WITH TIME ZONE
);

-- User settings table
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    dashboard_theme theme_type DEFAULT 'light',
    primary_color VARCHAR(7) DEFAULT '#3b82f6',
    accent_color VARCHAR(7) DEFAULT '#10b981',
    show_welcome_message BOOLEAN DEFAULT TRUE,
    welcome_message TEXT DEFAULT 'Welcome back! Ready to create engaging assessments?',
    show_institution_logo BOOLEAN DEFAULT FALSE,
    institution_logo_url TEXT,
    dashboard_layout layout_type DEFAULT 'grid',
    email_notifications BOOLEAN DEFAULT TRUE,
    notification_frequency notification_frequency DEFAULT 'weekly',
    alert_threshold INTEGER DEFAULT 60,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Quiz shares table (for collaboration)
CREATE TABLE quiz_shares (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    shared_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    shared_with UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    accessed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(quiz_id, shared_by, shared_with)
);

-- Analytics table
CREATE TABLE analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    metric_type metric_type NOT NULL,
    value DECIMAL(10,4) NOT NULL,
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    period period_type DEFAULT 'all_time'
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_institution ON users(institution);
CREATE INDEX idx_students_student_id ON students(student_id);
CREATE INDEX idx_quizzes_creator_id ON quizzes(creator_id);
CREATE INDEX idx_quizzes_status ON quizzes(status);
CREATE INDEX idx_quizzes_created_at ON quizzes(created_at);
CREATE INDEX idx_questions_quiz_id ON questions(quiz_id);
CREATE INDEX idx_questions_order_index ON questions(quiz_id, order_index);
CREATE INDEX idx_quiz_responses_quiz_id ON quiz_responses(quiz_id);
CREATE INDEX idx_quiz_responses_student_id ON quiz_responses(student_id);
CREATE INDEX idx_quiz_responses_completed_at ON quiz_responses(completed_at);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(user_id, is_read);
CREATE INDEX idx_quiz_shares_quiz_id ON quiz_shares(quiz_id);
CREATE INDEX idx_analytics_quiz_id ON analytics(quiz_id);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_quizzes_updated_at BEFORE UPDATE ON quizzes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_questions_updated_at BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_user_settings_updated_at BEFORE UPDATE ON user_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update quiz statistics
CREATE OR REPLACE FUNCTION update_quiz_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Update question count and total points when a question is added
        UPDATE quizzes
        SET
            total_questions = (SELECT COUNT(*) FROM questions WHERE quiz_id = NEW.quiz_id),
            total_points = (SELECT COALESCE(SUM(points), 0) FROM questions WHERE quiz_id = NEW.quiz_id)
        WHERE id = NEW.quiz_id;

        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        -- Update question count and total points when a question is deleted
        UPDATE quizzes
        SET
            total_questions = (SELECT COUNT(*) FROM questions WHERE quiz_id = OLD.quiz_id),
            total_points = (SELECT COALESCE(SUM(points), 0) FROM questions WHERE quiz_id = OLD.quiz_id)
        WHERE id = OLD.quiz_id;

        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Update total points when question points change
        UPDATE quizzes
        SET total_points = (SELECT COALESCE(SUM(points), 0) FROM questions WHERE quiz_id = NEW.quiz_id)
        WHERE id = NEW.quiz_id;

        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_quiz_stats_trigger
    AFTER INSERT OR UPDATE OR DELETE ON questions
    FOR EACH ROW
    EXECUTE FUNCTION update_quiz_stats();

-- Function to update quiz response statistics
CREATE OR REPLACE FUNCTION update_quiz_response_stats()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Update quiz statistics when a new response is added
        UPDATE quizzes
        SET
            responses_count = (SELECT COUNT(*) FROM quiz_responses WHERE quiz_id = NEW.quiz_id),
            average_score = (SELECT AVG(percentage) FROM quiz_responses WHERE quiz_id = NEW.quiz_id),
            pass_rate = (
                SELECT
                    CASE
                        WHEN COUNT(*) = 0 THEN 0
                        ELSE (COUNT(*) FILTER (WHERE percentage >= (settings->>'requiredToPass')::integer) * 100.0 / COUNT(*))
                    END
                FROM quiz_responses
                WHERE quiz_id = NEW.quiz_id
            )
        WHERE id = NEW.quiz_id;

        -- Update student quiz count
        UPDATE students
        SET quizzes_taken = quizzes_taken + 1, last_active = NOW()
        WHERE id = NEW.student_id;

        RETURN NEW;
    END IF;

    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_quiz_response_stats_trigger
    AFTER INSERT ON quiz_responses
    FOR EACH ROW
    EXECUTE FUNCTION update_quiz_response_stats();

-- Function to update user quiz count
CREATE OR REPLACE FUNCTION update_user_quiz_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE users
        SET quizzes_created = quizzes_created + 1
        WHERE id = NEW.creator_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE users
        SET quizzes_created = GREATEST(0, quizzes_created - 1)
        WHERE id = OLD.creator_id;
        RETURN OLD;
    END IF;

    RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_quiz_count_trigger
    AFTER INSERT OR DELETE ON quizzes
    FOR EACH ROW
    EXECUTE FUNCTION update_user_quiz_count();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON users FOR SELECT USING (auth.uid()::text = id::text);
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid()::text = id::text);
CREATE POLICY "Anyone can view public user info" ON users FOR SELECT USING (true);

-- Students policies
CREATE POLICY "Anyone can create student records" ON students FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can view student records" ON students FOR SELECT USING (true);
CREATE POLICY "Anyone can update student records" ON students FOR UPDATE USING (true);

-- Quizzes policies
CREATE POLICY "Users can view their own quizzes" ON quizzes FOR SELECT USING (auth.uid()::text = creator_id::text);
CREATE POLICY "Users can view published public quizzes" ON quizzes FOR SELECT USING (status = 'published' AND is_public = true);
CREATE POLICY "Users can create quizzes" ON quizzes FOR INSERT WITH CHECK (auth.uid()::text = creator_id::text);
CREATE POLICY "Users can update their own quizzes" ON quizzes FOR UPDATE USING (auth.uid()::text = creator_id::text);
CREATE POLICY "Users can delete their own quizzes" ON quizzes FOR DELETE USING (auth.uid()::text = creator_id::text);

-- Questions policies
CREATE POLICY "Users can manage questions for their quizzes" ON questions FOR ALL USING (
    EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.creator_id::text = auth.uid()::text)
);
CREATE POLICY "Anyone can view questions for published quizzes" ON questions FOR SELECT USING (
    EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = questions.quiz_id AND quizzes.status = 'published')
);

-- Quiz responses policies
CREATE POLICY "Anyone can create quiz responses" ON quiz_responses FOR INSERT WITH CHECK (true);
CREATE POLICY "Quiz creators can view responses to their quizzes" ON quiz_responses FOR SELECT USING (
    EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_responses.quiz_id AND quizzes.creator_id::text = auth.uid()::text)
);
CREATE POLICY "Quiz creators can update responses to their quizzes" ON quiz_responses FOR UPDATE USING (
    EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_responses.quiz_id AND quizzes.creator_id::text = auth.uid()::text)
);

-- Notifications policies
CREATE POLICY "Users can view their own notifications" ON notifications FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can update their own notifications" ON notifications FOR UPDATE USING (auth.uid()::text = user_id::text);
CREATE POLICY "System can create notifications" ON notifications FOR INSERT WITH CHECK (true);

-- User settings policies
CREATE POLICY "Users can view their own settings" ON user_settings FOR SELECT USING (auth.uid()::text = user_id::text);
CREATE POLICY "Users can create their own settings" ON user_settings FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);
CREATE POLICY "Users can update their own settings" ON user_settings FOR UPDATE USING (auth.uid()::text = user_id::text);

-- Quiz shares policies
CREATE POLICY "Users can view shares involving them" ON quiz_shares FOR SELECT USING (
    auth.uid()::text = shared_by::text OR auth.uid()::text = shared_with::text
);
CREATE POLICY "Users can create shares for their quizzes" ON quiz_shares FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_shares.quiz_id AND quizzes.creator_id::text = auth.uid()::text)
);

-- Analytics policies
CREATE POLICY "Quiz creators can view analytics for their quizzes" ON analytics FOR SELECT USING (
    EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = analytics.quiz_id AND quizzes.creator_id::text = auth.uid()::text)
);
CREATE POLICY "System can create analytics" ON analytics FOR INSERT WITH CHECK (true);

-- Create default user settings function
CREATE OR REPLACE FUNCTION create_user_settings()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_settings (user_id) VALUES (NEW.id);
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER create_user_settings_trigger
    AFTER INSERT ON users
    FOR EACH ROW
    EXECUTE FUNCTION create_user_settings();
