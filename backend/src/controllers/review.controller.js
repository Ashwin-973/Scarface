const supabase = require('../config/supabase');
const { asyncHandler } = require('../utils/errorHandlers');
const { analyzeReviewSentiment } = require('../services/sentimentService');

// POST /api/reviews — Protected: submit review with NLP sentiment
const createReview = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { movie_id, review_text } = req.body;

  if (!movie_id || !review_text) {
    return res.status(400).json({ error: 'movie_id and review_text are required.' });
  }

  const sentiment_score = analyzeReviewSentiment(review_text);

  const { data, error } = await supabase
    .from('review')
    .insert({ user_id: userId, movie_id, review_text, sentiment_score })
    .select()
    .single();

  if (error) throw { message: error.message, statusCode: 500 };
  res.status(201).json(data);
});

// GET /api/reviews/movie/:movieId — Public
const getReviewsByMovie = asyncHandler(async (req, res) => {
  const { movieId } = req.params;

  const { data, error } = await supabase
    .from('review')
    .select(`review_id, review_text, review_date, sentiment_score, user:user_id ( username )`)
    .eq('movie_id', movieId)
    .order('review_date', { ascending: false });

  if (error) throw { message: error.message, statusCode: 500 };
  res.json(data);
});

module.exports = { createReview, getReviewsByMovie };
