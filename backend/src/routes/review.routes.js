const express = require('express');
const router = express.Router();
const { createReview, getReviewsByMovie } = require('../controllers/review.controller');
const verifyToken = require('../middlewares/verifyToken');

// Public: get reviews for a movie
router.get('/movie/:movieId', getReviewsByMovie);

// Protected: submit a review (NLP sentiment auto-scored)
router.post('/', verifyToken, createReview);

module.exports = router;
