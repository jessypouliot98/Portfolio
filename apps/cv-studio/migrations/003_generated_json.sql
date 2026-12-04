ALTER TABLE runs ADD COLUMN IF NOT EXISTS generated_json jsonb;
CREATE OR REPLACE FUNCTION preserve_generated_cv() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.generated_json IS DISTINCT FROM OLD.generated_json THEN
    RAISE EXCEPTION 'Original generated CV is immutable';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS immutable_generated_cv ON runs;
CREATE TRIGGER immutable_generated_cv BEFORE UPDATE ON runs
FOR EACH ROW EXECUTE FUNCTION preserve_generated_cv();
