CREATE TABLE IF NOT EXISTS runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  posting_text text NOT NULL,
  source_url text,
  context_hash text NOT NULL,
  draft_json jsonb NOT NULL,
  status text NOT NULL CHECK (status IN ('draft','approved')),
  approved_at timestamptz,
  template_version text NOT NULL,
  CHECK ((status = 'approved') = (approved_at IS NOT NULL))
);
