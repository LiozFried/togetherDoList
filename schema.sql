-- Bootstrap script for togetherDoList (idempotent where practical)

CREATE TABLE IF NOT EXISTS org (
  id text PRIMARY KEY,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS room (
  id text PRIMARY KEY,
  code text NOT NULL UNIQUE,
  name text NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS todo (
  id text PRIMARY KEY,
  room_id text NOT NULL REFERENCES room(id) ON DELETE CASCADE,
  title text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by_nickname text NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_room_code ON room(code);
CREATE INDEX IF NOT EXISTS idx_todo_room_id ON todo(room_id);
