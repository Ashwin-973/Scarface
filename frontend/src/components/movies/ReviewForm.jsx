import { useState } from 'react';
import { submitReview } from '../../services/api';
import { useAuth } from '../../hooks/useAuth';

const SENTIMENT_LABEL = (score) => {
  if (score > 0.2) return { label: 'POSITIVE', color: '#ffb599' };
  if (score < -0.2) return { label: 'NEGATIVE', color: '#ffb4ab' };
  return { label: 'NEUTRAL', color: '#a78b80' };
};

export default function ReviewForm({ movieId, onReviewSubmitted }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  if (!user) {
    return (
      <div className="p-6 rounded" style={{ background: '#1c1b1b' }}>
        <p className="text-sm" style={{ fontFamily: 'Inter', color: '#a78b80' }}>
          <a href="/auth" style={{ color: '#ffb599' }}>Sign in</a> to write a review.
        </p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const review = await submitReview(movieId, text);
      setResult(review);
      setText('');
      onReviewSubmitted?.(review);
    } catch (err) {
      setError('Failed to submit review. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sentiment = result ? SENTIMENT_LABEL(result.sentiment_score) : null;

  return (
    <div className="p-6 rounded" style={{ background: '#1c1b1b' }}>
      <h3 className="text-sm font-black uppercase tracking-widest mb-4"
        style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>
        Write a Review
      </h3>

      {result && !loading && (
        <div className="mb-4 p-4 rounded text-sm"
          style={{ background: '#0e0e0e', border: '1px solid rgba(88,66,57,0.2)', fontFamily: 'Inter', color: '#e5e2e1' }}>
          ✓ Review submitted!
          <span className="ml-3 text-xs px-2 py-0.5 rounded-sm font-black uppercase tracking-widest"
            style={{ background: sentiment.color + '22', color: sentiment.color, fontFamily: 'Space Grotesk' }}>
            {sentiment.label}
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          rows={4}
          placeholder="Share your cinematic take..."
          className="w-full resize-none text-sm p-4 outline-none transition-all"
          style={{
            background: '#0e0e0e',
            color: '#e5e2e1',
            fontFamily: 'Inter',
            borderRadius: '0.125rem',
            border: '1px solid rgba(88,66,57,0.15)',
          }}
          onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
          onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.15)'}
        />
        {error && <p className="text-xs mt-2" style={{ color: '#ffb4ab', fontFamily: 'Inter' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="mt-4 px-8 py-3 text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
          style={{
            fontFamily: 'Epilogue',
            background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
            color: '#5a1c00',
            boxShadow: '0 0 20px rgba(239,108,51,0.3)',
            borderRadius: '0.125rem',
          }}>
          {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </form>
    </div>
  );
}
