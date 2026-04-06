import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useState } from 'react';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 md:px-12 py-5"
      style={{ background: 'rgba(14,14,14,0.7)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>

      {/* Logo */}
      <Link to={user ? '/home' : '/'}
        className="text-2xl font-black uppercase tracking-widest"
        style={{ fontFamily: 'Epilogue, sans-serif', color: '#ffb599' }}>
        Scarface
      </Link>

      {/* Desktop Nav */}
      <div className="hidden md:flex items-center gap-10">
        {user ? (
          <>
            <NavLink to="/home">Explore</NavLink>
            <NavLink to="/home">Recommendations</NavLink>
            <NavLink to="/profile">Watchlist</NavLink>
            <NavLink to="/profile">Community</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/">Explore</NavLink>
            <NavLink to="/">Recommendations</NavLink>
            <NavLink to="/">Watchlist</NavLink>
            <NavLink to="/">Community</NavLink>
          </>
        )}
      </div>

      {/* Auth Buttons */}
      <div className="flex items-center gap-5">
        {user ? (
          <>
            <Link to="/profile"
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black uppercase"
              style={{ background: 'linear-gradient(135deg,#ffb599,#ef6c33)', color: '#5a1c00' }}>
              {(user.user_metadata?.username?.[0] || user.email[0]).toUpperCase()}
            </Link>
            <button onClick={handleSignOut}
              className="text-xs font-black uppercase tracking-widest transition-colors"
              style={{ fontFamily: 'Epilogue, sans-serif', color: '#a78b80' }}
              onMouseOver={e => e.target.style.color = '#e5e2e1'}
              onMouseOut={e => e.target.style.color = '#a78b80'}>
              Sign Out
            </button>
          </>
        ) : (
          <>
            <Link to="/auth"
              className="text-xs font-black uppercase tracking-widest transition-colors"
              style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}>
              Login
            </Link>
            <Link to="/auth?mode=signup"
              className="px-6 py-2.5 text-xs font-black uppercase tracking-widest transition-transform hover:scale-105 active:scale-95"
              style={{
                fontFamily: 'Epilogue, sans-serif',
                background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                color: '#5a1c00',
                boxShadow: '0 0 20px rgba(239,108,51,0.3)',
                borderRadius: '0.125rem',
              }}>
              Join Free
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

function NavLink({ to, children }) {
  return (
    <Link to={to}
      className="text-xs font-black uppercase tracking-widest transition-colors"
      style={{ fontFamily: 'Epilogue, sans-serif', color: '#a78b80' }}
      onMouseOver={e => e.target.style.color = '#e5e2e1'}
      onMouseOut={e => e.target.style.color = '#a78b80'}>
      {children}
    </Link>
  );
}
