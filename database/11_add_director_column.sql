-- ============================================================
-- MIGRATION: Add director TEXT column to MOVIE table
-- ============================================================
ALTER TABLE MOVIE ADD COLUMN IF NOT EXISTS director VARCHAR(255);

-- Populate existing seed movies
UPDATE MOVIE SET director = 'Francis Ford Coppola' WHERE title IN ('The Godfather', 'The Godfather Part II');
UPDATE MOVIE SET director = 'Martin Scorsese'      WHERE title = 'Goodfellas';
UPDATE MOVIE SET director = 'Quentin Tarantino'    WHERE title = 'Pulp Fiction';
UPDATE MOVIE SET director = 'David Fincher'         WHERE title = 'Fight Club';
UPDATE MOVIE SET director = 'Brian De Palma'        WHERE title = 'Scarface';
UPDATE MOVIE SET director = 'Lana Wachowski'        WHERE title = 'The Matrix';
UPDATE MOVIE SET director = 'Joel Coen'             WHERE title = 'No Country for Old Men';
UPDATE MOVIE SET director = 'Christopher Nolan'     WHERE title IN ('Interstellar', 'The Dark Knight');

-- Also make sure image_url column exists (from 06_add_image_url.sql)
ALTER TABLE MOVIE ADD COLUMN IF NOT EXISTS image_url TEXT;
