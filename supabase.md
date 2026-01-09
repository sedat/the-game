# Supabase Setup Guide

This document outlines all the steps needed to set up Supabase for the save game system.

---

## 1. Project Initialization

```bash
# Initialize Supabase in the project (if not already done)
supabase init

# Link to your Supabase project (or create a new one)
supabase link --project-ref <your-project-ref>

# Or start local development
supabase start
```

---

## 2. Database Schema

Create the `game_saves` table to store player save data.

```sql
-- Game saves table
CREATE TABLE game_saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Player state
  player_x INT NOT NULL,
  player_y INT NOT NULL,
  player_facing TEXT NOT NULL,
  player_health INT NOT NULL,
  player_spawn_x INT NOT NULL,
  player_spawn_y INT NOT NULL,

  -- Time state
  game_time INT NOT NULL,
  game_day INT NOT NULL,

  -- World state
  map_seed TEXT NOT NULL,

  -- Complex state as JSONB
  inventory JSONB NOT NULL,
  buildings JSONB NOT NULL,
  crops JSONB NOT NULL,
  tile_states JSONB NOT NULL,
  modified_ground_tiles JSONB DEFAULT '[]'::jsonb,

  -- One save per user
  UNIQUE(user_id)
);
```

---

## 3. Row Level Security (RLS)

Enable RLS and create policies so users can only access their own saves.

```sql
-- Enable Row Level Security
ALTER TABLE game_saves ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own saves
CREATE POLICY "Users can read own saves"
  ON game_saves FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own saves
CREATE POLICY "Users can insert own saves"
  ON game_saves FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own saves
CREATE POLICY "Users can update own saves"
  ON game_saves FOR UPDATE
  USING (auth.uid() = user_id);

-- Policy: Users can delete their own saves
CREATE POLICY "Users can delete own saves"
  ON game_saves FOR DELETE
  USING (auth.uid() = user_id);
```

---

## 4. Auto-Update Timestamp Trigger

Create a trigger to automatically update the `updated_at` timestamp.

```sql
-- Function to update timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger on game_saves table
CREATE TRIGGER game_saves_updated_at
  BEFORE UPDATE ON game_saves
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## 5. Enable Anonymous Authentication

Anonymous auth must be enabled in the Supabase dashboard or via config.

**Dashboard Method:**
1. Go to Authentication > Providers
2. Enable "Anonymous Sign-ins"

**Config Method (config.toml):**
```toml
[auth]
enable_anonymous_sign_ins = true
```

---

## 6. Environment Variables

After setup, add these to `.env` in the project root:

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

For local development with `supabase start`:
```env
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<local-anon-key-from-supabase-start-output>
```

---

## 7. Migration File (Optional)

If using Supabase migrations, create a migration file:

```bash
supabase migration new create_game_saves
```

Then add all SQL from sections 2, 3, and 4 to the generated migration file.

---

## Summary of Actions

| Step | Action | Command/Location |
|------|--------|------------------|
| 1 | Initialize Supabase | `supabase init` |
| 2 | Create game_saves table | SQL migration or dashboard |
| 3 | Enable RLS + create policies | SQL migration or dashboard |
| 4 | Create updated_at trigger | SQL migration or dashboard |
| 5 | Enable anonymous auth | Dashboard or config.toml |
| 6 | Set environment variables | `.env` file |

---

## Verification

After setup, verify everything works:

1. Check table exists: `SELECT * FROM game_saves LIMIT 1;`
2. Check RLS is enabled: `SELECT relname, relrowsecurity FROM pg_class WHERE relname = 'game_saves';`
3. Check policies exist: `SELECT * FROM pg_policies WHERE tablename = 'game_saves';`
4. Test anonymous auth in the game - should see "Signed in anonymously" in console
