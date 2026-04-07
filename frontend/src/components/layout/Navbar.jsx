import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 md:px-12 py-5"
      style={{ background: 'rgba(14,14,14,0.75)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)' }}>

      {/* Logo */}
      <Link to={user ? '/home' : '/'}
        className="text-2xl font-black uppercase tracking-widest transition-colors"
        style={{ fontFamily: 'Epilogue, sans-serif', color: '#ffb599' }}>
        Scarface
      </Link>

      {/* Desktop Nav links */}
      <div className="hidden md:flex items-center gap-10">
        {user ? (
          <>
            <NavLink to="/home"            active={isActive('/home')}>Explore</NavLink>
            <NavLink to="/recommendations" active={isActive('/recommendations')}>Recommendations</NavLink>
            <NavLink to="/profile"         active={isActive('/profile')}>Watchlist</NavLink>
            <NavLink to="/admin"           active={isActive('/admin')}>Admin</NavLink>
          </>
        ) : (
          <>
            <NavLink to="/"  active={isActive('/')}>Home</NavLink>
            <NavLink to="/auth" active={false}>Explore</NavLink>
            <NavLink to="/auth" active={false}>Community</NavLink>
          </>
        )}
      </div>

      {/* Auth buttons */}
      <div className="flex items-center gap-5">
        {user ? (
          <>
            <Link to="/profile"
              className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black uppercase transition-transform hover:scale-110"
              style={{ background: 'linear-gradient(135deg,#ffb599,#ef6c33)', color: '#5a1c00', fontFamily: 'Epilogue' }}>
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
              style={{ fontFamily: 'Epilogue, sans-serif', color: '#e5e2e1' }}
              onMouseOver={e => e.target.style.color = '#ffb599'}
              onMouseOut={e => e.target.style.color = '#e5e2e1'}>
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

function NavLink({ to, children, active }) {
  return (
    <Link to={to}
      className="text-xs font-black uppercase tracking-widest pb-1 transition-colors"
      style={{
        fontFamily: 'Epilogue, sans-serif',
        color: active ? '#ffb599' : '#a78b80',
        borderBottom: active ? '2px solid #ffb599' : '2px solid transparent',
      }}
      onMouseOver={e => { if (!active) e.currentTarget.style.color = '#e5e2e1'; }}
      onMouseOut={e => { if (!active) e.currentTarget.style.color = '#a78b80'; }}>
      {children}
    </Link>
  );
}
