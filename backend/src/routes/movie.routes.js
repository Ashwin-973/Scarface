const express = require('express');
const router = express.Router();
const {
  getTrending,
  getAllMovies,
  getMovieById,
  getRecommendations,
} = require('../controllers/movie.controller');
const verifyToken = require('../middlewares/verifyToken');

// Public routes
router.get('/trending', getTrending);
router.get('/', getAllMovies);
router.get('/:id', getMovieById);

// Protected route
router.get('/recommendations/me', verifyToken, getRecommendations);

module.exports = router;
