CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT UNIQUE NOT NULL,
  password    TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin','member')),
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE credentials (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type         TEXT NOT NULL,
  title        TEXT NOT NULL,
  subtitle     TEXT,
  ip           TEXT,
  port         TEXT,
  username     TEXT,
  password     TEXT,
  url          TEXT,
  notes        TEXT,
  tag          TEXT,
  visibility   TEXT NOT NULL DEFAULT 'all' CHECK (visibility IN ('all','specific')),
  expiry_at    TIMESTAMPTZ,
  created_by   UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE credential_viewers (
  credential_id  UUID REFERENCES credentials(id) ON DELETE CASCADE,
  user_id        UUID REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (credential_id, user_id)
);

CREATE TABLE activity_log (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID REFERENCES users(id) ON DELETE SET NULL,
  user_name      TEXT,
  action         TEXT NOT NULL,
  target_title   TEXT,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_creds_created_by ON credentials(created_by);
CREATE INDEX idx_activity_created_at ON activity_log(created_at DESC);
CREATE INDEX idx_viewers_user ON credential_viewers(user_id);
