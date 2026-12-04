ALTER TABLE runs ADD CONSTRAINT runs_layout_id_check CHECK (layout_id IN ('classic', 'project-forward'));
