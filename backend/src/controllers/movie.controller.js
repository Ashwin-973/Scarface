const supabase = require('../config/supabase');
const { asyncHandler } = require('../utils/errorHandlers');

// GET /api/movies/trending — Public: reads from trending_movies materialized view
const getTrending = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const { data, error } = await supabase
    .from('trending_movies')
    .select('*')
    .limit(limit);

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data);
});

// GET /api/movies — Public: paginated movie list with genre join
const getAllMovies = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const from = (page - 1) * limit;

  const { data, error, count } = await supabase
    .from('movie')
    .select(`
      movie_id, title, release_year, duration, language, description, avg_rating, image_url,
      movie_genre ( genre ( genre_name ) )
    `, { count: 'exact' })
    .range(from, from + limit - 1)
    .order('avg_rating', { ascending: false });

  if (error) throw { message: error.message, statusCode: 500 };
  res.json({ data, total: count, page, limit });
});

// GET /api/movies/:id — Public: full movie details with cast and reviews
const getMovieById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from('movie')
    .select(`
      movie_id, title, release_year, duration, language, description, avg_rating, image_url,
      movie_genre ( genre ( genre_id, genre_name ) ),
      movie_cast (
        role_name,
        actor ( actor_id, actor_name, nationality )
      ),
      review (
        review_id, review_text, review_date, sentiment_score,
        user:user_id ( username )
      ),
      rating ( rating_value )
    `)
    .eq('movie_id', id)
    .single();

  if (error) throw { message: error.message, statusCode: 404 };
  res.json(data);
});

// GET /api/movies/recommendations/me — Protected
const getRecommendations = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  await supabase.rpc('generate_recommendations', { target_user_id: userId });

  const { data, error } = await supabase
    .from('recommendation')
    .select(`
      recommendation_id, recommendation_score, recommendation_date,
      movie ( movie_id, title, release_year, avg_rating, language, image_url )
    `)
    .eq('user_id', userId)
    .order('recommendation_score', { ascending: false })
    .limit(20);

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data);
});

// POST /api/movies — Protected (admin): create a new movie
const createMovie = asyncHandler(async (req, res) => {
  const { title, release_year, duration, language, description, image_url } = req.body;

  if (!title || !release_year) {
    return res.status(400).json({ error: 'title and release_year are required.' });
  }

  const { data, error } = await supabase
    .from('movie')
    .insert({ title, release_year, duration, language, description, image_url, avg_rating: 0 })
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };
  res.status(201).json(data);
});

// PUT /api/movies/:id — Protected (admin): update a movie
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
  res.json(data);
});

// DELETE /api/movies/:id — Protected (admin): delete a movie
const deleteMovie = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from('movie')
    .delete()
    .eq('movie_id', id);

  if (error) throw { message: error.message, statusCode: 500 };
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
