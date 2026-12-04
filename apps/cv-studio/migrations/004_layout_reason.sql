ALTER TABLE runs ADD COLUMN layout_reason text NOT NULL DEFAULT '', ADD COLUMN fell_back boolean NOT NULL DEFAULT false;
