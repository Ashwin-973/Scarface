const supabase = require('../config/supabase');
const { asyncHandler } = require('../utils/errorHandlers');

// ─────────────────────────────────────────────────────────────
// HELPER: Guarantee user row — use try/catch, NOT .catch()
// Supabase v2 returns a thenable, not a real Promise.
// ─────────────────────────────────────────────────────────────
async function ensureUserProfile(user) {
  try {
    const username =
      user.user_metadata?.username ||
      user.email?.split('@')[0] ||
      'user';
    const { error } = await supabase
      .from('USER')
      .upsert(
        { user_id: user.id, username, email: user.email, password: 'managed_by_supabase_auth' },
        { onConflict: 'user_id' }
      );
    if (error) console.error('[ensureUserProfile]', error.message);
  } catch (e) {
    console.error('[ensureUserProfile catch]', e.message);
  }
}

// ─────────────────────────────────────────────────────────────
// HELPER: refresh trending view — non-fatal
// ─────────────────────────────────────────────────────────────
async function refreshTrending() {
  try {
    await supabase.rpc('refresh_trending_view');
  } catch (_) {}
}

// ── GET /api/movies/genres ───────────────────────────────────
const getGenres = asyncHandler(async (req, res) => {
  const { data, error } = await supabase
    .from('genre')
    .select('genre_id, genre_name')
    .order('genre_name');
  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data || []);
});

// ── GET /api/movies/trending ─────────────────────────────────
const getTrending = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;

  try { await supabase.rpc('refresh_trending_view'); } catch (_) {}

  const { data: viewData, error: viewError } = await supabase
    .from('trending_movies')
    .select('*')
    .limit(limit);

  if (!viewError && viewData) return res.json(viewData);

  console.warn('[getTrending] Materialized view unavailable, using fallback.');
  const { data: fallback, error: fallbackError } = await supabase
    .from('movie')
    .select('movie_id, title, release_year, avg_rating, language, image_url, director')
    .order('avg_rating', { ascending: false })
    .limit(limit);

  if (fallbackError) throw { message: fallbackError.message, statusCode: 500 };

  res.json(
    (fallback || []).map(m => ({
      ...m,
      all_time_avg_rating: m.avg_rating,
      weekly_views:        0,
      weekly_avg_rating:   0,
      trend_score:         m.avg_rating,
    }))
  );
});

// ── GET /api/movies ──────────────────────────────────────────
const getAllMovies = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const from  = (page - 1) * limit;

  const { data, error, count } = await supabase
    .from('movie')
    .select(
      `movie_id, title, release_year, duration, language, description,
       avg_rating, image_url, director,
       movie_genre ( genre ( genre_id, genre_name ) ),
       movie_cast  ( role_name, actor ( actor_id, actor_name ) )`,
      { count: 'exact' }
    )
    .range(from, from + limit - 1)
    .order('avg_rating', { ascending: false });

  if (error) throw { message: error.message, statusCode: 500 };
  res.json({ data: data || [], total: count, page, limit });
});

// ── GET /api/movies/recommendations/me ──────────────────────
const getRecommendations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  await ensureUserProfile(req.user);

  try {
    const { error: rpcError } = await supabase.rpc('generate_recommendations', {
      target_user_id: userId,
    });
    if (rpcError) console.error('[RPC generate_recommendations]', rpcError.message);
  } catch (e) {
    console.error('[RPC generate_recommendations catch]', e.message);
  }

  const { data, error } = await supabase
    .from('recommendation')
    .select(
      `recommendation_id, recommendation_score, recommendation_date,
       movie ( movie_id, title, release_year, avg_rating, language, image_url, director,
               movie_genre ( genre ( genre_name ) ) )`
    )
    .eq('user_id', userId)
    .order('recommendation_score', { ascending: false })
    .limit(20);

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data || []);
});

// ── GET /api/movies/:id ──────────────────────────────────────
const getMovieById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { data, error } = await supabase
    .from('movie')
    .select(
      `movie_id, title, release_year, duration, language, description,
       avg_rating, image_url, director,
       movie_genre ( genre ( genre_id, genre_name ) ),
       movie_cast  ( role_name, actor ( actor_id, actor_name, nationality ) ),
       review (
         review_id, review_text, review_date, sentiment_score,
         user:user_id ( username )
       ),
       rating ( rating_value )`
    )
    .eq('movie_id', id)
    .single();

  if (error) throw { message: error.message, statusCode: 404 };
  res.json(data);
});

