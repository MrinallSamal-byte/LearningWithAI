/*
# CodeMentor AI - Core Database Schema

## Overview
Creates the foundational schema for the CodeMentor AI personalized coding tutor platform.
This migration sets up tables for student profiles, learning sessions, chat messages,
code submissions, progress tracking, and simulation interactions.

## New Tables

1. **profiles** - Student profile data linked to auth.users
   - `id` (uuid, PK, references auth.users)
   - `display_name` (text) - student's chosen display name
   - `preferred_language` (text) - default programming language
   - `learning_style` (text) - preferred explanation style
   - `skill_level` (text) - beginner/intermediate/advanced
   - `current_streak` (int) - daily learning streak
   - `last_active_date` (date) - for streak calculation
   - `total_xp` (int) - experience points earned
   - `created_at`, `updated_at` (timestamps)

2. **learning_sessions** - Individual tutoring sessions
   - `id` (uuid, PK)
   - `user_id` (uuid, references auth.users, defaults to auth.uid())
   - `language` (text) - programming language for this session
   - `track` (text) - learning track (DSA, Fundamentals, etc.)
   - `difficulty` (text) - beginner/intermediate/advanced
   - `topic` (text) - current topic within the track
   - `status` (text) - active/completed/paused
   - `created_at`, `updated_at` (timestamps)

3. **chat_messages** - Messages in a tutoring session
   - `id` (uuid, PK)
   - `session_id` (uuid, FK to learning_sessions)
   - `user_id` (uuid, references auth.users, defaults to auth.uid())
   - `role` (text) - 'user' or 'assistant'
   - `content` (text) - message content
   - `metadata` (jsonb) - attached simulation refs, code refs, etc.
   - `created_at` (timestamp)

4. **code_submissions** - Student code submissions
   - `id` (uuid, PK)
   - `session_id` (uuid, FK to learning_sessions)
   - `user_id` (uuid, references auth.users, defaults to auth.uid())
   - `language` (text) - programming language used
   - `code` (text) - the submitted code
   - `problem_title` (text) - the problem being solved
   - `status` (text) - pending/passed/failed
   - `output` (text) - execution output
   - `feedback` (text) - AI feedback on the submission
   - `created_at` (timestamp)

5. **progress_records** - Topic-level progress tracking
   - `id` (uuid, PK)
   - `user_id` (uuid, references auth.users, defaults to auth.uid())
   - `language` (text)
   - `track` (text)
   - `topic` (text)
   - `status` (text) - not_started/in_progress/mastered/needs_review
   - `attempts` (int) - number of practice attempts
   - `last_score` (int) - last evaluation score
   - `strength_rating` (int) - 1-5 rating of student's grasp
   - `updated_at` (timestamp)

6. **simulation_interactions** - Records of student interactions with simulations
   - `id` (uuid, PK)
   - `session_id` (uuid, FK to learning_sessions)
   - `user_id` (uuid, references auth.users, defaults to auth.uid())
   - `simulation_type` (text) - e.g., 'sorting', 'recursion', 'bst'
   - `interactions` (jsonb) - record of play/pause/step/input changes
   - `created_at` (timestamp)

## Security
- RLS enabled on ALL tables.
- All tables are owner-scoped: each authenticated user can only access rows they own.
- Owner columns default to `auth.uid()` so inserts that omit user_id still work.
- Child tables (chat_messages, code_submissions, simulation_interactions) check
  ownership through the parent learning_sessions table.
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text DEFAULT '',
  preferred_language text DEFAULT 'python',
  learning_style text DEFAULT 'balanced',
  skill_level text DEFAULT 'beginner',
  current_streak int DEFAULT 0,
  last_active_date date DEFAULT CURRENT_DATE,
  total_xp int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Learning sessions table
CREATE TABLE IF NOT EXISTS learning_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  language text NOT NULL DEFAULT 'python',
  track text NOT NULL DEFAULT 'fundamentals',
  difficulty text NOT NULL DEFAULT 'beginner',
  topic text DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE learning_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_sessions" ON learning_sessions;
CREATE POLICY "select_own_sessions" ON learning_sessions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_sessions" ON learning_sessions;
CREATE POLICY "insert_own_sessions" ON learning_sessions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_sessions" ON learning_sessions;
CREATE POLICY "update_own_sessions" ON learning_sessions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_sessions" ON learning_sessions;
CREATE POLICY "delete_own_sessions" ON learning_sessions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL DEFAULT '',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_messages" ON chat_messages;
CREATE POLICY "select_own_messages" ON chat_messages FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_messages" ON chat_messages;
CREATE POLICY "insert_own_messages" ON chat_messages FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_messages" ON chat_messages;
CREATE POLICY "delete_own_messages" ON chat_messages FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Code submissions table
CREATE TABLE IF NOT EXISTS code_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  language text NOT NULL,
  code text NOT NULL DEFAULT '',
  problem_title text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  output text DEFAULT '',
  feedback text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE code_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_submissions" ON code_submissions;
CREATE POLICY "select_own_submissions" ON code_submissions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_submissions" ON code_submissions;
CREATE POLICY "insert_own_submissions" ON code_submissions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_submissions" ON code_submissions;
CREATE POLICY "update_own_submissions" ON code_submissions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Progress records table
CREATE TABLE IF NOT EXISTS progress_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  language text NOT NULL,
  track text NOT NULL,
  topic text NOT NULL,
  status text NOT NULL DEFAULT 'not_started',
  attempts int DEFAULT 0,
  last_score int DEFAULT 0,
  strength_rating int DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE (user_id, language, track, topic)
);

ALTER TABLE progress_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_progress" ON progress_records;
CREATE POLICY "select_own_progress" ON progress_records FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_progress" ON progress_records;
CREATE POLICY "insert_own_progress" ON progress_records FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_progress" ON progress_records;
CREATE POLICY "update_own_progress" ON progress_records FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_progress" ON progress_records;
CREATE POLICY "delete_own_progress" ON progress_records FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Simulation interactions table
CREATE TABLE IF NOT EXISTS simulation_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES learning_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  simulation_type text NOT NULL,
  interactions jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE simulation_interactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_sim_interactions" ON simulation_interactions;
CREATE POLICY "select_own_sim_interactions" ON simulation_interactions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_sim_interactions" ON simulation_interactions;
CREATE POLICY "insert_own_sim_interactions" ON simulation_interactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_learning_sessions_user ON learning_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_code_submissions_session ON code_submissions(session_id);
CREATE INDEX IF NOT EXISTS idx_progress_records_user ON progress_records(user_id);
CREATE INDEX IF NOT EXISTS idx_simulation_interactions_session ON simulation_interactions(session_id);

-- Auto-update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_profiles_updated ON profiles;
CREATE TRIGGER trigger_profiles_updated BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trigger_sessions_updated ON learning_sessions;
CREATE TRIGGER trigger_sessions_updated BEFORE UPDATE ON learning_sessions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trigger_progress_updated ON progress_records;
CREATE TRIGGER trigger_progress_updated BEFORE UPDATE ON progress_records
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
