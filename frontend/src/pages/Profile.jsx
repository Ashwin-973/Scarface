import { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { useAuth } from '../hooks/useAuth';
import {
  fetchWatchHistory,
  deleteFromWatchHistory,
  fetchPreferences,
  savePreferences,
  fetchReviewsByMovie,
} from '../services/api';

const TABS = ['WATCH HISTORY', 'MY REVIEWS', 'PREFERENCES'];

const GENRES = ['Action', 'Drama', 'Crime', 'Noir', 'Sci-Fi', 'Thriller', 'Comedy', 'Horror'];
const LANGUAGES = ['English (International)', 'English', 'French', 'Spanish', 'Italian', 'German', 'Korean', 'Japanese'];

export default function Profile() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('PREFERENCES');
  const [watchHistory, setWatchHistory] = useState([]);
  const [prefs, setPrefs] = useState({ preferred_language: '', preferred_genre: '', preferred_actor: '' });
  const [prefsSaving, setPrefsSaving] = useState(false);
  const [prefsSaved, setPrefsSaved] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'Auteur';

  useEffect(() => {
    fetchWatchHistory().then(setWatchHistory).catch(() => {});
    fetchPreferences().then(p => {
      if (p) {
        setPrefs(p);
        if (p.preferred_genre) setSelectedGenres(p.preferred_genre.split(',').map(g => g.trim()));
      }
    }).catch(() => {});
  }, []);

  const handleSavePrefs = async () => {
    setPrefsSaving(true);
    try {
      await savePreferences({ ...prefs, preferred_genre: selectedGenres.join(', ') });
      setPrefsSaved(true);
      setTimeout(() => setPrefsSaved(false), 2500);
    } catch {}
    finally { setPrefsSaving(false); }
  };

  const toggleGenre = (g) => {
    setSelectedGenres(prev =>
      prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]
    );
  };

  const handleDeleteWatch = async (id) => {
    await deleteFromWatchHistory(id);
    setWatchHistory(prev => prev.filter(w => w.watch_id !== id));
  };

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'October 2024';

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      {/* ── PROFILE HEADER ───────────────────────────────── */}
      <section className="relative pt-24 pb-0 overflow-hidden"
        style={{ background: 'linear-gradient(to bottom, #1a0500, #131313)' }}>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'radial-gradient(ellipse at 60% 0%, rgba(239,108,51,0.4) 0%, transparent 60%)',
        }} />
        <div className="relative max-w-7xl mx-auto px-8 md:px-12">
          <div className="flex items-end gap-8 pb-10">
            {/* Avatar */}
            <div className="w-28 h-28 flex-shrink-0 flex items-center justify-center text-4xl font-black uppercase"
              style={{
                background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                color: '#5a1c00',
                fontFamily: 'Epilogue',
                borderRadius: '0.25rem',
                border: '3px solid #ffb599',
                boxShadow: '0 0 30px rgba(255,181,153,0.3)',
              }}>
              {username[0].toUpperCase()}
            </div>

            {/* Info */}
            <div>
              <p className="text-[10px] uppercase tracking-[0.4em] mb-2"
                style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>
                Account Tier · The Auteur
              </p>
              <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tighter"
                style={{ fontFamily: 'Epilogue', color: '#e5e2e1', letterSpacing: '-0.02em' }}>
                {username}
              </h1>
              <div className="flex gap-6 mt-3">
                <span className="text-xs uppercase tracking-widest"
                  style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                  🎬 Joined: {joinedDate}
                </span>
                <span className="text-xs uppercase tracking-widest"
                  style={{ fontFamily: 'Space Grotesk', color: '#584239' }}>
                  🎥 Movies Watched: {watchHistory.length}
                </span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-8 border-b" style={{ borderColor: 'rgba(53,53,52,0.5)' }}>
            {TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className="pb-4 text-[11px] font-black uppercase tracking-widest transition-colors"
                style={{
                  fontFamily: 'Space Grotesk',
                  color: activeTab === tab ? '#ffb599' : '#584239',
                  borderBottom: activeTab === tab ? '2px solid #ffb599' : '2px solid transparent',
                  marginBottom: '-1px',
                }}>
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ── CONTENT ──────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-8 md:px-12 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">

          {/* Main content */}
          <div>
            {/* ─ WATCH HISTORY ─ */}
            {activeTab === 'WATCH HISTORY' && (
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter mb-8"
                  style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                  Watch History
                </h2>
                {watchHistory.length === 0 ? (
                  <p style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>No movies watched yet.</p>
                ) : (
                  <div className="space-y-3">
                    {watchHistory.map(item => (
                      <div key={item.watch_id}
                        className="flex items-center gap-5 p-4 transition-all"
                        style={{ background: '#1c1b1b', borderRadius: '0.25rem' }}>
                        <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#ffb599' }} />
                        <div className="flex-1">
                          <p className="text-sm font-black uppercase"
                            style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                            {item.movie?.title || 'Unknown Movie'}
                          </p>
                          <p className="text-[10px] uppercase tracking-widest mt-0.5"
                            style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                            {item.completion_status} · {new Date(item.watch_date).toLocaleDateString()}
                          </p>
                        </div>
                        {item.movie?.avg_rating > 0 && (
                          <div className="flex items-center gap-1">
                            <span style={{ color: '#ffb599', fontSize: '12px' }}>★</span>
                            <span className="text-xs font-black" style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                              {Number(item.movie.avg_rating).toFixed(1)}
                            </span>
                          </div>
                        )}
                        <button onClick={() => handleDeleteWatch(item.watch_id)}
                          className="text-xs transition-colors"
                          style={{ color: '#584239' }}
                          onMouseOver={e => e.target.style.color = '#ffb4ab'}
                          onMouseOut={e => e.target.style.color = '#584239'}>
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ─ PREFERENCES ─ */}
            {activeTab === 'PREFERENCES' && (
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter mb-8"
                  style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                  User Preferences
                </h2>

                <div className="p-8 space-y-8"
                  style={{ background: '#1c1b1b', borderRadius: '0.5rem' }}>

                  {/* Language */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest mb-3"
                      style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                      Preferred Language
                    </label>
                    <select
                      value={prefs.preferred_language || ''}
                      onChange={e => setPrefs(p => ({ ...p, preferred_language: e.target.value }))}
                      className="w-full px-4 py-3 text-sm outline-none appearance-none"
                      style={{
                        background: '#0e0e0e',
                        color: '#e5e2e1',
                        fontFamily: 'Inter',
                        borderRadius: '0.125rem',
                        border: '1px solid rgba(88,66,57,0.2)',
                      }}>
                      <option value="">Select language...</option>
                      {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>

                  {/* Genres */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest mb-4"
                      style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                      Preferred Genres
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {GENRES.map(g => {
                        const active = selectedGenres.includes(g);
                        return (
                          <button key={g} onClick={() => toggleGenre(g)}
                            className="px-4 py-1.5 text-xs font-black uppercase tracking-widest transition-all"
                            style={{
                              fontFamily: 'Space Grotesk',
                              color: active ? '#ffb599' : '#584239',
                              border: `1px solid ${active ? '#ffb599' : 'rgba(88,66,57,0.3)'}`,
                              background: active ? 'rgba(255,181,153,0.1)' : 'transparent',
                              borderRadius: '0.75rem',
                            }}>
                            {g}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Actor & Director */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest mb-2"
                        style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                        Preferred Actors
                      </label>
                      <input
                        value={prefs.preferred_actor || ''}
                        onChange={e => setPrefs(p => ({ ...p, preferred_actor: e.target.value }))}
                        placeholder="e.g. Marlon Brando"
                        className="w-full px-4 py-3 text-sm outline-none"
                        style={{
                          background: '#0e0e0e',
                          color: '#e5e2e1',
                          fontFamily: 'Inter',
                          borderRadius: '0.125rem',
                          border: '1px solid rgba(88,66,57,0.2)',
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest mb-2"
                        style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                        Preferred Directors
                      </label>
                      <input
                        placeholder="e.g. Martin Scorsese"
                        className="w-full px-4 py-3 text-sm outline-none"
                        style={{
                          background: '#0e0e0e',
                          color: '#e5e2e1',
                          fontFamily: 'Inter',
                          borderRadius: '0.125rem',
                          border: '1px solid rgba(88,66,57,0.2)',
                        }}
                        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
                        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'}
                      />
                    </div>
                  </div>

                  <button onClick={handleSavePrefs}
                    disabled={prefsSaving}
                    className="px-10 py-4 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
                    style={{
                      fontFamily: 'Epilogue',
                      background: prefsSaved
                        ? 'rgba(255,181,153,0.2)'
                        : 'linear-gradient(135deg,#ffb599,#ef6c33)',
                      color: prefsSaved ? '#ffb599' : '#5a1c00',
                      borderRadius: '0.125rem',
                      boxShadow: prefsSaved ? 'none' : '0 0 20px rgba(239,108,51,0.3)',
                    }}>
                    {prefsSaved ? '✓ Saved!' : prefsSaving ? 'Saving...' : 'Save Preferences'}
                  </button>
                </div>
              </div>
            )}

            {/* ─ REVIEWS ─ */}
            {activeTab === 'MY REVIEWS' && (
              <div>
                <h2 className="text-2xl font-black uppercase tracking-tighter mb-8"
                  style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                  My Reviews
                </h2>
                <p style={{ fontFamily: 'Inter', color: '#4a4a4a', fontSize: '0.9rem' }}>
                  Visit any movie page to write a review. Your reviews will appear here.
                </p>
              </div>
            )}
          </div>

          {/* ─ RECENT VIEWS SIDEBAR ─ */}
          <div>
            <div className="p-6" style={{ background: '#1c1b1b', borderRadius: '0.5rem' }}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-[11px] font-black uppercase tracking-widest"
                  style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                  Recent Views
                </h3>
                <span style={{ color: '#ffb599', fontSize: '14px' }}>⏱</span>
              </div>

              <div className="space-y-4">
                {watchHistory.slice(0, 4).map((item, i) => (
                  <div key={item.watch_id} className="flex gap-3 items-start">
                    <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                      style={{ background: i === 0 ? '#ffb599' : '#353534' }} />
                    <div className="flex-1">
                      <p className="text-xs font-black uppercase"
                        style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                        {item.movie?.title || 'Unknown'}
                      </p>
                      <p className="text-[9px] uppercase tracking-widest mt-0.5"
                        style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                        {new Date(item.watch_date).toLocaleDateString()}
                      </p>
                      {item.movie?.avg_rating > 0 && (
                        <div className="flex gap-0.5 mt-1">
                          {[1, 2, 3, 4, 5].map(star => (
                            <span key={star} style={{
                              color: star <= Math.round(item.movie.avg_rating) ? '#ffb599' : '#353534',
                              fontSize: '10px',
                            }}>★</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {watchHistory.length === 0 && (
                  <p className="text-xs" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
                    No history yet. Start watching!
                  </p>
                )}
              </div>

              {watchHistory.length > 4 && (
                <button
                  className="w-full mt-6 py-3 text-[10px] font-black uppercase tracking-widest transition-all"
                  onClick={() => setActiveTab('WATCH HISTORY')}
                  style={{
                    fontFamily: 'Space Grotesk',
                    color: '#a78b80',
                    border: '1px solid rgba(88,66,57,0.3)',
                    borderRadius: '0.125rem',
                  }}>
                  View Full History
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
