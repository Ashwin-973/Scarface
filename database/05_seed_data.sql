-- ============================================================
-- SCARFACE - SEED DATA
-- 10 movies, genres, directors, actors, cast, and sample data
-- ============================================================

-- ── GENRES ────────────────────────────────────────────────
INSERT INTO GENRE (genre_id, genre_name) VALUES
  ('a1b2c3d4-0001-0001-0001-000000000001', 'Crime'),
  ('a1b2c3d4-0001-0001-0001-000000000002', 'Drama'),
  ('a1b2c3d4-0001-0001-0001-000000000003', 'Thriller'),
  ('a1b2c3d4-0001-0001-0001-000000000004', 'Sci-Fi'),
  ('a1b2c3d4-0001-0001-0001-000000000005', 'Action'),
  ('a1b2c3d4-0001-0001-0001-000000000006', 'Noir'),
  ('a1b2c3d4-0001-0001-0001-000000000007', 'Neo-Western'),
  ('a1b2c3d4-0001-0001-0001-000000000008', 'Cult Classic')
ON CONFLICT DO NOTHING;

-- ── DIRECTORS ─────────────────────────────────────────────
INSERT INTO DIRECTOR (director_id, director_name, dob, nationality) VALUES
  ('b1000000-0000-0000-0000-000000000001', 'Francis Ford Coppola', '1939-04-07', 'American'),
  ('b1000000-0000-0000-0000-000000000002', 'Martin Scorsese',      '1942-11-17', 'American'),
  ('b1000000-0000-0000-0000-000000000003', 'Quentin Tarantino',    '1963-03-27', 'American'),
  ('b1000000-0000-0000-0000-000000000004', 'David Fincher',        '1962-08-28', 'American'),
  ('b1000000-0000-0000-0000-000000000005', 'Christopher Nolan',    '1970-07-30', 'British'),
  ('b1000000-0000-0000-0000-000000000006', 'Joel Coen',            '1954-11-29', 'American'),
  ('b1000000-0000-0000-0000-000000000007', 'Lana Wachowski',       '1965-06-21', 'American'),
  ('b1000000-0000-0000-0000-000000000008', 'Brian De Palma',       '1940-09-11', 'American')
ON CONFLICT DO NOTHING;

-- ── ACTORS ────────────────────────────────────────────────
INSERT INTO ACTOR (actor_id, actor_name, dob, nationality) VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Marlon Brando',       '1924-04-03', 'American'),
  ('c1000000-0000-0000-0000-000000000002', 'Al Pacino',           '1940-04-25', 'American'),
  ('c1000000-0000-0000-0000-000000000003', 'Robert De Niro',      '1943-08-17', 'American'),
  ('c1000000-0000-0000-0000-000000000004', 'Ray Liotta',          '1954-12-18', 'American'),
  ('c1000000-0000-0000-0000-000000000005', 'John Travolta',       '1954-02-18', 'American'),
  ('c1000000-0000-0000-0000-000000000006', 'Samuel L. Jackson',   '1948-12-21', 'American'),
  ('c1000000-0000-0000-0000-000000000007', 'Brad Pitt',           '1963-12-18', 'American'),
  ('c1000000-0000-0000-0000-000000000008', 'Edward Norton',       '1969-08-18', 'American'),
  ('c1000000-0000-0000-0000-000000000009', 'Keanu Reeves',        '1964-09-02', 'Canadian'),
  ('c1000000-0000-0000-0000-000000000010', 'Tommy Lee Jones',     '1946-09-15', 'American'),
  ('c1000000-0000-0000-0000-000000000011', 'Matthew McConaughey', '1969-11-04', 'American'),
  ('c1000000-0000-0000-0000-000000000012', 'Heath Ledger',        '1979-04-04', 'Australian')
ON CONFLICT DO NOTHING;

