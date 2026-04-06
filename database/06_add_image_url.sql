-- ============================================================
-- MIGRATION: Add image_url to MOVIE table
-- Run this in Supabase SQL Editor
-- ============================================================

ALTER TABLE MOVIE
ADD COLUMN IF NOT EXISTS image_url TEXT;

-- Update seed data with real TMDB poster URLs
UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsLMZCqhCcvEv.jpg'
WHERE title = 'The Godfather';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/bptfVGEQuv6vDTIMVCHjJ9Dz8PX.jpg'
WHERE title = 'Goodfellas';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg'
WHERE title = 'Pulp Fiction';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg'
WHERE title = 'Fight Club';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg'
WHERE title = 'The Matrix';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/iQpTkLMZSamhbMhLlmR7kFOYKXs.jpg'
WHERE title = 'Scarface';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/b9ca65bPbxad574fkCiAJH4tLLk.jpg'
WHERE title = 'No Country for Old Men';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg'
WHERE title = 'Interstellar';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg'
WHERE title = 'The Dark Knight';

UPDATE MOVIE SET image_url = 'https://image.tmdb.org/t/p/w500/hek3koDUyRQk7FIhPXsa6mT2Zc3.jpg'
WHERE title = 'The Godfather Part II';
