import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Carousel from '../components/movies/Carousel';
import { useMovies, useRecommendations } from '../hooks/useMovies';
import { useAuth } from '../hooks/useAuth';

// Featured movie hero banner (static for now)
const FEATURED = {
  title: 'No Country for Old Men',
  year: 2007,
  genre: 'Crime · Thriller · Neo-Western',
  description: 'Violence and its consequences echo across a desolate Texas landscape as a hunter stumbles upon a drug deal gone wrong. The Coen Brothers at their most relentless.',
};

export default function Home() {
  const { user } = useAuth();
  const { trending, movies, loading } = useMovies();
  const { recommendations, loading: recsLoading } = useRecommendations();
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Auteur';

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      {/* ── FEATURED HERO BANNER ──────────────────────────────── */}
      <section className="relative h-[70vh] flex items-end overflow-hidden"
        style={{ paddingTop: '80px' }}>
        {/* Background */}
        <div className="absolute inset-0 z-0"
          style={{
            background: 'linear-gradient(135deg, #0e0e0e 0%, #1a0800 50%, #0e0e0e 100%)',
          }}>
          <div className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `radial-gradient(ellipse at 20% 60%, rgba(239,108,51,0.4) 0%, transparent 50%),
                                radial-gradient(ellipse at 80% 30%, rgba(255,181,153,0.15) 0%, transparent 40%)`,
            }} />
        </div>

        {/* Content */}
        <div className="relative z-10 px-8 md:px-16 pb-16 max-w-3xl">
          <span className="inline-block text-[10px] uppercase tracking-[0.4em] mb-4"
            style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
            Featured Tonight
          </span>
          <h1 className="font-black uppercase leading-[0.9] mb-5"
            style={{ fontFamily: 'Epilogue', fontSize: 'clamp(2.5rem, 6vw, 5rem)', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
            {FEATURED.title}
          </h1>
          <p className="text-sm mb-3" style={{ fontFamily: 'Space Grotesk', color: '#a78b80', letterSpacing: '0.1em' }}>
            {FEATURED.year} · {FEATURED.genre}
          </p>
          <p className="text-base max-w-xl mb-8 leading-relaxed"
            style={{ fontFamily: 'Inter', color: '#e0c0b5', fontWeight: 300 }}>
            {FEATURED.description}
          </p>
          <div className="flex gap-4">
            <button className="px-8 py-3 text-sm font-black uppercase tracking-widest"
              style={{
                fontFamily: 'Epilogue',
                background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                color: '#5a1c00',
                borderRadius: '0.125rem',
                boxShadow: '0 0 20px rgba(239,108,51,0.3)',
              }}>
              ▶ Play
            </button>
            <button className="px-8 py-3 text-sm font-black uppercase tracking-widest"
              style={{
                fontFamily: 'Epilogue',
                background: 'rgba(53,53,52,0.5)',
                backdropFilter: 'blur(20px)',
                color: '#e5e2e1',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '0.125rem',
              }}>
              More Info
            </button>
          </div>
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
          cardSize="md"
        />

        {recommendations.length > 0 && (
          <Carousel
            title="Because You Watched"
            subtitle={`Curated for ${username}`}
            movies={recommendations.map(r => r.movie || r)}
            loading={recsLoading}
            cardSize="md"
          />
        )}

        <Carousel
          title="Top Rated in Crime"
          subtitle="The Auteur Selection"
          movies={movies.slice(0, 10)}
          loading={loading}
          cardSize="md"
        />
      </div>

      <Footer />
    </div>
  );
}