-- ── MOVIES ────────────────────────────────────────────────
INSERT INTO MOVIE (movie_id, title, release_year, duration, language, description, avg_rating) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'The Godfather',             1972, 175, 'English', 'The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.', 4.90),
  ('d1000000-0000-0000-0000-000000000002', 'Goodfellas',                1990, 146, 'English', 'The story of Henry Hill and his life in the mob, covering his relationship with his wife Karen Hill and his mob partners Jimmy Conway and Tommy DeVito.', 4.35),
  ('d1000000-0000-0000-0000-000000000003', 'Pulp Fiction',              1994, 154, 'English', 'The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption.', 4.35),
  ('d1000000-0000-0000-0000-000000000004', 'Fight Club',                1999, 139, 'English', 'An insomniac office worker and a devil-may-care soap maker form an underground fight club. A visceral exploration of consumerism and masculinity.', 4.40),
  ('d1000000-0000-0000-0000-000000000005', 'The Godfather Part II',     1974, 202, 'English', 'The early life and career of Vito Corleone in 1920s New York is portrayed while his son, Michael, expands and tightens his grip on his crime syndicate.', 4.80),
  ('d1000000-0000-0000-0000-000000000006', 'Scarface',                  1983, 170, 'English', 'In 1980 Miami, a determined Cuban immigrant takes over a drug cartel and succumbs to greed in a world of excess and violence.', 4.00),
  ('d1000000-0000-0000-0000-000000000007', 'The Matrix',                1999, 136, 'English', 'When a beautiful stranger leads a computer hacker to a forbidding underworld, he discovers the shocking truth: the life he knows is the elaborate deception of an evil cyber-intelligence.', 4.35),
  ('d1000000-0000-0000-0000-000000000008', 'No Country for Old Men',    2007, 122, 'English', 'Violence and its aftermath are confronted by a weary sheriff, a ruthless hitman, and an ordinary hunter in West Texas.',  4.25),
  ('d1000000-0000-0000-0000-000000000009', 'Interstellar',              2014, 169, 'English', 'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.', 4.30),
  ('d1000000-0000-0000-0000-000000000010', 'The Dark Knight',           2008, 152, 'English', 'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.', 4.50)
ON CONFLICT DO NOTHING;

-- ── MOVIE_GENRE ───────────────────────────────────────────
INSERT INTO MOVIE_GENRE (movie_id, genre_id) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000001'), -- Godfather: Crime
  ('d1000000-0000-0000-0000-000000000001', 'a1b2c3d4-0001-0001-0001-000000000002'), -- Godfather: Drama
  ('d1000000-0000-0000-0000-000000000002', 'a1b2c3d4-0001-0001-0001-000000000001'), -- Goodfellas: Crime
  ('d1000000-0000-0000-0000-000000000002', 'a1b2c3d4-0001-0001-0001-000000000002'), -- Goodfellas: Drama
  ('d1000000-0000-0000-0000-000000000003', 'a1b2c3d4-0001-0001-0001-000000000001'), -- Pulp Fiction: Crime
  ('d1000000-0000-0000-0000-000000000003', 'a1b2c3d4-0001-0001-0001-000000000008'), -- Pulp Fiction: Cult Classic
  ('d1000000-0000-0000-0000-000000000004', 'a1b2c3d4-0001-0001-0001-000000000002'), -- Fight Club: Drama
  ('d1000000-0000-0000-0000-000000000004', 'a1b2c3d4-0001-0001-0001-000000000003'), -- Fight Club: Thriller
  ('d1000000-0000-0000-0000-000000000006', 'a1b2c3d4-0001-0001-0001-000000000001'), -- Scarface: Crime
  ('d1000000-0000-0000-0000-000000000007', 'a1b2c3d4-0001-0001-0001-000000000004'), -- Matrix: Sci-Fi
  ('d1000000-0000-0000-0000-000000000007', 'a1b2c3d4-0001-0001-0001-000000000005'), -- Matrix: Action
  ('d1000000-0000-0000-0000-000000000008', 'a1b2c3d4-0001-0001-0001-000000000007'), -- No Country: Neo-Western
  ('d1000000-0000-0000-0000-000000000009', 'a1b2c3d4-0001-0001-0001-000000000004'), -- Interstellar: Sci-Fi
  ('d1000000-0000-0000-0000-000000000010', 'a1b2c3d4-0001-0001-0001-000000000005')  -- Dark Knight: Action
ON CONFLICT DO NOTHING;

-- ── MOVIE_CAST ────────────────────────────────────────────
INSERT INTO MOVIE_CAST (movie_id, actor_id, role_name) VALUES
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Vito Corleone'),
  ('d1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'Michael Corleone'),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000003', 'Jimmy Conway'),
  ('d1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000004', 'Henry Hill'),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000005', 'Vincent Vega'),
  ('d1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000006', 'Jules Winnfield'),
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000007', 'Tyler Durden'),
  ('d1000000-0000-0000-0000-000000000004', 'c1000000-0000-0000-0000-000000000008', 'The Narrator'),
  ('d1000000-0000-0000-0000-000000000006', 'c1000000-0000-0000-0000-000000000002', 'Tony Montana'),
  ('d1000000-0000-0000-0000-000000000007', 'c1000000-0000-0000-0000-000000000009', 'Neo'),
  ('d1000000-0000-0000-0000-000000000008', 'c1000000-0000-0000-0000-000000000010', 'Sheriff Ed Tom Bell'),
  ('d1000000-0000-0000-0000-000000000009', 'c1000000-0000-0000-0000-000000000011', 'Cooper'),
  ('d1000000-0000-0000-0000-000000000010', 'c1000000-0000-0000-0000-000000000012', 'The Joker')
ON CONFLICT DO NOTHING;
