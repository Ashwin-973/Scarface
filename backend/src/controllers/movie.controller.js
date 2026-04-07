const supabase = require('../config/supabase');
const { asyncHandler } = require('../utils/errorHandlers');

// ─────────────────────────────────────────────────────────────
// HELPER: ensure user row
// ─────────────────────────────────────────────────────────────
async function ensureUserProfile(user) {
  const username =
    user.user_metadata?.username ||
    user.email?.split('@')[0] ||
    'user';

  await supabase
    .from('USER')
    .upsert(
      { user_id: user.id, username, email: user.email, password: 'managed_by_supabase_auth' },
      { onConflict: 'user_id' }
    )
    .catch(e => console.error('[ensureUserProfile - movie]', e.message));
}

// ─────────────────────────────────────────────────────────────
// HELPER: refresh trending materialized view (non-fatal).
// Falls back silently if the RPC doesn't exist yet.
// ─────────────────────────────────────────────────────────────
async function refreshTrending() {
  await supabase.rpc('refresh_trending_view').catch(() => {});
}

// ── GET /api/movies/trending ─────────────────────────────────
// Tries the materialized view first, falls back to direct query.
const getTrending = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;

  // Attempt view refresh (non-blocking, non-fatal)
  await refreshTrending();

  // Try the materialized view
  const { data: viewData, error: viewError } = await supabase
    .from('trending_movies')
    .select('*')
    .limit(limit);

  if (!viewError && viewData) {
    return res.json(viewData);
  }

  // ── FALLBACK: trending_movies view doesn't exist yet ────────
  // Query movies directly, ordered by avg_rating DESC
  console.warn('[getTrending] Materialized view unavailable, using fallback query.');
  const { data: fallback, error: fallbackError } = await supabase
    .from('movie')
    .select('movie_id, title, release_year, avg_rating, language, image_url')
    .order('avg_rating', { ascending: false })
    .limit(limit);

  if (fallbackError) throw { message: fallbackError.message, statusCode: 500 };

  // Shape the response to match the materialized view schema
  const shaped = (fallback || []).map(m => ({
    movie_id:             m.movie_id,
    title:                m.title,
    release_year:         m.release_year,
    language:             m.language,
    image_url:            m.image_url,
    all_time_avg_rating:  m.avg_rating,
    weekly_views:         0,
    weekly_avg_rating:    0,
    trend_score:          m.avg_rating,
  }));

  res.json(shaped);
});

// ── GET /api/movies ──────────────────────────────────────────
const getAllMovies = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 20;
  const from  = (page - 1) * limit;

  const { data, error, count } = await supabase
    .from('movie')
    .select(
      `movie_id, title, release_year, duration, language, description, avg_rating, image_url,
       movie_genre ( genre ( genre_name ) )`,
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

  // Ensure user profile exists so the RPC can query PREFERENCE
  await ensureUserProfile(req.user);

  const { error: rpcError } = await supabase.rpc('generate_recommendations', {
    target_user_id: userId,
  });
  if (rpcError) console.error('[RPC generate_recommendations]', rpcError.message);

  const { data, error } = await supabase
    .from('recommendation')
    .select(
      `recommendation_id, recommendation_score, recommendation_date,
       movie ( movie_id, title, release_year, avg_rating, language, image_url,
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
      `movie_id, title, release_year, duration, language, description, avg_rating, image_url,
       movie_genre ( genre ( genre_id, genre_name ) ),
       movie_cast ( role_name, actor ( actor_id, actor_name, nationality ) ),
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
  const { title, release_year, duration, language, description, image_url, initial_rating } = req.body;

  if (!title || !release_year) {
    return res.status(400).json({ error: 'title and release_year are required.' });
  }

  // Ensure admin user profile exists (needed for initial_rating FK)
  await ensureUserProfile(req.user);

  const { data: movie, error: movieError } = await supabase
    .from('movie')
    .insert({ title, release_year, duration, language, description, image_url, avg_rating: 0 })
    .select()
    .single();

  if (movieError) throw { message: movieError.message, statusCode: 500 };

  // Insert initial rating if provided → triggers avg_rating update via DB trigger
  if (initial_rating && initial_rating >= 1 && initial_rating <= 5) {
    await supabase
      .from('rating')
      .insert({ user_id: req.user.id, movie_id: movie.movie_id, rating_value: parseInt(initial_rating) })
      .catch(e => console.error('[createMovie initial_rating]', e.message));
  }

  await refreshTrending();

  // Re-fetch with updated avg_rating after trigger fires
  const { data: updated } = await supabase
    .from('movie').select('*').eq('movie_id', movie.movie_id).single();

  res.status(201).json(updated || movie);
});

// ── PUT /api/movies/:id ──────────────────────────────────────
const updateMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, release_year, duration, language, description, image_url } = req.body;

  const { data, error } = await supabase
    .from('movie')
    .update({ title, release_year, duration, language, description, image_url })
    .eq('movie_id', id)
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };

  await refreshTrending();
  res.json(data);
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
  getTrending,
  getAllMovies,
  getMovieById,
  getRecommendations,
  createMovie,
  updateMovie,
  deleteMovie,
};
