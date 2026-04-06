import { useRef } from 'react';
import MovieCard from './MovieCard';

export default function Carousel({ title, subtitle, movies = [], cardSize = 'md', loading = false }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    const amount = dir === 'left' ? -350 : 350;
    scrollRef.current?.scrollBy({ left: amount, behavior: 'smooth' });
  };

  const skeletons = Array(5).fill(null);

  return (
    <section className="py-14">
      {/* Header */}
      <div className="px-8 md:px-12 mb-8 flex justify-between items-end">
        <div>
          {subtitle && (
            <span className="block text-[10px] uppercase tracking-[0.3em] mb-2"
              style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
              {subtitle}
            </span>
          )}
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter"
            style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>
            {title}
          </h2>
        </div>

        {/* Scroll controls */}
        <div className="flex gap-3">
          {['left', 'right'].map(dir => (
            <button key={dir} onClick={() => scroll(dir)}
              className="w-10 h-10 flex items-center justify-center transition-colors rounded-full"
              style={{ background: 'rgba(53,53,52,0.4)', backdropFilter: 'blur(20px)', color: '#e5e2e1' }}
              onMouseOver={e => e.currentTarget.style.color = '#ffb599'}
              onMouseOut={e => e.currentTarget.style.color = '#e5e2e1'}>
              {dir === 'left' ? '←' : '→'}
            </button>
          ))}
        </div>
      </div>

      {/* Scroll Track */}
      <div ref={scrollRef}
        className="flex gap-6 px-8 md:px-12 overflow-x-auto pb-6"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>

        {loading
          ? skeletons.map((_, i) => (
            <div key={i} className="flex-none animate-pulse" style={{ width: cardSize === 'lg' ? '350px' : '280px' }}>
              <div style={{ aspectRatio: '2/3', background: '#1c1b1b', borderRadius: '0.25rem' }} />
              <div className="mt-4 h-4 rounded" style={{ background: '#1c1b1b', width: '70%' }} />
              <div className="mt-2 h-3 rounded" style={{ background: '#1c1b1b', width: '40%' }} />
            </div>
          ))
          : movies.map(movie => (
            <MovieCard key={movie.movie_id} movie={movie} size={cardSize} />
          ))
        }

        {!loading && movies.length === 0 && (
          <p className="text-sm" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
            No movies found.
          </p>
        )}
      </div>
    </section>
  );
}
