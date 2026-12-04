ALTER TABLE runs ADD COLUMN IF NOT EXISTS approval_snapshot jsonb, ADD COLUMN IF NOT EXISTS layout_id text NOT NULL DEFAULT 'classic';
