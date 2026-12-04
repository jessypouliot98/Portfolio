ALTER TABLE runs ADD COLUMN approval_snapshot jsonb, ADD COLUMN layout_id text NOT NULL DEFAULT 'classic';
