const Sentiment = require('sentiment');

const sentimentAnalyzer = new Sentiment();

/**
 * Analyzes review text and returns a normalized score between -1 and 1.
 * Uses the 'sentiment' npm package (AFINN-based NLP).
 * @param {string} text
 * @returns {number} score between -1.0 and 1.0
 */
const analyzeReviewSentiment = (text) => {
  if (!text || text.trim().length === 0) return 0;

  const result = sentimentAnalyzer.analyze(text);

  // Normalize: comparative is already token-adjusted, clamp to [-1, 1]
  const normalized = Math.max(-1, Math.min(1, result.comparative));

  return parseFloat(normalized.toFixed(2));
};

module.exports = { analyzeReviewSentiment };
