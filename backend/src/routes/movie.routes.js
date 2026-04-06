const express = require('express');
const router = express.Router();
const {
  getTrending,
  getAllMovies,
  getMovieById,
  getRecommendations,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movie.controller');
const verifyToken = require('../middlewares/verifyToken');

// Public routes
router.get('/trending', getTrending);
router.get('/', getAllMovies);
router.get('/recommendations/me', verifyToken, getRecommendations);
router.get('/:id', getMovieById);

// Protected CRUD routes (admin)
router.post('/', verifyToken, createMovie);
router.put('/:id', verifyToken, updateMovie);
router.delete('/:id', verifyToken, deleteMovie);

module.exports = router;
