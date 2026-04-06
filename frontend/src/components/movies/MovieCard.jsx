import { Link } from 'react-router-dom';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';

export default function MovieCard({ movie, size = 'md' }) {
  const { movie_id, title, release_year, avg_rating, language, image_url } = movie || {};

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
          src={image_url || PLACEHOLDER}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          onError={(e) => { e.target.src = PLACEHOLDER; }}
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
