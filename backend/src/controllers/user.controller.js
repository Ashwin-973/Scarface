const supabase = require('../config/supabase');
const { asyncHandler } = require('../utils/errorHandlers');

// ─────────────────────────────────────────────────────────────
// HELPER: Guarantee a row exists in public."USER" for this auth user.
// Called before ANY write that has a FK on user_id.
// Uses the service role client so it bypasses RLS.
// ─────────────────────────────────────────────────────────────
async function ensureUserProfile(user) {
  const username =
    user.user_metadata?.username ||
    user.email?.split('@')[0] ||
    'user';

  const { error } = await supabase
    .from('USER')                     // "USER" table (uppercase, quoted in Postgres)
    .upsert(
      {
        user_id:  user.id,
        username,
        email:    user.email,
        password: 'managed_by_supabase_auth',
      },
      { onConflict: 'user_id' }       // safe to call multiple times
    );

  if (error) {
    console.error('[ensureUserProfile]', error.message);
  }
}

// ── GET /api/user/watch-history ─────────────────────────────
const getWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { data, error } = await supabase
    .from('watch_history')
    .select(`
      watch_id, watch_date, watch_duration, completion_status,
      movie ( movie_id, title, release_year, avg_rating, image_url )
    `)
    .eq('user_id', userId)
    .order('watch_date', { ascending: false });

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data || []);
});

// ── POST /api/user/watch-history ────────────────────────────
const addToWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { movie_id, watch_duration, completion_status } = req.body;

  if (!movie_id) return res.status(400).json({ error: 'movie_id is required.' });

  // Guarantee the user profile row exists before FK insert
  await ensureUserProfile(req.user);

  const { data, error } = await supabase
    .from('watch_history')
    .insert({ user_id: userId, movie_id, watch_duration, completion_status })
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };
  res.status(201).json(data);
});

// ── DELETE /api/user/watch-history/:id ──────────────────────
const deleteWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id }  = req.params;

  const { error } = await supabase
    .from('watch_history')
    .delete()
    .eq('watch_id', id)
    .eq('user_id', userId);

  if (error) throw { message: error.message, statusCode: 500 };
  res.json({ message: 'Watch history entry deleted.' });
});

// ── GET /api/user/preferences ───────────────────────────────
const getPreferences = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const { data, error } = await supabase
    .from('preference')
    .select('*')
    .eq('user_id', userId)
    .single();

  // PGRST116 = "no rows returned" — not a real error, just means no prefs yet
  if (error && error.code !== 'PGRST116') {
    throw { message: error.message, statusCode: 500 };
  }
  res.json(data || {});
});

// ── PUT /api/user/preferences ───────────────────────────────
const upsertPreferences = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { preferred_language, preferred_genre, preferred_actor } = req.body;

  // Guarantee the user profile row exists before FK insert
  await ensureUserProfile(req.user);

  const { data, error } = await supabase
    .from('preference')
    .upsert(
      { user_id: userId, preferred_language, preferred_genre, preferred_actor },
      { onConflict: 'user_id' }
    )
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data);
});

// ── POST /api/user/ratings ──────────────────────────────────
const rateMovie = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { movie_id, rating_value } = req.body;

  if (!movie_id || !rating_value) {
    return res.status(400).json({ error: 'movie_id and rating_value are required.' });
  }
  if (rating_value < 1 || rating_value > 5) {
    return res.status(400).json({ error: 'rating_value must be between 1 and 5.' });
  }

  // Guarantee user profile exists before FK insert
  await ensureUserProfile(req.user);

  const { data, error } = await supabase
    .from('rating')
    .upsert(
      { user_id: userId, movie_id, rating_value },
      { onConflict: 'user_id,movie_id' }
    )
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };
  res.status(201).json(data);
});

module.exports = {
  getWatchHistory,
  addToWatchHistory,
  deleteWatchHistory,
  getPreferences,
  upsertPreferences,
  rateMovie,
};
