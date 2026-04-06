const express = require('express');
const router = express.Router();
const {
  getWatchHistory,
  addToWatchHistory,
  deleteWatchHistory,
  getPreferences,
  upsertPreferences,
  rateMovie,
} = require('../controllers/user.controller');
const verifyToken = require('../middlewares/verifyToken');

// All routes are protected
router.use(verifyToken);

router.get('/watch-history', getWatchHistory);
router.post('/watch-history', addToWatchHistory);
router.delete('/watch-history/:id', deleteWatchHistory);

router.get('/preferences', getPreferences);
router.put('/preferences', upsertPreferences);

router.post('/ratings', rateMovie);

module.exports = router;
