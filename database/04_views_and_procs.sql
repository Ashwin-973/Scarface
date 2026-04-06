-- ============================================================
-- SCARFACE - MATERIALIZED VIEW: trending_movies
-- ============================================================

DROP MATERIALIZED VIEW IF EXISTS trending_movies;

CREATE MATERIALIZED VIEW trending_movies AS
SELECT
  m.movie_id,
  m.title,
  m.release_year,
  m.language,
  m.duration,
  m.avg_rating                                    AS all_time_avg_rating,
  COUNT(DISTINCT wh.watch_id)                     AS weekly_views,
  COALESCE(ROUND(AVG(r.rating_value)::NUMERIC, 2), 0) AS weekly_avg_rating,
  -- Trend score: weighted combination of view count and weekly rating
  ROUND(
    (COUNT(DISTINCT wh.watch_id) * 0.6 + COALESCE(AVG(r.rating_value), m.avg_rating) * 0.4)::NUMERIC,
  2) AS trend_score
FROM
  MOVIE m
LEFT JOIN
  WATCH_HISTORY wh ON m.movie_id = wh.movie_id
    AND wh.watch_date >= CURRENT_DATE - INTERVAL '7 days'
LEFT JOIN
  RATING r ON m.movie_id = r.movie_id
    AND r.rating_date >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY
  m.movie_id, m.title, m.release_year, m.language, m.duration, m.avg_rating
ORDER BY
  trend_score DESC, m.avg_rating DESC
WITH DATA;

-- Unique index enables CONCURRENT refresh without locking
CREATE UNIQUE INDEX idx_trending_movies_movie_id ON trending_movies (movie_id);

-- ============================================================
-- STORED PROCEDURE (RPC): generate_recommendations
-- Accepts a user_id, uses CTEs, deletes stale recs,
-- inserts personalized recommendations into RECOMMENDATION table
-- ============================================================

CREATE OR REPLACE FUNCTION generate_recommendations(target_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  -- Step 1: Clear old recommendations for this user
  DELETE FROM RECOMMENDATION WHERE user_id = target_user_id;

  -- Step 2: Build personalized scores using CTEs and insert
  INSERT INTO RECOMMENDATION (user_id, movie_id, recommendation_score, recommendation_date)
  WITH

  -- CTE 1: Get user preferences
  UserPref AS (
    SELECT
      COALESCE(preferred_language, '') AS preferred_language,
      COALESCE(preferred_genre, '')    AS preferred_genre,
      COALESCE(preferred_actor, '')    AS preferred_actor
    FROM PREFERENCE
    WHERE user_id = target_user_id
  ),

  -- CTE 2: Movies the user has NOT watched
  UnwatchedMovies AS (
    SELECT m.movie_id, m.language, m.avg_rating
    FROM MOVIE m
    WHERE m.movie_id NOT IN (
      SELECT wh.movie_id
      FROM WATCH_HISTORY wh
      WHERE wh.user_id = target_user_id
    )
  ),

  -- CTE 3: Genre match score (10 pts if genre matches preference)
  GenreScore AS (
    SELECT um.movie_id,
           MAX(CASE
             WHEN LOWER(g.genre_name) = LOWER((SELECT preferred_genre FROM UserPref))
             THEN 10 ELSE 0
           END) AS score
    FROM UnwatchedMovies um
    LEFT JOIN MOVIE_GENRE mg ON um.movie_id = mg.movie_id
    LEFT JOIN GENRE g ON mg.genre_id = g.genre_id
    GROUP BY um.movie_id
  ),

  -- CTE 4: Actor match score (10 pts if actor name contains preferred actor)
  ActorScore AS (
    SELECT um.movie_id,
           MAX(CASE
             WHEN LOWER(a.actor_name) LIKE '%' || LOWER((SELECT preferred_actor FROM UserPref)) || '%'
               AND (SELECT preferred_actor FROM UserPref) <> ''
             THEN 10 ELSE 0
           END) AS score
    FROM UnwatchedMovies um
    LEFT JOIN MOVIE_CAST mc ON um.movie_id = mc.movie_id
    LEFT JOIN ACTOR a ON mc.actor_id = a.actor_id
    GROUP BY um.movie_id
  ),

  -- CTE 5: Compute final weighted score
  FinalScores AS (
    SELECT
      um.movie_id,
      ROUND((
        um.avg_rating                -- Base relevance from avg rating (0–5)
        + COALESCE(gs.score, 0)      -- Genre match: +10
        + COALESCE(acts.score, 0)    -- Actor match: +10
        + CASE
            WHEN LOWER(um.language) = LOWER((SELECT preferred_language FROM UserPref))
              AND (SELECT preferred_language FROM UserPref) <> ''
            THEN 5 ELSE 0
          END                        -- Language match: +5
      )::NUMERIC, 2) AS total_score
    FROM UnwatchedMovies um
    LEFT JOIN GenreScore gs    ON um.movie_id = gs.movie_id
    LEFT JOIN ActorScore acts   ON um.movie_id = acts.movie_id
  )

  SELECT
    target_user_id,
    movie_id,
    total_score,
    CURRENT_TIMESTAMP
  FROM FinalScores
  WHERE total_score > 0
  ORDER BY total_score DESC
  LIMIT 20;

END;
$$;
