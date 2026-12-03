CREATE TABLE IF NOT EXISTS clerk_users (
  clerk_user_id TEXT PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  image_url TEXT,
  synced_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
