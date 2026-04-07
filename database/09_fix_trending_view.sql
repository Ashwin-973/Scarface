-- ============================================================
-- SCARFACE — FIX TRENDING MOVIES MATERIALIZED VIEW
-- ============================================================
-- The original view is empty when no watch history exists.
-- This version always includes movies using all_time_avg_rating
-- as a baseline, ensuring the carousel is never empty.
-- ============================================================

-- Drop and recreate with a better scoring formula
DROP MATERIALIZED VIEW IF EXISTS trending_movies;

CREATE MATERIALIZED VIEW trending_movies AS
SELECT
    m.movie_id,
    m.title,
    m.release_year,
    m.language,
    m.duration,
    m.image_url,
    m.avg_rating                                      AS all_time_avg_rating,
    COUNT(DISTINCT wh.watch_id)                       AS weekly_views,
    COALESCE(ROUND(AVG(r.rating_value)::NUMERIC, 2), 0) AS weekly_avg_rating,
    -- Trend score: uses weekly data when available, falls back to all_time
    ROUND((
        COALESCE(COUNT(DISTINCT wh.watch_id), 0) * 2        -- 2 pts per view this week
        + COALESCE(AVG(r.rating_value), m.avg_rating) * 4   -- rating-weighted boost
        + m.avg_rating                                       -- baseline from all-time rating
    )::NUMERIC, 2) AS trend_score
FROM
    MOVIE m
LEFT JOIN
    WATCH_HISTORY wh ON m.movie_id = wh.movie_id
        AND wh.watch_date >= CURRENT_DATE - INTERVAL '7 days'
LEFT JOIN
    RATING r ON m.movie_id = r.movie_id
        AND r.rating_date >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY
    m.movie_id, m.title, m.release_year, m.language, m.duration, m.image_url, m.avg_rating
ORDER BY
    trend_score DESC, m.avg_rating DESC
WITH DATA;

-- Unique index required for CONCURRENT refresh (no locking)
CREATE UNIQUE INDEX idx_trending_movies_movie_id ON trending_movies (movie_id);

-- ============================================================
-- HELPER: Manual refresh (run this after adding/rating movies)
-- ============================================================
-- REFRESH MATERIALIZED VIEW CONCURRENTLY trending_movies;
