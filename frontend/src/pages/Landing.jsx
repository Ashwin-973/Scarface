import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { fetchTrending } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  {
    icon: '⚡',
    title: 'Hyper-Personalized Engine',
    desc: 'Our neural network analyzes your preferences to curate a gallery that evolves with your taste.',
  },
  {
    icon: '📖',
    title: 'Track Your Journey',
    desc: 'Maintain a pristine log of every cinematic milestone. From forgotten indies to legendary blockbusters.',
  },
  {
    icon: '🎭',
    title: 'Community Critics',
    desc: 'Engage with a refined circle of cinephiles. Discover reviews that offer depth over clickbait.',
  },
];

const PLACEHOLDER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';

export default function Landing() {
  const { user } = useAuth();
  const [trending, setTrending] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);

  useEffect(() => {
    fetchTrending(5)
      .then(data => setTrending(data || []))
      .catch(() => setTrending([]))
      .finally(() => setTrendingLoading(false));
  }, []);

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      {/* ── HERO ───────────────────────────────────────────────── */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0"
          style={{ background: 'linear-gradient(135deg, #0e0e0e 0%, #1a0a00 50%, #0e0e0e 100%)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `radial-gradient(ellipse at 30% 50%, rgba(255,107,53,0.3) 0%, transparent 60%),
                                radial-gradient(ellipse at 70% 50%, rgba(255,181,153,0.15) 0%, transparent 50%)`,
            }} />
        </div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
          <span className="inline-block text-[11px] uppercase tracking-[0.4em] mb-6"
            style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
            The Digital Auteur Experience
          </span>

          <h1 className="font-black uppercase leading-[0.88] mb-8"
            style={{ fontFamily: 'Epilogue, sans-serif', fontSize: 'clamp(3.5rem, 10vw, 7rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
            Stop Browsing.<br />
            <span style={{ color: '#ffb599' }}>Start Watching.</span>
          </h1>

          <p className="text-lg md:text-xl mb-12 mx-auto max-w-2xl"
            style={{ fontFamily: 'Inter', color: '#e0c0b5', fontWeight: 300, lineHeight: 1.6 }}>
            AI-powered recommendations based on your unique cinematic taste.
          </p>

          {/* ── CTA adapts to auth state ── */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            {user ? (
              <>
                <Link to="/home"
                  className="px-10 py-4 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                    color: '#5a1c00',
                    boxShadow: '0 0 30px rgba(239,108,51,0.4)',
                    borderRadius: '0.125rem',
                  }}>
                  Enter the Lobby →
                </Link>
                <Link to="/recommendations"
                  className="px-10 py-4 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'rgba(53,53,52,0.4)',
                    backdropFilter: 'blur(20px)',
                    color: '#e5e2e1',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.125rem',
                  }}>
                  My Recommendations
                </Link>
              </>
            ) : (
              <>
                <Link to="/auth?mode=signup"
                  className="px-10 py-4 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                    color: '#5a1c00',
                    boxShadow: '0 0 30px rgba(239,108,51,0.4)',
                    borderRadius: '0.125rem',
                  }}>
                  Get Started — It's Free
                </Link>
                <Link to="/auth"
                  className="px-10 py-4 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'rgba(53,53,52,0.4)',
                    backdropFilter: 'blur(20px)',
                    color: '#e5e2e1',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.125rem',
                  }}>
                  Login
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce" style={{ color: '#ffb599' }}>↓</div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────── */}
      <section className="py-28 px-8 md:px-12" style={{ background: '#131313' }}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURES.map((f, i) => (
            <div key={i} className="p-10 transition-all duration-500 group cursor-default"
              style={{ background: 'rgba(53,53,52,0.3)', backdropFilter: 'blur(20px)', borderRadius: '0.5rem' }}
              onMouseOver={e => e.currentTarget.style.background = 'rgba(53,53,52,0.6)'}
              onMouseOut={e => e.currentTarget.style.background = 'rgba(53,53,52,0.3)'}>
              <div className="w-14 h-14 flex items-center justify-center mb-7 text-2xl rounded-full transition-transform group-hover:scale-110"
                style={{ background: 'rgba(255,181,153,0.1)', border: '1px solid rgba(255,181,153,0.2)' }}>
                {f.icon}
              </div>
              <h3 className="text-xl font-black uppercase tracking-tight mb-4"
                style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>{f.title}</h3>
              <p className="leading-relaxed" style={{ fontFamily: 'Inter', color: '#a78b80', fontSize: '0.9rem' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── NOW TRENDING ─────────────────────────────────────── */}
      <section className="py-24 overflow-hidden" style={{ background: '#0e0e0e' }}>
        <div className="px-8 md:px-12 mb-10">
          <span className="block text-[10px] uppercase tracking-[0.4em] mb-3"
            style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
            Sélection du Jour
          </span>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter"
            style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>
            Now Trending
          </h2>
        </div>

        <div className="flex gap-7 px-8 md:px-12 overflow-x-auto pb-8" style={{ scrollbarWidth: 'none' }}>
          {trendingLoading
            ? Array(5).fill(null).map((_, i) => (
              <div key={i} className="flex-none animate-pulse" style={{ width: '280px' }}>
                <div style={{ aspectRatio: '2/3', background: '#1c1b1b', borderRadius: '0.25rem' }} />
                <div className="mt-4 h-4 rounded" style={{ background: '#1c1b1b', width: '70%' }} />
              </div>
            ))
            : trending.length === 0
              ? (
                <div className="py-16 w-full text-center">
                  <p className="text-sm" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
                    No movies yet.{' '}
                    {user && <Link to="/admin" style={{ color: '#ffb599' }}>Add some in Admin →</Link>}
                  </p>
                </div>
              )
              : trending.map((movie) => (
                <Link key={movie.movie_id} to={`/movie/${movie.movie_id}`}
                  className="flex-none group cursor-pointer" style={{ width: '280px' }}>
                  <div className="relative overflow-hidden mb-5"
                    style={{ aspectRatio: '2/3', borderRadius: '0.25rem', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
                    <img
                      src={movie.image_url || PLACEHOLDER}
                      alt={movie.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={(e) => { e.target.src = PLACEHOLDER; }}
                    />
                    <div className="absolute inset-0 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                      style={{ background: 'linear-gradient(to top, rgba(19,19,19,0.95) 0%, transparent 60%)' }} />
                    {movie.all_time_avg_rating > 0 && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1"
                        style={{ background: 'rgba(53,53,52,0.85)', backdropFilter: 'blur(10px)', borderRadius: '0.75rem' }}>
                        <span style={{ color: '#ffb599', fontSize: '12px' }}>★</span>
                        <span className="text-xs font-black" style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                          {Number(movie.all_time_avg_rating).toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                  <h4 className="font-black uppercase tracking-tight transition-colors group-hover:text-[#ffb599] leading-tight mb-1"
                    style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>
                    {movie.title}
                  </h4>
                  <p className="text-[11px] uppercase tracking-widest" style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                    {movie.release_year}
                  </p>
                </Link>
              ))
          }
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────── */}
      <section className="py-40 flex flex-col items-center justify-center text-center px-6"
        style={{ background: '#131313', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
        <h2 className="font-black uppercase leading-tight mb-10"
          style={{ fontFamily: 'Epilogue, sans-serif', fontSize: 'clamp(2.5rem, 7vw, 5rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
          Your Digital Auteur<br />Journey Begins Now.
        </h2>
        {user ? (
          <Link to="/home"
            className="px-16 py-5 text-lg font-black uppercase tracking-widest transition-all hover:scale-110 active:scale-95"
            style={{
              fontFamily: 'Epilogue',
              background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
              color: '#5a1c00',
              boxShadow: '0 0 50px rgba(255,181,153,0.2)',
              borderRadius: '0.125rem',
            }}>
            Enter the Lobby →
          </Link>
        ) : (
          <Link to="/auth?mode=signup"
            className="px-16 py-5 text-lg font-black uppercase tracking-widest transition-all hover:scale-110 active:scale-95"
            style={{
              fontFamily: 'Epilogue',
              background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
              color: '#5a1c00',
              boxShadow: '0 0 50px rgba(255,181,153,0.2)',
              borderRadius: '0.125rem',
            }}>
            Create Your Account
          </Link>
        )}
      </section>

      <Footer />
    </div>
  );
}