// ── POST /api/movies ─────────────────────────────────────────
const createMovie = asyncHandler(async (req, res) => {
  const {
    title, release_year, duration, language, description,
    image_url, director, initial_rating,
    genre_ids = [],     // array of genre UUIDs
    actors    = [],     // array of { name, role }
  } = req.body;

  if (!title || !release_year)
    return res.status(400).json({ error: 'title and release_year are required.' });

  await ensureUserProfile(req.user);

  // 1. Insert the movie
  const { data: movie, error: movieError } = await supabase
    .from('movie')
    .insert({ title, release_year, duration, language, description, image_url, director, avg_rating: 0 })
    .select()
    .single();

  if (movieError) throw { message: movieError.message, statusCode: 500 };

  // 2. Link genres
  if (genre_ids.length > 0) {
    const genreRows = genre_ids.map(gid => ({ movie_id: movie.movie_id, genre_id: gid }));
    const { error: genreErr } = await supabase.from('movie_genre').insert(genreRows);
    if (genreErr) console.error('[createMovie genres]', genreErr.message);
  }

  // 3. Upsert actors and link via movie_cast
  for (const actorEntry of actors) {
    if (!actorEntry.name) continue;
    // Find or create actor by name
    let actorId;
    const { data: existing } = await supabase
      .from('actor').select('actor_id').ilike('actor_name', actorEntry.name).maybeSingle();

    if (existing) {
      actorId = existing.actor_id;
    } else {
      const { data: newActor, error: actorErr } = await supabase
        .from('actor').insert({ actor_name: actorEntry.name }).select('actor_id').single();
      if (actorErr) { console.error('[createMovie actor]', actorErr.message); continue; }
      actorId = newActor.actor_id;
    }

    await supabase
      .from('movie_cast')
      .insert({ movie_id: movie.movie_id, actor_id: actorId, role_name: actorEntry.role || '' });
  }

  // 4. Insert initial rating → triggers avg_rating update
  if (initial_rating && initial_rating >= 1 && initial_rating <= 5) {
    const { error: ratingErr } = await supabase
      .from('rating')
      .insert({ user_id: req.user.id, movie_id: movie.movie_id, rating_value: parseInt(initial_rating) });
    if (ratingErr) console.error('[createMovie initial_rating]', ratingErr.message);
  }

  await refreshTrending();

  const { data: updated } = await supabase
    .from('movie')
    .select(`*, movie_genre(genre(genre_id, genre_name)), movie_cast(role_name, actor(actor_id, actor_name))`)
    .eq('movie_id', movie.movie_id)
    .single();

  res.status(201).json(updated || movie);
});

// ── PUT /api/movies/:id ──────────────────────────────────────
const updateMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    title, release_year, duration, language, description,
    image_url, director,
    genre_ids = [],
    actors    = [],
  } = req.body;

  // Update base movie fields
  const { data, error } = await supabase
    .from('movie')
    .update({ title, release_year, duration, language, description, image_url, director })
    .eq('movie_id', id)
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };

  // Re-sync genres: delete all, re-insert selected
  await supabase.from('movie_genre').delete().eq('movie_id', id);
  if (genre_ids.length > 0) {
    const genreRows = genre_ids.map(gid => ({ movie_id: id, genre_id: gid }));
    const { error: genreErr } = await supabase.from('movie_genre').insert(genreRows);
    if (genreErr) console.error('[updateMovie genres]', genreErr.message);
  }

  // Re-sync actors: delete all cast, re-insert
  await supabase.from('movie_cast').delete().eq('movie_id', id);
  for (const actorEntry of actors) {
    if (!actorEntry.name) continue;
    let actorId;
    const { data: existing } = await supabase
      .from('actor').select('actor_id').ilike('actor_name', actorEntry.name).maybeSingle();

    if (existing) {
      actorId = existing.actor_id;
    } else {
      const { data: newActor, error: actorErr } = await supabase
        .from('actor').insert({ actor_name: actorEntry.name }).select('actor_id').single();
      if (actorErr) { console.error('[updateMovie actor]', actorErr.message); continue; }
      actorId = newActor.actor_id;
    }
    await supabase
      .from('movie_cast')
      .insert({ movie_id: id, actor_id: actorId, role_name: actorEntry.role || '' });
  }

  await refreshTrending();

  const { data: updated } = await supabase
    .from('movie')
    .select(`*, movie_genre(genre(genre_id, genre_name)), movie_cast(role_name, actor(actor_id, actor_name))`)
    .eq('movie_id', id)
    .single();

  res.json(updated || data);
});

// ── DELETE /api/movies/:id ───────────────────────────────────
const deleteMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase.from('movie').delete().eq('movie_id', id);
  if (error) throw { message: error.message, statusCode: 500 };
  await refreshTrending();
  res.json({ message: 'Movie deleted successfully.' });
});

module.exports = {
  getGenres,
  getTrending,
  getAllMovies,
  getMovieById,
  getRecommendations,
  createMovie,
  updateMovie,
  deleteMovie,
};
