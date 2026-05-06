-- ============================================================
-- CivicPulse Setup SQL
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- 1. App Users (standalone auth, no dependency on Supabase Auth)
CREATE TABLE IF NOT EXISTS app_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'staff', 'admin')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Issues
CREATE TABLE IF NOT EXISTS issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category_id UUID REFERENCES categories(id) NOT NULL,
  status TEXT DEFAULT 'Submitted' CHECK (status IN ('Submitted','Verified','Assigned','In Progress','Resolved','Closed')),
  priority TEXT DEFAULT 'Low' CHECK (priority IN ('Low','Medium','High','Critical')),
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  address TEXT,
  media_url TEXT,
  priority_score FLOAT DEFAULT 0,
  upvotes_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Votes
CREATE TABLE IF NOT EXISTS votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
  user_id UUID REFERENCES app_users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(issue_id, user_id)
);

-- 5. Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
  actor_id UUID REFERENCES app_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  old_status TEXT,
  new_status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Disable RLS (backend uses service role)
ALTER TABLE app_users DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE issues DISABLE ROW LEVEL SECURITY;
ALTER TABLE votes DISABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs DISABLE ROW LEVEL SECURITY;

-- 7. Seed categories (skip if already exist)
INSERT INTO categories (name, description, icon) VALUES
  ('Potholes & Roads',  'Damaged roads, potholes, or unsafe paths.',           'road'),
  ('Waste Management',  'Garbage dumps, uncollected trash, or hazardous waste.','trash'),
  ('Street Lighting',   'Broken or flickering streetlights.',                   'lightbulb'),
  ('Water & Drainage',  'Broken pipes, water leaks, or drainage issues.',       'droplet'),
  ('Public Spaces',     'Parks, public transport stops, or public buildings.',  'tree'),
  ('Traffic & Signals', 'Abandoned vehicles or damaged traffic signals.',       'car')
ON CONFLICT DO NOTHING;

-- 8. Admin account: admin@smartcity.com / Admin@123
INSERT INTO app_users (email, password_hash, full_name, role) VALUES
  ('admin@smartcity.com',
   '$2b$10$HQB2RRNIuTFKv2JkRZMLO.E2hD4MsoCdwHEeVA0K6V/rei1HNTYlS',
   'System Administrator',
   'admin')
ON CONFLICT (email) DO NOTHING;
