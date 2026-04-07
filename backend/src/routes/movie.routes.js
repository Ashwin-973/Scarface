const express = require('express');
const router  = express.Router();
const {
  getGenres,
  getTrending,
  getAllMovies,
  getMovieById,
  getRecommendations,
  createMovie,
  updateMovie,
  deleteMovie,
} = require('../controllers/movie.controller');
const verifyToken = require('../middlewares/verifyToken');

// Public routes — ORDER MATTERS: specific paths before /:id
router.get('/genres',           getGenres);
router.get('/trending',         getTrending);
router.get('/recommendations/me', verifyToken, getRecommendations);
router.get('/',                 getAllMovies);
router.get('/:id',              getMovieById);

// Protected CRUD
router.post('/',                verifyToken, createMovie);
router.put('/:id',              verifyToken, updateMovie);
router.delete('/:id',           verifyToken, deleteMovie);

module.exports = router;
