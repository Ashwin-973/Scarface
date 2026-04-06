import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ReviewForm from '../components/movies/ReviewForm';
import { useMovie } from '../hooks/useMovies';
import { fetchReviewsByMovie, addToWatchHistory } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80';

const SENTIMENT_BADGE = {
  positive: { label: 'POSITIVE', color: '#ffb599', bg: 'rgba(255,181,153,0.12)' },
  neutral:  { label: 'NEUTRAL',  color: '#a78b80', bg: 'rgba(167,139,128,0.12)' },
  negative: { label: 'NEGATIVE', color: '#ffb4ab', bg: 'rgba(255,180,171,0.12)' },
};

function getSentimentKey(score) {
  if (!score && score !== 0) return 'neutral';
  if (score > 0.2) return 'positive';
  if (score < -0.2) return 'negative';
  return 'neutral';
}

export default function MovieDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { movie, loading } = useMovie(id);
  const [reviews, setReviews] = useState([]);
  const [watchAdded, setWatchAdded] = useState(false);
  const [watchLoading, setWatchLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchReviewsByMovie(id).then(setReviews).catch(() => {});
  }, [id]);

  const handleAddWatch = async () => {
    if (!user || watchAdded) return;
    setWatchLoading(true);
    try {
      await addToWatchHistory(movie.movie_id, movie.duration, 'completed');
      setWatchAdded(true);
    } catch {}
    finally { setWatchLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#131313' }}>
        <div className="w-10 h-10 rounded-full border-2 border-[#ffb599] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#131313' }}>
        <div className="text-center">
          <p className="text-lg font-black uppercase mb-4" style={{ fontFamily: 'Epilogue', color: '#a78b80' }}>
            Movie not found
          </p>
          <Link to="/home" className="text-sm" style={{ color: '#ffb599', fontFamily: 'Inter' }}>
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const poster = movie.image_url || PLACEHOLDER;
  const genres = movie.movie_genre?.map(mg => mg.genre?.genre_name).filter(Boolean) || [];
  const cast = movie.movie_cast || [];
  // avg_rating is 0–5; display on 0–10 scale
  const ratingDisplay = (Number(movie.avg_rating || 0) * 2).toFixed(1);

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      {/* Background blur from poster */}
      <div className="absolute top-0 left-0 right-0 h-[60vh] overflow-hidden z-0 opacity-15">
        <img src={poster} alt="" className="w-full h-full object-cover"
          style={{ filter: 'blur(40px)', transform: 'scale(1.1)' }} />
      </div>

      <div className="relative z-10 pt-24 max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-12 mb-16">

          {/* ── LEFT: POSTER + ACTIONS ────────────── */}
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden" style={{ borderRadius: '0.25rem', boxShadow: '0 20px 60px rgba(0,0,0,0.7)' }}>
              <img src={poster} alt={movie.title}
                className="w-full" style={{ aspectRatio: '2/3', objectFit: 'cover' }}
                onError={(e) => { e.target.src = PLACEHOLDER; }} />
            </div>

            {/* Rating display */}
            <div className="p-4 text-center" style={{ background: '#1c1b1b', borderRadius: '0.25rem' }}>
              <div className="text-5xl font-black mb-1"
                style={{ fontFamily: 'Epilogue', color: '#ffb599' }}>
                {ratingDisplay}
              </div>
              <div className="text-[10px] uppercase tracking-widest"
                style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>/ 10</div>
              {reviews.length > 0 && (
                <div className="mt-2 text-[10px] uppercase tracking-widest"
                  style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                  ● {reviews.length} Reviews
                </div>
              )}
            </div>

            {user && (
              <>
                <button onClick={handleAddWatch} disabled={watchAdded || watchLoading}
                  className="w-full py-3.5 text-xs font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                    color: '#5a1c00',
                    borderRadius: '0.125rem',
                    boxShadow: '0 0 20px rgba(239,108,51,0.3)',
                  }}>
                  {watchAdded ? '✓ Added to History' : watchLoading ? '...' : '+ Add to Watch History'}
                </button>
                <button
                  className="w-full py-3.5 text-xs font-black uppercase tracking-widest"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'rgba(53,53,52,0.4)',
                    color: '#e5e2e1',
                    border: '1px solid rgba(88,66,57,0.2)',
                    borderRadius: '0.125rem',
                  }}
                  onClick={() => document.getElementById('review-form')?.scrollIntoView({ behavior: 'smooth' })}>
                  Write a Review
                </button>
              </>
            )}
          </div>

          {/* ── RIGHT: DETAILS ───────────────────── */}
          <div>
            <h1 className="font-black uppercase leading-tight mb-2"
              style={{ fontFamily: 'Epilogue', fontSize: 'clamp(2rem, 5vw, 4rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
              {movie.title}
              <span className="block" style={{ color: '#ffb599' }}>({movie.release_year})</span>
            </h1>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              {movie.duration && (
                <span className="text-xs uppercase tracking-widest" style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                  {movie.duration} Min
                </span>
              )}
              {movie.language && (
                <><span style={{ color: '#353534' }}>·</span>
                <span className="text-xs uppercase tracking-widest" style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                  {movie.language}
                </span></>
              )}
              {genres.length > 0 && (
                <><span style={{ color: '#353534' }}>·</span>
                <span className="text-xs uppercase tracking-widest" style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                  {genres.join(', ')}
                </span></>
              )}
            </div>

            {/* Description */}
            {movie.description && (
              <p className="text-base leading-relaxed mb-12 max-w-2xl"
                style={{ fontFamily: 'Inter', color: '#e0c0b5', fontWeight: 300, fontSize: '1.05rem' }}>
                {movie.description}
              </p>
            )}

            {/* Cast */}
            {cast.length > 0 && (
              <div className="mb-12">
                <p className="text-[10px] uppercase tracking-[0.3em] mb-6"
                  style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                  Production Cast & Crew
                </p>
                <div className="flex flex-wrap gap-6">
                  {cast.slice(0, 6).map((member, i) => (
                    <div key={i} className="flex flex-col items-center gap-3" style={{ width: '90px' }}>
                      <div className="w-16 h-16 flex items-center justify-center text-xl font-black"
                        style={{ background: '#1c1b1b', color: '#ffb599', fontFamily: 'Epilogue', borderRadius: '0.25rem' }}>
                        {member.actor?.actor_name?.[0] || '?'}
                      </div>
                      <div className="text-center">
                        <p className="text-[11px] font-black uppercase leading-tight"
                          style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                          {member.actor?.actor_name}
                        </p>
                        <p className="text-[9px] uppercase tracking-widest mt-0.5"
                          style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                          {member.role_name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <p className="text-[10px] uppercase tracking-[0.3em]"
                  style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                  Collective Resonance
                </p>
                <p className="text-[10px] uppercase tracking-widest"
                  style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                  {reviews.length} Review{reviews.length !== 1 ? 's' : ''}
                </p>
              </div>

              <div className="space-y-4 mb-8">
                {reviews.map((review) => {
                  const sk = getSentimentKey(review.sentiment_score);
                  const badge = SENTIMENT_BADGE[sk];
                  return (
                    <div key={review.review_id} className="p-5"
                      style={{ background: '#1c1b1b', borderRadius: '0.25rem' }}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black"
                            style={{ background: '#353534', color: '#ffb599', fontFamily: 'Epilogue' }}>
                            {(review.user?.username?.[0] || 'U').toUpperCase()}
                          </div>
                          <div>
                            <p className="text-[11px] font-black uppercase"
                              style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                              @{review.user?.username || 'Anonymous'}
                            </p>
                            <p className="text-[9px] uppercase tracking-widest"
                              style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                              {new Date(review.review_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] px-2 py-1 font-black uppercase tracking-widest"
                          style={{ fontFamily: 'Space Grotesk', color: badge.color, background: badge.bg, borderRadius: '0.125rem' }}>
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed italic"
                        style={{ fontFamily: 'Inter', color: '#e0c0b5', fontWeight: 300 }}>
                        "{review.review_text}"
                      </p>
                    </div>
                  );
                })}
              </div>

              <div id="review-form">
                <ReviewForm
                  movieId={id}
                  onReviewSubmitted={(r) => setReviews(prev => [r, ...prev])}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
