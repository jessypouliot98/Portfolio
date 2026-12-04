ALTER TABLE runs ADD COLUMN generated_json jsonb;
CREATE FUNCTION preserve_generated_cv() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.generated_json IS DISTINCT FROM OLD.generated_json THEN
    RAISE EXCEPTION 'Original generated CV is immutable';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER immutable_generated_cv BEFORE UPDATE ON runs
FOR EACH ROW EXECUTE FUNCTION preserve_generated_cv();
