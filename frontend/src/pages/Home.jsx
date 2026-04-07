import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Carousel from '../components/movies/Carousel';
import { useMovies, useRecommendations } from '../hooks/useMovies';
import { useAuth } from '../hooks/useAuth';
import { Link } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();
  const { trending, movies, loading } = useMovies();
  const { recommendations, loading: recsLoading } = useRecommendations();
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Auteur';

  // Use top 5 trending for the hero background, show its title
  const featuredMovie = trending[0] || movies[0];

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      {/* ── FEATURED HERO BANNER ──────────────────────────────── */}
      <section className="relative h-[65vh] flex items-end overflow-hidden" style={{ paddingTop: '80px' }}>
        {/* Blurred poster as background when we have a real movie */}
        {featuredMovie?.image_url && (
          <div className="absolute inset-0 z-0">
            <img
              src={featuredMovie.image_url}
              alt=""
              className="w-full h-full object-cover"
              style={{ filter: 'blur(60px) brightness(0.25)', transform: 'scale(1.2)' }}
            />
          </div>
        )}

        {/* Fallback gradient */}
        <div className="absolute inset-0 z-0"
          style={{ background: 'linear-gradient(135deg, #0e0e0e 0%, #1a0800 50%, #0e0e0e 100%)' }}>
          <div className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(ellipse at 20% 60%, rgba(239,108,51,0.4) 0%, transparent 50%),
                                radial-gradient(ellipse at 80% 30%, rgba(255,181,153,0.15) 0%, transparent 40%)`,
            }} />
        </div>

        <div className="relative z-10 px-8 md:px-16 pb-16 max-w-3xl">
          <span className="inline-block text-[10px] uppercase tracking-[0.4em] mb-4"
            style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
            {featuredMovie ? 'Featured Tonight' : 'Welcome Back'}
          </span>

          {featuredMovie ? (
            <>
              <h1 className="font-black uppercase leading-[0.9] mb-5"
                style={{ fontFamily: 'Epilogue', fontSize: 'clamp(2.5rem, 6vw, 5rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
                {featuredMovie.title}
                <span className="block text-2xl mt-2" style={{ color: '#ffb599' }}>
                  ({featuredMovie.release_year})
                </span>
              </h1>
              <div className="flex gap-4">
                <Link to={`/movie/${featuredMovie.movie_id}`}
                  className="px-8 py-3 text-sm font-black uppercase tracking-widest transition-all hover:scale-105"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                    color: '#5a1c00',
                    borderRadius: '0.125rem',
                    boxShadow: '0 0 20px rgba(239,108,51,0.3)',
                  }}>
                  ▶ View Details
                </Link>
                <Link to="/recommendations"
                  className="px-8 py-3 text-sm font-black uppercase tracking-widest"
                  style={{
                    fontFamily: 'Epilogue',
                    background: 'rgba(53,53,52,0.5)',
                    backdropFilter: 'blur(20px)',
                    color: '#e5e2e1',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '0.125rem',
                  }}>
                  My Picks
                </Link>
              </div>
            </>
          ) : (
            <>
              <h1 className="font-black uppercase leading-[0.9] mb-5"
                style={{ fontFamily: 'Epilogue', fontSize: 'clamp(2.5rem, 6vw, 5rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
                Welcome,<br />
                <span style={{ color: '#ffb599' }}>{username}</span>
              </h1>
              <p className="text-base mb-6" style={{ fontFamily: 'Inter', color: '#a78b80', fontWeight: 300 }}>
                Add movies via the{' '}
                <Link to="/admin" style={{ color: '#ffb599' }}>Admin Panel</Link>{' '}
                to populate your lobby.
              </p>
            </>
          )}
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 z-5"
          style={{ background: 'linear-gradient(to bottom, transparent, #131313)' }} />
      </section>

      {/* ── CAROUSELS ─────────────────────────────────────────── */}
      <div style={{ background: '#131313' }}>
        <Carousel
          title="Trending This Week"
          subtitle="Sélection du Jour"
          movies={trending}
          loading={loading}
          emptyMessage="No trending data yet — add movies and ratings in the Admin panel."
          emptyLink="/admin"
        />

        <Carousel
          title="Top Rated"
          subtitle="The Auteur Selection"
          movies={movies}
          loading={loading}
          emptyMessage="No movies yet."
          emptyLink="/admin"
        />

        {(recommendations.length > 0 || recsLoading) && (
          <Carousel
            title="Because You Like It"
            subtitle={`Curated for ${username}`}
            movies={recommendations.map(r => r.movie || r)}
            loading={recsLoading}
            emptyMessage=""
          />
        )}
      </div>

      <Footer />
    </div>
  );
}
