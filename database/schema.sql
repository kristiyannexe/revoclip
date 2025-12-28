-- RevoClip Database Schema for Supabase (PostgreSQL)
-- Run this in Supabase SQL Editor

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100),
  avatar_path VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Folders table
CREATE TABLE IF NOT EXISTS folders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  parent_id INT REFERENCES folders(id) ON DELETE SET NULL,
  color VARCHAR(20) DEFAULT '#a855f7',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clips table
CREATE TABLE IF NOT EXISTS clips (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL DEFAULT 'Untitled Clip',
  file_path VARCHAR(500) NOT NULL,
  thumbnail_path VARCHAR(500),
  duration INT DEFAULT 0,
  file_size BIGINT DEFAULT 0,
  game_name VARCHAR(100),
  folder_id INT REFERENCES folders(id) ON DELETE SET NULL,
  is_favorite BOOLEAN DEFAULT FALSE,
  views INT DEFAULT 0,
  tags TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_clips_user_created ON clips(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_clips_folder ON clips(folder_id);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  setting_key VARCHAR(50) NOT NULL,
  setting_value TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, setting_key)
);

-- Insert default user
INSERT INTO users (id, username, email) 
VALUES (1, 'default_user', 'user@revoclip.local')
ON CONFLICT (id) DO NOTHING;

-- Insert default settings
INSERT INTO settings (user_id, setting_key, setting_value) VALUES
(1, 'hotkey', 'F9'),
(1, 'clipDuration', '30'),
(1, 'videoQuality', 'high'),
(1, 'theme', 'dark'),
(1, 'autoStart', 'false'),
(1, 'minimizeToTray', 'true'),
(1, 'showOverlay', 'true')
ON CONFLICT (user_id, setting_key) DO NOTHING;

-- Enable Row Level Security (optional, for production)
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE clips ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
