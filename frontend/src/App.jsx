import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';

import Landing from './pages/Landing';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import Profile from './pages/Profile';
import Auth from './pages/Auth';
import AdminMovies from './pages/AdminMovies';
import Recommendations from './pages/Recommendations';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#131313' }}>
      <div className="w-10 h-10 border-2 border-t-transparent rounded-full animate-spin"
        style={{ borderColor: '#ffb599', borderTopColor: 'transparent' }} />
    </div>
  );
  return user ? children : <Navigate to="/auth" replace />;
}

// Auth-only guard — only redirects AWAY from the login page once authenticated
function AuthRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/home" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Landing is always accessible — logged-in users see "Enter Lobby" CTA */}
      <Route path="/" element={<Landing />} />

      {/* Auth pages redirect to /home when already signed in */}
      <Route path="/auth" element={<AuthRoute><Auth /></AuthRoute>} />

      {/* Public movie detail — anyone can browse */}
      <Route path="/movie/:id" element={<MovieDetails />} />

      {/* Protected */}
      <Route path="/home"            element={<ProtectedRoute><Home /></ProtectedRoute>} />
      <Route path="/profile"         element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
      <Route path="/admin"           element={<ProtectedRoute><AdminMovies /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
