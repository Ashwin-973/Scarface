-- 1. EXTENSIONS & SCHEMAS
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABLES

CREATE TABLE IF NOT EXISTS "USER" (
    user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    age INT,
    gender VARCHAR(20),
    country VARCHAR(100),
    join_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS MOVIE (
    movie_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    release_year INT NOT NULL,
    duration INT, -- in minutes
    language VARCHAR(50),
    description TEXT,
    avg_rating DECIMAL(3,2) DEFAULT 0.00
);

CREATE TABLE IF NOT EXISTS GENRE (
    genre_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    genre_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS MOVIE_GENRE (
    movie_id UUID REFERENCES MOVIE(movie_id) ON DELETE CASCADE,
    genre_id UUID REFERENCES GENRE(genre_id) ON DELETE CASCADE,
    PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE IF NOT EXISTS ACTOR (
    actor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_name VARCHAR(255) NOT NULL,
    dob DATE,
    nationality VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS MOVIE_CAST (
    movie_id UUID REFERENCES MOVIE(movie_id) ON DELETE CASCADE,
    actor_id UUID REFERENCES ACTOR(actor_id) ON DELETE CASCADE,
    role_name VARCHAR(255),
    PRIMARY KEY (movie_id, actor_id, role_name)
);

CREATE TABLE IF NOT EXISTS DIRECTOR (
    director_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    director_name VARCHAR(255) NOT NULL,
    dob DATE,
    nationality VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS REVIEW (
    review_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    review_text TEXT NOT NULL,
    review_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    sentiment_score DECIMAL(3,2),
    user_id UUID REFERENCES "USER"(user_id) ON DELETE CASCADE,
    movie_id UUID REFERENCES MOVIE(movie_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS RATING (
    rating_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rating_value INT CHECK (rating_value >= 1 AND rating_value <= 5),
    rating_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_id UUID REFERENCES "USER"(user_id) ON DELETE CASCADE,
    movie_id UUID REFERENCES MOVIE(movie_id) ON DELETE CASCADE,
    UNIQUE (user_id, movie_id)
);

CREATE TABLE IF NOT EXISTS WATCH_HISTORY (
    watch_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    watch_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    watch_duration INT, -- minutes watched
    completion_status VARCHAR(50), 
    user_id UUID REFERENCES "USER"(user_id) ON DELETE CASCADE,
    movie_id UUID REFERENCES MOVIE(movie_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS RECOMMENDATION (
    recommendation_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recommendation_score DECIMAL(5,2),
    recommendation_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    user_id UUID REFERENCES "USER"(user_id) ON DELETE CASCADE,
    movie_id UUID REFERENCES MOVIE(movie_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS PREFERENCE (
    preference_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    preferred_language VARCHAR(50),
    preferred_genre VARCHAR(50), 
    preferred_actor VARCHAR(255),
    user_id UUID UNIQUE REFERENCES "USER"(user_id) ON DELETE CASCADE
);

-- 3. INDEXING
CREATE INDEX idx_user_email_hash ON "USER" USING HASH (email);

CREATE INDEX idx_movie_genre_movie_id ON MOVIE_GENRE USING btree (movie_id);
CREATE INDEX idx_movie_genre_genre_id ON MOVIE_GENRE USING btree (genre_id);
CREATE INDEX idx_movie_cast_movie_id ON MOVIE_CAST USING btree (movie_id);
CREATE INDEX idx_movie_cast_actor_id ON MOVIE_CAST USING btree (actor_id);
CREATE INDEX idx_review_user_id ON REVIEW USING btree (user_id);
CREATE INDEX idx_review_movie_id ON REVIEW USING btree (movie_id);
CREATE INDEX idx_rating_user_id ON RATING USING btree (user_id);
CREATE INDEX idx_rating_movie_id ON RATING USING btree (movie_id);
CREATE INDEX idx_watch_history_user_id ON WATCH_HISTORY USING btree (user_id);
CREATE INDEX idx_watch_history_movie_id ON WATCH_HISTORY USING btree (movie_id);
CREATE INDEX idx_recommendation_user_id ON RECOMMENDATION USING btree (user_id);
CREATE INDEX idx_recommendation_movie_id ON RECOMMENDATION USING btree (movie_id);
CREATE INDEX idx_preference_user_id ON PREFERENCE USING btree (user_id);

-- 4. DATABASE TRIGGERS
CREATE OR REPLACE FUNCTION update_movie_avg_rating()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
        UPDATE MOVIE
        SET avg_rating = (
            SELECT COALESCE(ROUND(AVG(rating_value)::numeric, 2), 0.00)
            FROM RATING
            WHERE movie_id = NEW.movie_id
        )
        WHERE movie_id = NEW.movie_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE MOVIE
        SET avg_rating = (
            SELECT COALESCE(ROUND(AVG(rating_value)::numeric, 2), 0.00)
            FROM RATING
            WHERE movie_id = OLD.movie_id
        )
        WHERE movie_id = OLD.movie_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_avg_rating
AFTER INSERT OR UPDATE OR DELETE ON RATING
FOR EACH ROW
EXECUTE FUNCTION update_movie_avg_rating();

-- 5. MATERIALIZED VIEWS
CREATE MATERIALIZED VIEW trending_movies AS
SELECT 
    m.movie_id,
    m.title,
    m.release_year,
    m.avg_rating AS all_time_avg_rating,
    COUNT(DISTINCT wh.watch_id) AS weekly_views,
    COALESCE(AVG(r.rating_value), 0) AS weekly_avg_rating,
    (COUNT(DISTINCT wh.watch_id) * COALESCE(AVG(r.rating_value), 3)) AS trend_score
FROM 
    MOVIE m
LEFT JOIN 
    WATCH_HISTORY wh ON m.movie_id = wh.movie_id AND wh.watch_date >= CURRENT_DATE - INTERVAL '7 days'
LEFT JOIN 
    RATING r ON m.movie_id = r.movie_id AND r.rating_date >= CURRENT_DATE - INTERVAL '7 days'
GROUP BY 
    m.movie_id, m.title, m.release_year, m.avg_rating
ORDER BY 
    trend_score DESC
WITH DATA;

CREATE UNIQUE INDEX idx_trending_movies_movie_id ON trending_movies (movie_id);

-- 6. STORED PROCEDURES (RPC)
CREATE OR REPLACE FUNCTION generate_recommendations(target_user_id UUID)
RETURNS VOID AS $$
BEGIN
    DELETE FROM RECOMMENDATION WHERE user_id = target_user_id;

    INSERT INTO RECOMMENDATION (user_id, movie_id, recommendation_score)
    WITH UserPref AS (
        SELECT preferred_language, preferred_genre, preferred_actor
        FROM PREFERENCE
        WHERE user_id = target_user_id
    ),
    UnwatchedMovies AS (
        SELECT m.movie_id, m.language, m.avg_rating
        FROM MOVIE m
        WHERE NOT EXISTS (
            SELECT 1 FROM WATCH_HISTORY wh 
            WHERE wh.movie_id = m.movie_id AND wh.user_id = target_user_id
        )
    ),
    MovieGenreScore AS (
        SELECT um.movie_id,
               CASE WHEN g.genre_name = up.preferred_genre THEN 10 ELSE 0 END AS genre_score
        FROM UnwatchedMovies um
        CROSS JOIN UserPref up
        LEFT JOIN MOVIE_GENRE mg ON um.movie_id = mg.movie_id
        LEFT JOIN GENRE g ON mg.genre_id = g.genre_id
    ),
    MovieActorScore AS (
        SELECT um.movie_id,
               CASE WHEN a.actor_name ILIKE '%' || up.preferred_actor || '%' THEN 10 ELSE 0 END AS actor_score
        FROM UnwatchedMovies um
        CROSS JOIN UserPref up
        LEFT JOIN MOVIE_CAST mc ON um.movie_id = mc.movie_id
        LEFT JOIN ACTOR a ON mc.actor_id = a.actor_id
    ),
    AggregatedScores AS (
        SELECT um.movie_id,
               um.avg_rating,
               COALESCE(MAX(mgs.genre_score), 0) AS max_genre_score,
               COALESCE(MAX(mas.actor_score), 0) AS max_actor_score,
               CASE WHEN um.language = (SELECT preferred_language FROM UserPref) THEN 5 ELSE 0 END AS language_score
        FROM UnwatchedMovies um
        LEFT JOIN MovieGenreScore mgs ON um.movie_id = mgs.movie_id
        LEFT JOIN MovieActorScore mas ON um.movie_id = mas.movie_id
        GROUP BY um.movie_id, um.avg_rating, um.language
    ),
    FinalScores AS (
        SELECT movie_id,
               (avg_rating + max_genre_score + max_actor_score + language_score) AS total_score
        FROM AggregatedScores
        WHERE (avg_rating + max_genre_score + max_actor_score + language_score) > 0
    )
    SELECT target_user_id, movie_id, total_score
    FROM FinalScores
    ORDER BY total_score DESC
    LIMIT 20;
END;
$$ LANGUAGE plpgsql;
