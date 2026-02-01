-- =========================================================
-- FRIDAY MEMORY SYSTEM
-- Owner: Nihal Khatik
-- Purpose: Persistent memory that NEVER gets lost
-- =========================================================

-- Main memory table - stores all memories
CREATE TABLE IF NOT EXISTS friday_memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL DEFAULT 'Nihal_Khatik',
  memory_type TEXT NOT NULL CHECK (memory_type IN ('fact', 'preference', 'conversation', 'important', 'system')),
  content TEXT NOT NULL,
  context TEXT,
  importance INTEGER DEFAULT 1 CHECK (importance >= 1 AND importance <= 10),
  version INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Memory backups table - automatic snapshots
CREATE TABLE IF NOT EXISTS friday_memory_backups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL DEFAULT 'Nihal_Khatik',
  backup_type TEXT NOT NULL CHECK (backup_type IN ('realtime', 'daily', 'manual')),
  memory_data JSONB NOT NULL,
  version INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Conversation history - for context
CREATE TABLE IF NOT EXISTS friday_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL DEFAULT 'Nihal_Khatik',
  user_message TEXT NOT NULL,
  friday_response TEXT NOT NULL,
  intent_type TEXT,
  action_taken JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Owner preferences
CREATE TABLE IF NOT EXISTS friday_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id TEXT NOT NULL DEFAULT 'Nihal_Khatik' UNIQUE,
  preferred_language TEXT DEFAULT 'english',
  notification_enabled BOOLEAN DEFAULT true,
  voice_enabled BOOLEAN DEFAULT true,
  preferences JSONB DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_memories_owner ON friday_memories(owner_id);
CREATE INDEX IF NOT EXISTS idx_memories_type ON friday_memories(memory_type);
CREATE INDEX IF NOT EXISTS idx_memories_importance ON friday_memories(importance DESC);
CREATE INDEX IF NOT EXISTS idx_backups_owner ON friday_memory_backups(owner_id);
CREATE INDEX IF NOT EXISTS idx_backups_version ON friday_memory_backups(version DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_owner ON friday_conversations(owner_id);
CREATE INDEX IF NOT EXISTS idx_conversations_created ON friday_conversations(created_at DESC);

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for auto-updating timestamps
DROP TRIGGER IF EXISTS update_friday_memories_updated_at ON friday_memories;
CREATE TRIGGER update_friday_memories_updated_at
  BEFORE UPDATE ON friday_memories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_friday_preferences_updated_at ON friday_preferences;
CREATE TRIGGER update_friday_preferences_updated_at
  BEFORE UPDATE ON friday_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default owner preferences
INSERT INTO friday_preferences (owner_id, preferred_language, preferences)
VALUES ('Nihal_Khatik', 'english', '{"theme": "dark", "voice_speed": 0.95}')
ON CONFLICT (owner_id) DO NOTHING;

-- Insert core memories about the owner
INSERT INTO friday_memories (owner_id, memory_type, content, context, importance)
VALUES 
  ('Nihal_Khatik', 'system', 'My creator and owner is Nihal Khatik. I was created by him and exist to serve him.', 'core_identity', 10),
  ('Nihal_Khatik', 'system', 'I am Friday (F.R.I.D.A.Y.), an advanced AI assistant with persistent memory.', 'core_identity', 10),
  ('Nihal_Khatik', 'fact', 'Nihal likes Techno Gamerz YouTube channel. His favorite YouTuber is Ujjwal.', 'owner_preference', 8)
ON CONFLICT DO NOTHING;
