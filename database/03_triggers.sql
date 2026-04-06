-- ============================================================
-- SCARFACE - TRIGGER: AUTO-RECALCULATE AVG RATING
-- Fires AFTER INSERT, UPDATE, or DELETE on RATING table
-- ============================================================

CREATE OR REPLACE FUNCTION update_movie_avg_rating()
RETURNS TRIGGER AS $$
DECLARE
  target_movie_id UUID;
BEGIN
  -- Determine which movie to update based on operation
  IF TG_OP = 'DELETE' THEN
    target_movie_id := OLD.movie_id;
  ELSE
    target_movie_id := NEW.movie_id;
  END IF;

  -- Recalculate and update avg_rating in MOVIE table
  UPDATE MOVIE
  SET avg_rating = (
    SELECT COALESCE(ROUND(AVG(rating_value)::NUMERIC, 2), 0.00)
    FROM RATING
    WHERE movie_id = target_movie_id
  )
  WHERE movie_id = target_movie_id;

  -- Return appropriate row for trigger type
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to RATING table
DROP TRIGGER IF EXISTS trg_update_avg_rating ON RATING;

CREATE TRIGGER trg_update_avg_rating
AFTER INSERT OR UPDATE OR DELETE ON RATING
FOR EACH ROW
EXECUTE FUNCTION update_movie_avg_rating();
