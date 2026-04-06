-- ============================================================
-- SCARFACE - DATABASE INDEXES
-- All foreign key columns get B-Tree indexes for JOIN performance
-- user.email gets a Hash index for O(1) equality lookups
-- ============================================================

-- HASH index: optimal for email equality lookups (login flow)
CREATE INDEX IF NOT EXISTS idx_user_email_hash ON "USER" USING HASH (email);

-- B-Tree: MOVIE_GENRE join columns
CREATE INDEX IF NOT EXISTS idx_movie_genre_movie_id ON MOVIE_GENRE USING BTREE (movie_id);
CREATE INDEX IF NOT EXISTS idx_movie_genre_genre_id ON MOVIE_GENRE USING BTREE (genre_id);

-- B-Tree: MOVIE_CAST join columns
CREATE INDEX IF NOT EXISTS idx_movie_cast_movie_id ON MOVIE_CAST USING BTREE (movie_id);
CREATE INDEX IF NOT EXISTS idx_movie_cast_actor_id ON MOVIE_CAST USING BTREE (actor_id);

-- B-Tree: REVIEW foreign keys
CREATE INDEX IF NOT EXISTS idx_review_user_id  ON REVIEW USING BTREE (user_id);
CREATE INDEX IF NOT EXISTS idx_review_movie_id ON REVIEW USING BTREE (movie_id);

-- B-Tree: RATING foreign keys (trigger fires on these rows)
CREATE INDEX IF NOT EXISTS idx_rating_user_id  ON RATING USING BTREE (user_id);
CREATE INDEX IF NOT EXISTS idx_rating_movie_id ON RATING USING BTREE (movie_id);

-- B-Tree: WATCH_HISTORY foreign keys + date for range scans
CREATE INDEX IF NOT EXISTS idx_watch_history_user_id    ON WATCH_HISTORY USING BTREE (user_id);
CREATE INDEX IF NOT EXISTS idx_watch_history_movie_id   ON WATCH_HISTORY USING BTREE (movie_id);
CREATE INDEX IF NOT EXISTS idx_watch_history_watch_date ON WATCH_HISTORY USING BTREE (watch_date);

-- B-Tree: RECOMMENDATION foreign keys + score for ranking
CREATE INDEX IF NOT EXISTS idx_recommendation_user_id  ON RECOMMENDATION USING BTREE (user_id);
CREATE INDEX IF NOT EXISTS idx_recommendation_movie_id ON RECOMMENDATION USING BTREE (movie_id);
CREATE INDEX IF NOT EXISTS idx_recommendation_score    ON RECOMMENDATION USING BTREE (recommendation_score DESC);

-- B-Tree: PREFERENCE (1:1 with USER)
CREATE INDEX IF NOT EXISTS idx_preference_user_id ON PREFERENCE USING BTREE (user_id);

-- B-Tree: MOVIE avg_rating for trending queries
CREATE INDEX IF NOT EXISTS idx_movie_avg_rating ON MOVIE USING BTREE (avg_rating DESC);
