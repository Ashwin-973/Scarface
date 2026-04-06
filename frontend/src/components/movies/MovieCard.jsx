import { Link } from 'react-router-dom';

const FALLBACK_POSTERS = {
  'The Godfather':          'https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=400&q=80',
  'Fight Club':             'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&q=80',
  'Goodfellas':             'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=400&q=80',
  'Pulp Fiction':           'https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?w=400&q=80',
  'The Matrix':             'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&q=80',
  'Scarface':               'https://images.unsplash.com/photo-1499336315816-097655dcfbda?w=400&q=80',
  'No Country for Old Men': 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=400&q=80',
  'Interstellar':           'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&q=80',
  'The Dark Knight':        'https://images.unsplash.com/photo-1531259683007-016a7b628fc3?w=400&q=80',
  'The Godfather Part II':  'https://images.unsplash.com/photo-1534809027769-b00d750a6bac?w=400&q=80',
  'default':                'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80',
};

export default function MovieCard({ movie, size = 'md' }) {
  const { movie_id, title, release_year, avg_rating, language } = movie || {};
  const posterUrl = FALLBACK_POSTERS[title] || FALLBACK_POSTERS['default'];

  const widths = { sm: '200px', md: '280px', lg: '350px' };
  const width = widths[size] || widths.md;

  const ratingColor = avg_rating >= 4 ? '#ffb599' : avg_rating >= 3 ? '#e0c0b5' : '#a78b80';

  return (
    <Link to={`/movie/${movie_id}`}
      className="flex-none group cursor-pointer block"
      style={{ width }}>
      <div className="relative overflow-hidden mb-4"
        style={{ aspectRatio: '2/3', borderRadius: '0.25rem', boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }}>
        <img
          src={posterUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: 'linear-gradient(to top, rgba(19,19,19,0.9) 0%, transparent 60%)' }} />

        {/* Rating badge */}
        {avg_rating > 0 && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1"
            style={{
              background: 'rgba(53,53,52,0.85)',
              backdropFilter: 'blur(10px)',
              borderRadius: '0.75rem',
            }}>
            <span style={{ color: '#ffb599', fontSize: '12px' }}>★</span>
            <span className="text-xs font-black" style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
              {Number(avg_rating).toFixed(1)}
            </span>
          </div>
        )}

        {/* Language tag */}
        {language && (
          <div className="absolute bottom-3 left-3 px-2 py-0.5 text-[9px] uppercase tracking-widest"
            style={{
              fontFamily: 'Space Grotesk',
              color: '#e0c0b5',
              background: 'rgba(19,19,19,0.7)',
              borderRadius: '0.125rem',
            }}>
            {language}
          </div>
        )}
      </div>

      {/* Title */}
      <h4 className="font-black uppercase tracking-tight transition-colors group-hover:text-[#ffb599] leading-tight mb-1"
        style={{ fontFamily: 'Epilogue, sans-serif', fontSize: '1rem', color: '#e5e2e1' }}>
        {title}
      </h4>
      <p className="text-[11px] uppercase tracking-widest" style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
        {release_year}
        {avg_rating > 0 && (
          <span style={{ color: ratingColor }}> · ★ {Number(avg_rating).toFixed(1)}</span>
        )}
      </p>
    </Link>
  );
}
