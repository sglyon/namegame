-- Supabase Schema for Name Game
-- Run this in your Supabase SQL editor

-- Enable realtime
alter publication supabase_realtime add table games;
alter publication supabase_realtime add table players;

-- Games table
CREATE TABLE IF NOT EXISTS games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(4) NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby', 'teams', 'playing', 'between_rounds', 'finished')),
  min_names INTEGER NOT NULL DEFAULT 3,
  max_names INTEGER NOT NULL DEFAULT 7,
  turn_duration INTEGER NOT NULL DEFAULT 60,
  current_round INTEGER NOT NULL DEFAULT 1,
  current_team VARCHAR(1) NOT NULL DEFAULT 'A' CHECK (current_team IN ('A', 'B')),
  team_a_score INTEGER NOT NULL DEFAULT 0,
  team_b_score INTEGER NOT NULL DEFAULT 0,
  current_turn_score INTEGER NOT NULL DEFAULT 0,
  names_pool JSONB NOT NULL DEFAULT '[]'::jsonb,
  current_name_index INTEGER NOT NULL DEFAULT 0,
  skips_used_team_a INTEGER NOT NULL DEFAULT 0,
  skips_used_team_b INTEGER NOT NULL DEFAULT 0,
  turn_start_time TIMESTAMPTZ,
  turn_time_remaining INTEGER NOT NULL DEFAULT 60,
  creator_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Players table
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
  team VARCHAR(1) CHECK (team IS NULL OR team IN ('A', 'B')),
  is_creator BOOLEAN NOT NULL DEFAULT false,
  names JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_games_code ON games(code);
CREATE INDEX IF NOT EXISTS idx_players_game_id ON players(game_id);

-- Enable Row Level Security
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;

-- Policies for games (allow all for now - you can restrict later)
CREATE POLICY "Allow all on games" ON games FOR ALL USING (true) WITH CHECK (true);

-- Policies for players (allow all for now - you can restrict later)
CREATE POLICY "Allow all on players" ON players FOR ALL USING (true) WITH CHECK (true);
