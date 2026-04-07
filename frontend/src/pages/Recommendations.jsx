import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { fetchRecommendations } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';

// How the engine scores movies
const SCORE_INFO = [
  { label: 'Base Rating', pts: '+0–5', desc: 'Higher-rated movies score higher by default.' },
  { label: 'Genre Match', pts: '+10', desc: 'Exact match with your preferred genre.' },
  { label: 'Actor Match', pts: '+10', desc: 'Movie features one of your preferred actors.' },
  { label: 'Language Match', pts: '+5', desc: 'Movie is in your preferred language.' },
  { label: 'Already Watched', pts: '—', desc: 'Movies you have already added to watch history are excluded.' },
];

export default function Recommendations() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recs, setRecs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Auteur';

  useEffect(() => {
    setLoading(true);
    fetchRecommendations()
      .then(data => setRecs(data || []))
      .catch(e => setError(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      {/* ── HEADER ────────────────────────────────────────────── */}
      <section className="relative pt-28 pb-16 overflow-hidden"
        style={{ background: 'linear-gradient(to bottom, #0e0e0e, #131313)' }}>
        <div className="absolute inset-0 pointer-events-none opacity-20"
          style={{ backgroundImage: 'radial-gradient(ellipse at 60% 0%, rgba(239,108,51,0.5) 0%, transparent 60%)' }} />

        <div className="relative max-w-7xl mx-auto px-8 md:px-12">
          <span className="block text-[10px] uppercase tracking-[0.4em] mb-4"
            style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
            Powered by The Recommendation Engine
          </span>
          <h1 className="font-black uppercase leading-tight mb-4"
            style={{ fontFamily: 'Epilogue', fontSize: 'clamp(2.5rem, 6vw, 5rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
            Curated for{' '}
            <span style={{ color: '#ffb599' }}>{username}</span>
          </h1>
          <p className="text-base max-w-xl"
            style={{ fontFamily: 'Inter', color: '#a78b80', fontWeight: 300, lineHeight: 1.6 }}>
            Films matched to your genre, actor, and language preferences — excluding everything you have already watched.
          </p>
        </div>
      </section>

      {/* ── HOW THE ENGINE WORKS ──────────────────────────────── */}
      <section className="py-10 px-8 md:px-12"
        style={{ background: '#0e0e0e', borderBottom: '1px solid rgba(88,66,57,0.15)' }}>
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] uppercase tracking-widest mb-5"
            style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
            Scoring Algorithm
          </p>
          <div className="flex flex-wrap gap-4">
            {SCORE_INFO.map((s, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-2.5"
                style={{ background: '#1c1b1b', borderRadius: '0.25rem', border: '1px solid rgba(88,66,57,0.15)' }}>
                <span className="text-xs font-black" style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
                  {s.pts}
                </span>
                <div>
                  <p className="text-[11px] font-black uppercase" style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                    {s.label}
                  </p>
                  <p className="text-[10px]" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
                    {s.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── RESULTS ───────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-8 md:px-12 py-16">

        {loading && (
          <div>
            <p className="text-xs uppercase tracking-widest mb-8"
              style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
              Analysing your preferences…
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {Array(10).fill(null).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div style={{ aspectRatio: '2/3', background: '#1c1b1b', borderRadius: '0.25rem' }} />
                  <div className="mt-3 h-3 rounded" style={{ background: '#1c1b1b', width: '75%' }} />
                  <div className="mt-2 h-3 rounded" style={{ background: '#1c1b1b', width: '50%' }} />
                </div>
              ))}
            </div>
          </div>
        )}

        {!loading && error && (
          <EmptyState
            icon="⚠️"
            title="Engine Error"
            message={error}
            action={<button onClick={() => window.location.reload()} className="underline" style={{ color: '#ffb599' }}>Retry</button>}
          />
        )}

        {!loading && !error && recs.length === 0 && (
          <EmptyState
            icon="🎯"
            title="No Recommendations Yet"
            message="The engine needs at least one preference to work with. Set your favourite genre, actor, or language in your profile."
            action={
              <Link to="/profile"
                className="px-8 py-3 text-sm font-black uppercase tracking-widest inline-block transition-all hover:scale-105"
                style={{
                  fontFamily: 'Epilogue',
                  background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                  color: '#5a1c00',
                  borderRadius: '0.125rem',
                  boxShadow: '0 0 20px rgba(239,108,51,0.3)',
                }}>
                Set Preferences →
              </Link>
            }
          />
        )}

        {!loading && !error && recs.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-10">
              <p className="text-[10px] uppercase tracking-widest"
                style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                {recs.length} Film{recs.length !== 1 ? 's' : ''} matched
              </p>
              <Link to="/profile"
                className="text-xs font-black uppercase tracking-widest transition-colors"
                style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}
                onMouseOver={e => e.target.style.color = '#ffb599'}
                onMouseOut={e => e.target.style.color = '#a78b80'}>
                Refine Preferences →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {recs.map((rec) => {
                const movie = rec.movie || rec;
                const genres = movie.movie_genre?.map(mg => mg.genre?.genre_name).filter(Boolean) || [];
                const scorePercent = Math.min(100, Math.round((rec.recommendation_score / 25) * 100));

                return (
                  <Link key={rec.recommendation_id || movie.movie_id}
                    to={`/movie/${movie.movie_id}`}
                    className="group cursor-pointer block">

                    {/* Poster */}
                    <div className="relative overflow-hidden mb-4"
                      style={{ aspectRatio: '2/3', borderRadius: '0.25rem', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                      <img
                        src={movie.image_url || PLACEHOLDER}
                        alt={movie.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        onError={(e) => { e.target.src = PLACEHOLDER; }}
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4"
                        style={{ background: 'linear-gradient(to top, rgba(14,14,14,0.96) 0%, transparent 60%)' }}>
                        {genres.length > 0 && (
                          <p className="text-[10px] uppercase tracking-widest"
                            style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                            {genres.slice(0, 2).join(' · ')}
                          </p>
                        )}
                      </div>

                      {/* Rating badge */}
                      {movie.avg_rating > 0 && (
                        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5"
                          style={{ background: 'rgba(53,53,52,0.9)', backdropFilter: 'blur(8px)', borderRadius: '0.75rem' }}>
                          <span style={{ color: '#ffb599', fontSize: '11px' }}>★</span>
                          <span className="text-[11px] font-black" style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                            {Number(movie.avg_rating).toFixed(1)}
                          </span>
                        </div>
                      )}

                      {/* Match score badge */}
                      <div className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-black uppercase"
                        style={{
                          fontFamily: 'Space Grotesk',
                          background: 'rgba(255,181,153,0.15)',
                          color: '#ffb599',
                          border: '1px solid rgba(255,181,153,0.3)',
                          borderRadius: '0.125rem',
                        }}>
                        {scorePercent}% match
                      </div>
                    </div>

                    {/* Title */}
                    <h4 className="font-black uppercase tracking-tight text-sm leading-tight mb-1 transition-colors group-hover:text-[#ffb599]"
                      style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>
                      {movie.title}
                    </h4>

                    {/* Score bar */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 h-0.5 rounded-full overflow-hidden"
                        style={{ background: 'rgba(53,53,52,0.6)' }}>
                        <div className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${scorePercent}%`,
                            background: 'linear-gradient(to right, #ffb599, #ef6c33)',
                          }} />
                      </div>
                      <span className="text-[10px] font-black" style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                        {rec.recommendation_score?.toFixed(1)}
                      </span>
                    </div>

                    <p className="text-[11px] uppercase tracking-widest mt-1"
                      style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                      {movie.release_year}
                      {movie.language && ` · ${movie.language}`}
                    </p>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}

function EmptyState({ icon, title, message, action }) {
  return (
    <div className="py-28 flex flex-col items-center text-center max-w-lg mx-auto">
      <p className="text-5xl mb-6">{icon}</p>
      <h2 className="text-2xl font-black uppercase tracking-tight mb-4"
        style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
        {title}
      </h2>
      <p className="text-sm mb-8 leading-relaxed" style={{ fontFamily: 'Inter', color: '#a78b80' }}>
        {message}
      </p>
      {action}
    </div>
  );
}
