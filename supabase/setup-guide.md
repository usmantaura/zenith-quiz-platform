# Zenith Assessment Platform - Supabase Setup Guide

## 🚀 Complete Production Setup for Real-time Collaboration

This guide will help you set up Supabase for the Zenith Assessment Platform, enabling full cloud features including **real-time collaboration**, multi-device sync, live comments system, cursor tracking, and advanced analytics.

## ✨ What You'll Get After Setup

- **Real-time Collaboration**: Multiple creators can edit quizzes simultaneously
- **Live Cursor Tracking**: See where other users are working in real-time
- **Comments System**: Add and resolve comments on quizzes and questions
- **Presence Indicators**: Know who's online and what they're editing
- **Change Broadcasting**: Live updates when users modify quiz content
- **Multi-device Sync**: Access your quizzes from anywhere
- **Advanced Analytics**: Historical data and performance insights

## Step 1: Create Supabase Project

1. **Go to [supabase.com](https://supabase.com)** and sign up/login
2. **Create a new project:**
   - Project name: `zenith-assessment-platform`
   - Database password: Use a strong password (save this!)
   - Region: Choose closest to your users
3. **Wait for project initialization** (2-3 minutes)

## Step 2: Configure Database Schema & Real-time Features

1. **Go to SQL Editor** in your Supabase dashboard
2. **Run the complete schema** (copy and paste this entire SQL):

```sql
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table for creators
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  institution TEXT DEFAULT '',
  department TEXT DEFAULT '',
  title TEXT DEFAULT '',
  bio TEXT,
  avatar_url TEXT,
  email_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ DEFAULT NOW(),
  quizzes_created INTEGER DEFAULT 0,
  role TEXT DEFAULT 'creator'
);

-- Students table
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  last_active TIMESTAMPTZ DEFAULT NOW()
);

-- Quizzes table
CREATE TABLE quizzes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  settings JSONB DEFAULT '{}',
  total_questions INTEGER DEFAULT 0,
  total_points INTEGER DEFAULT 0,
  responses_count INTEGER DEFAULT 0,
  average_score NUMERIC(5,2),
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

-- Questions table
CREATE TABLE questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('multiple-choice', 'true-false', 'fill-blank', 'short-answer')),
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answer JSONB NOT NULL,
  points INTEGER DEFAULT 1,
  explanation TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz responses table
CREATE TABLE quiz_responses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  answers JSONB NOT NULL,
  score INTEGER NOT NULL,
  percentage NUMERIC(5,2) NOT NULL,
  time_taken INTEGER, -- in seconds
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT
);

-- Collaboration presence table (for real-time features)
CREATE TABLE collaboration_presence (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  user_email TEXT NOT NULL,
  cursor_x INTEGER DEFAULT 0,
  cursor_y INTEGER DEFAULT 0,
  active_element_type TEXT,
  active_element_id TEXT,
  last_seen TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(quiz_id, user_id)
);

-- Comments table (for collaboration)
CREATE TABLE quiz_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  content TEXT NOT NULL,
  position_x INTEGER,
  position_y INTEGER,
  resolved BOOLEAN DEFAULT false,
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_quizzes_creator_updated ON quizzes(creator_id, updated_at);
CREATE INDEX idx_quiz_responses_quiz_completed ON quiz_responses(quiz_id, completed_at);
CREATE INDEX idx_questions_quiz_order ON questions(quiz_id, order_index);
CREATE INDEX idx_collaboration_presence_quiz ON collaboration_presence(quiz_id, last_seen);
CREATE INDEX idx_quiz_comments_quiz ON quiz_comments(quiz_id, created_at);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE collaboration_presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_comments ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON users FOR INSERT WITH CHECK (auth.uid() = id);

-- Quizzes policies
CREATE POLICY "Creators can manage own quizzes" ON quizzes FOR ALL USING (auth.uid() = creator_id);
CREATE POLICY "Public quizzes viewable by all" ON quizzes FOR SELECT USING (is_public = true);

-- Questions policies
CREATE POLICY "Creators can manage questions for own quizzes" ON questions FOR ALL USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_id AND quizzes.creator_id = auth.uid())
);
CREATE POLICY "Questions viewable for public quizzes" ON questions FOR SELECT USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_id AND quizzes.is_public = true)
);

-- Quiz responses policies
CREATE POLICY "Anyone can submit responses to public quizzes" ON quiz_responses FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_id AND quizzes.is_public = true)
);
CREATE POLICY "Creators can view responses to own quizzes" ON quiz_responses FOR SELECT USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_id AND quizzes.creator_id = auth.uid())
);

-- Students policies
CREATE POLICY "Students can insert own record" ON students FOR INSERT WITH CHECK (true);
CREATE POLICY "Students can view own record" ON students FOR SELECT USING (true);

-- Collaboration presence policies
CREATE POLICY "Users can manage own presence" ON collaboration_presence FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Collaborators can view presence for accessible quizzes" ON collaboration_presence FOR SELECT USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_id AND (quizzes.creator_id = auth.uid() OR quizzes.is_public = true))
);

-- Comments policies
CREATE POLICY "Users can manage own comments" ON quiz_comments FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Collaborators can view comments for accessible quizzes" ON quiz_comments FOR SELECT USING (
  EXISTS (SELECT 1 FROM quizzes WHERE quizzes.id = quiz_id AND (quizzes.creator_id = auth.uid() OR quizzes.is_public = true))
);

-- Real-time functions for collaboration
CREATE OR REPLACE FUNCTION update_quiz_updated_at()
RETURNS trigger AS $
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$ LANGUAGE plpgsql;

CREATE TRIGGER quiz_updated_at_trigger
  BEFORE UPDATE ON quizzes
  FOR EACH ROW
  EXECUTE FUNCTION update_quiz_updated_at();

CREATE TRIGGER question_updated_at_trigger
  BEFORE UPDATE ON questions
  FOR EACH ROW
  EXECUTE FUNCTION update_quiz_updated_at();

-- Function to clean up old presence data
CREATE OR REPLACE FUNCTION cleanup_old_presence()
RETURNS void AS $
BEGIN
  DELETE FROM collaboration_presence
  WHERE last_seen < NOW() - INTERVAL '1 hour';
END;
$ LANGUAGE plpgsql;
```

3. **Verify tables created:**
   - users, students, quizzes, questions
   - quiz_responses, collaboration_presence, quiz_comments
   - All indexes and RLS policies

## Step 3: Configure Authentication

1. **Go to Authentication > Settings**
2. **Configure Site URL:**
   - Site URL: `https://your-domain.com` (or `http://localhost:3000` for development)
   - Redirect URLs: Add your domain(s)
3. **Enable Email Authentication**
4. **Optional: Configure Social Providers** (Google, GitHub, etc.)

## Step 4: Set Up Row Level Security (RLS)

The schema already includes comprehensive RLS policies. Verify they're enabled:

1. **Go to Authentication > Policies**
2. **Check that policies exist for all tables**
3. **Test with a sample user** to ensure access works correctly

## Step 5: Configure Environment Variables

Update your `.env.local` file with your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# JWT Secret
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=https://your-domain.com
```

**Find these values in:**
- Supabase Dashboard → Settings → API
- `URL` = Project URL
- `anon public` = NEXT_PUBLIC_SUPABASE_ANON_KEY
- `service_role` = SUPABASE_SERVICE_ROLE_KEY

## Step 6: Enable Real-time Collaboration Features

### 6.1 Enable Database Replication

1. **Go to Database → Replication** in your Supabase dashboard
2. **Enable replication for these tables** (click the toggle next to each):
   - ✅ `quizzes` (for live quiz editing)
   - ✅ `questions` (for collaborative question creation)
   - ✅ `quiz_responses` (for live response tracking)
   - ✅ `collaboration_presence` (for user presence tracking)
   - ✅ `quiz_comments` (for real-time comments)

### 6.2 Configure Real-time Policies

1. **Go to Authentication → Policies**
2. **Verify real-time policies are enabled** for collaboration tables
3. **Go to Database → Publications** and ensure tables are published

### 6.3 Set Up Real-time Functions (Optional - Advanced)

Go to **Database → Functions** and create additional functions:

```sql
-- Function to automatically update user presence
CREATE OR REPLACE FUNCTION update_user_presence(
  p_quiz_id UUID,
  p_user_id UUID,
  p_user_name TEXT,
  p_user_email TEXT,
  p_cursor_x INTEGER DEFAULT 0,
  p_cursor_y INTEGER DEFAULT 0,
  p_active_element_type TEXT DEFAULT NULL,
  p_active_element_id TEXT DEFAULT NULL
)
RETURNS void AS $
BEGIN
  INSERT INTO collaboration_presence (
    quiz_id, user_id, user_name, user_email,
    cursor_x, cursor_y, active_element_type, active_element_id,
    last_seen
  )
  VALUES (
    p_quiz_id, p_user_id, p_user_name, p_user_email,
    p_cursor_x, p_cursor_y, p_active_element_type, p_active_element_id,
    NOW()
  )
  ON CONFLICT (quiz_id, user_id)
  DO UPDATE SET
    cursor_x = EXCLUDED.cursor_x,
    cursor_y = EXCLUDED.cursor_y,
    active_element_type = EXCLUDED.active_element_type,
    active_element_id = EXCLUDED.active_element_id,
    last_seen = NOW();
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get active collaborators
CREATE OR REPLACE FUNCTION get_active_collaborators(p_quiz_id UUID)
RETURNS TABLE (
  user_id UUID,
  user_name TEXT,
  user_email TEXT,
  cursor_x INTEGER,
  cursor_y INTEGER,
  active_element_type TEXT,
  active_element_id TEXT,
  last_seen TIMESTAMPTZ
) AS $
BEGIN
  RETURN QUERY
  SELECT
    cp.user_id,
    cp.user_name,
    cp.user_email,
    cp.cursor_x,
    cp.cursor_y,
    cp.active_element_type,
    cp.active_element_id,
    cp.last_seen
  FROM collaboration_presence cp
  WHERE cp.quiz_id = p_quiz_id
    AND cp.last_seen > NOW() - INTERVAL '5 minutes'
  ORDER BY cp.last_seen DESC;
END;
$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for real-time notifications
CREATE OR REPLACE FUNCTION notify_collaboration_changes()
RETURNS trigger AS $
BEGIN
  -- Notify about quiz changes
  IF TG_TABLE_NAME = 'quizzes' THEN
    PERFORM pg_notify('quiz_collaboration', json_build_object(
      'type', 'quiz_updated',
      'quiz_id', NEW.id,
      'updated_at', NEW.updated_at
    )::text);
  END IF;

  -- Notify about question changes
  IF TG_TABLE_NAME = 'questions' THEN
    PERFORM pg_notify('quiz_collaboration', json_build_object(
      'type', 'question_' || TG_OP,
      'quiz_id', NEW.quiz_id,
      'question_id', NEW.id,
      'updated_at', NEW.updated_at
    )::text);
  END IF;

  -- Notify about comment changes
  IF TG_TABLE_NAME = 'quiz_comments' THEN
    PERFORM pg_notify('quiz_collaboration', json_build_object(
      'type', 'comment_' || TG_OP,
      'quiz_id', NEW.quiz_id,
      'comment_id', NEW.id,
      'user_name', NEW.user_name
    )::text);
  END IF;

  RETURN NEW;
END;
$ LANGUAGE plpgsql;

-- Create triggers for collaboration notifications
CREATE TRIGGER quiz_collaboration_trigger
  AFTER UPDATE ON quizzes
  FOR EACH ROW
  EXECUTE FUNCTION notify_collaboration_changes();

CREATE TRIGGER question_collaboration_trigger
  AFTER INSERT OR UPDATE OR DELETE ON questions
  FOR EACH ROW
  EXECUTE FUNCTION notify_collaboration_changes();

CREATE TRIGGER comment_collaboration_trigger
  AFTER INSERT OR UPDATE ON quiz_comments
  FOR EACH ROW
  EXECUTE FUNCTION notify_collaboration_changes();
```

### 6.4 Test Real-time Configuration

Run this test query to verify real-time is working:

```sql
-- Test real-time subscription
SELECT * FROM collaboration_presence LIMIT 1;
```

If you see data or no errors, real-time is configured correctly!

## Step 7: Configure Email Templates (Optional)

1. **Go to Authentication → Email Templates**
2. **Customize email templates:**
   - Confirmation email
   - Password recovery
   - Magic link (if using)

## Step 8: Test the Setup

1. **Deploy your application** with the new environment variables
2. **Create a test creator account**
3. **Verify data sync** across multiple devices/browsers
4. **Test real-time features** with multiple users

## Step 9: Production Deployment

### For Netlify/Vercel:
```bash
# Build and deploy
npm run build
```

### Environment Variables in Production:
- Add all Supabase environment variables to your hosting platform
- Ensure NEXTAUTH_URL matches your production domain

## 🔧 Advanced Configuration

### Performance Optimization:
```sql
-- Add indexes for better performance
CREATE INDEX CONCURRENTLY idx_quizzes_creator_updated
ON quizzes(creator_id, updated_at);

CREATE INDEX CONCURRENTLY idx_quiz_responses_quiz_completed
ON quiz_responses(quiz_id, completed_at);
```

### Backup Configuration:
1. **Enable Point-in-Time Recovery** in Database → Backups
2. **Set up automated backups** (7-day retention recommended)

### Security Enhancements:
```sql
-- Additional security policies
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_responses ENABLE ROW LEVEL SECURITY;
```

## 🚨 Troubleshooting

### Common Issues:

1. **"Not authenticated" errors:**
   - Check RLS policies are properly configured
   - Verify JWT secret is correct

2. **Real-time not working:**
   - Ensure replication is enabled for relevant tables
   - Check network connectivity and WebSocket support

3. **Migration issues:**
   - Run schema.sql in correct order
   - Check for foreign key constraint issues

### Testing Commands:
```sql
-- Test user creation
SELECT * FROM auth.users;

-- Test RLS policies
SELECT * FROM quizzes; -- Should only show user's quizzes

-- Test real-time subscriptions
SELECT * FROM pg_replication_slots;
```

## 📊 Monitoring & Analytics

1. **Enable Supabase Analytics** in your dashboard
2. **Monitor API usage** and performance
3. **Set up alerts** for high usage or errors
4. **Review logs** regularly for security issues

## 🔄 Migration from localStorage

When users first log in after Supabase is configured:
1. Platform automatically detects localStorage data
2. Shows migration prompt to users
3. One-click migration transfers all quiz data
4. Seamless transition with no data loss

## 🧪 Testing Real-time Collaboration

### Test with the Built-in Collaboration Test Page

1. **Navigate to the test page**: `/collaboration-test`
2. **Log in as a creator** in the test interface
3. **Initialize collaboration** for a test quiz
4. **Run the automated test suite** to verify all features
5. **Open multiple browser windows** to test real-time sync

### Manual Testing Steps

1. **Multi-User Editing Test**:
   - Open 2+ browser windows/tabs
   - Log in as the same creator in both
   - Edit a quiz in one window
   - Verify changes appear in real-time in other windows

2. **Cursor Tracking Test**:
   - Move mouse cursor in one window
   - Verify cursor appears in other windows
   - Check user name labels on cursors

3. **Comments System Test**:
   - Add comments to quiz questions
   - Verify comments appear in real-time
   - Test comment resolution

4. **Presence Indicators Test**:
   - Focus on different form elements
   - Verify active element tracking
   - Check "User is editing X" indicators

### Performance Testing

- **5+ concurrent users** editing the same quiz
- **Large quiz** with 50+ questions
- **Heavy commenting** activity
- **Extended sessions** (1+ hours)

## 🎯 Next Steps & Advanced Features

After setup is complete:
- ✅ **Real-time collaboration** fully enabled
- ✅ **Multi-device synchronization** working
- ✅ **Live cursor tracking** and presence indicators
- ✅ **Comments system** with real-time updates
- ✅ **Change broadcasting** for collaborative editing
- ✅ **Advanced analytics** with historical data
- ✅ **Institution-wide management** capabilities
- ✅ **Email notifications** configured

### Advanced Configuration Options

1. **Custom Collaboration Rules**:
   ```sql
   -- Limit collaborators per quiz
   ALTER TABLE collaboration_presence ADD CONSTRAINT max_collaborators
   CHECK ((SELECT COUNT(*) FROM collaboration_presence WHERE quiz_id = collaboration_presence.quiz_id) <= 10);
   ```

2. **Performance Monitoring**:
   ```sql
   -- Monitor real-time activity
   SELECT quiz_id, COUNT(*) as active_users, MAX(last_seen) as last_activity
   FROM collaboration_presence
   WHERE last_seen > NOW() - INTERVAL '1 hour'
   GROUP BY quiz_id;
   ```

3. **Collaboration Analytics**:
   ```sql
   -- Track collaboration metrics
   CREATE VIEW collaboration_stats AS
   SELECT
     q.id as quiz_id,
     q.title,
     COUNT(DISTINCT cp.user_id) as unique_collaborators,
     COUNT(qc.id) as total_comments,
     MAX(cp.last_seen) as last_collaboration
   FROM quizzes q
   LEFT JOIN collaboration_presence cp ON q.id = cp.quiz_id
   LEFT JOIN quiz_comments qc ON q.id = qc.quiz_id
   GROUP BY q.id, q.title;
   ```

Your Zenith Assessment Platform is now running with **state-of-the-art real-time collaboration capabilities**!

## 📞 Support

For setup assistance:
- Check Supabase documentation: [docs.supabase.com](https://docs.supabase.com)
- Review platform logs for specific error messages
- Test with a simple user flow before full deployment
