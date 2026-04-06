const supabase = require('../config/supabase');
const { asyncHandler } = require('../utils/errorHandlers');

// GET /api/watch-history — Protected
const getWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { data, error } = await supabase
    .from('watch_history')
    .select(`
      watch_id, watch_date, watch_duration, completion_status,
      movie ( movie_id, title, release_year, avg_rating )
    `)
    .eq('user_id', userId)
    .order('watch_date', { ascending: false });

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data);
});

// POST /api/watch-history — Protected
const addToWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { movie_id, watch_duration, completion_status } = req.body;

  if (!movie_id) return res.status(400).json({ error: 'movie_id is required.' });

  const { data, error } = await supabase
    .from('watch_history')
    .insert({ user_id: userId, movie_id, watch_duration, completion_status })
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };
  res.status(201).json(data);
});

// DELETE /api/watch-history/:id — Protected
const deleteWatchHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const { error } = await supabase
    .from('watch_history')
    .delete()
    .eq('watch_id', id)
    .eq('user_id', userId);

  if (error) throw { message: error.message, statusCode: 500 };
  res.json({ message: 'Watch history entry deleted.' });
});

// GET /api/preferences — Protected
const getPreferences = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { data, error } = await supabase
    .from('preference')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') throw { message: error.message, statusCode: 500 };
  res.json(data || {});
});

// PUT /api/preferences — Protected: upsert
const upsertPreferences = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { preferred_language, preferred_genre, preferred_actor } = req.body;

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

// POST /api/ratings — Protected
const rateMovie = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { movie_id, rating_value } = req.body;

  if (!movie_id || !rating_value) {
    return res.status(400).json({ error: 'movie_id and rating_value are required.' });
  }
  if (rating_value < 1 || rating_value > 5) {
    return res.status(400).json({ error: 'rating_value must be between 1 and 5.' });
  }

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
