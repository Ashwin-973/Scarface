import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { fetchAllMovies, createMovie, updateMovie, deleteMovie, rateMovie } from '../services/api';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';

const EMPTY_FORM = {
  title: '',
  release_year: '',
  duration: '',
  language: 'English',
  description: '',
  image_url: '',
  initial_rating: '',
};

export default function AdminMovies() {
  const [movies, setMovies]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showForm, setShowForm]           = useState(false);
  const [editingMovie, setEditingMovie]   = useState(null);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [saving, setSaving]               = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [error, setError]                 = useState(null);
  const [success, setSuccess]             = useState(null);

  const loadMovies = () => {
    setLoading(true);
    fetchAllMovies(1, 50)
      .then(res => setMovies(res.data || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadMovies(); }, []);

  const flash = (msg, type = 'success') => {
    type === 'success' ? setSuccess(msg) : setError(msg);
    setTimeout(() => { setSuccess(null); setError(null); }, 3500);
  };

  const openCreate = () => {
    setEditingMovie(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
    setError(null);
  };

  const openEdit = (movie) => {
    setEditingMovie(movie);
    setForm({
      title:          movie.title || '',
      release_year:   movie.release_year || '',
      duration:       movie.duration || '',
      language:       movie.language || 'English',
      description:    movie.description || '',
      image_url:      movie.image_url || '',
      initial_rating: '',       // not editable after creation
    });
    setShowForm(true);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...form,
        release_year:   parseInt(form.release_year),
        duration:       form.duration ? parseInt(form.duration) : null,
        initial_rating: form.initial_rating ? parseInt(form.initial_rating) : undefined,
      };

      if (editingMovie) {
        const updated = await updateMovie(editingMovie.movie_id, payload);
        setMovies(prev => prev.map(m => m.movie_id === updated.movie_id ? updated : m));
        flash('Movie updated successfully!');
      } else {
        const created = await createMovie(payload);
        setMovies(prev => [created, ...prev]);
        flash('Movie created successfully!');
      }
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMovie(id);
      setMovies(prev => prev.filter(m => m.movie_id !== id));
      setDeleteConfirm(null);
      flash('Movie deleted.');
    } catch (err) {
      flash(err.response?.data?.error || 'Delete failed.', 'error');
    }
  };

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <div style={{ background: '#131313', minHeight: '100vh' }}>
      <Navbar />

      <div className="pt-28 pb-20 max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <span className="block text-[10px] uppercase tracking-[0.4em] mb-2"
              style={{ fontFamily: 'Space Grotesk', color: '#ffb599' }}>Admin Panel</span>
            <h1 className="text-4xl font-black uppercase tracking-tighter"
              style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
              Manage Movies
              <span className="ml-4 text-base font-black" style={{ color: '#584239' }}>
                ({movies.length} total)
              </span>
            </h1>
          </div>
          <button onClick={openCreate}
            className="px-7 py-3 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 active:scale-95"
            style={{
              fontFamily: 'Epilogue',
              background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
              color: '#5a1c00',
              borderRadius: '0.125rem',
              boxShadow: '0 0 20px rgba(239,108,51,0.3)',
            }}>
            + Add Movie
          </button>
        </div>

        {/* Flash messages */}
        {success && (
          <div className="mb-6 px-5 py-3 text-sm font-medium"
            style={{ background: 'rgba(255,181,153,0.12)', color: '#ffb599', fontFamily: 'Inter', borderRadius: '0.25rem' }}>
            ✓ {success}
          </div>
        )}
        {error && !showForm && (
          <div className="mb-6 px-5 py-3 text-sm font-medium"
            style={{ background: 'rgba(255,180,171,0.12)', color: '#ffb4ab', fontFamily: 'Inter', borderRadius: '0.25rem' }}>
            ✕ {error}
          </div>
        )}

        {/* ── FORM MODAL ────────────────────────────────────────── */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-y-auto"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}>
            <div className="w-full max-w-xl p-8 my-8"
              style={{ background: '#1c1b1b', borderRadius: '0.5rem', border: '1px solid rgba(88,66,57,0.3)' }}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black uppercase tracking-tight"
                  style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                  {editingMovie ? 'Edit Movie' : 'Add New Movie'}
                </h2>
                <button onClick={() => setShowForm(false)}
                  className="text-lg transition-colors"
                  style={{ color: '#584239' }}
                  onMouseOver={e => e.target.style.color = '#e5e2e1'}
                  onMouseOut={e => e.target.style.color = '#584239'}>✕</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <FormField label="Title *" name="title" value={form.title} onChange={handleChange} required />

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Release Year *" name="release_year" type="number"
                    value={form.release_year} onChange={handleChange} required />
                  <FormField label="Duration (min)" name="duration" type="number"
                    value={form.duration} onChange={handleChange} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Language */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest mb-2"
                      style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>Language</label>
                    <select name="language" value={form.language} onChange={handleChange}
                      className="w-full px-4 py-3 text-sm outline-none"
                      style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}>
                      {['English', 'French', 'Spanish', 'Italian', 'German', 'Korean', 'Japanese', 'Hindi', 'Portuguese'].map(l =>
                        <option key={l} value={l}>{l}</option>
                      )}
                    </select>
                  </div>

                  {/* Initial rating — only on create */}
                  {!editingMovie && (
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest mb-2"
                        style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                        Initial Rating (1–5) ★
                      </label>
                      <select name="initial_rating" value={form.initial_rating} onChange={handleChange}
                        className="w-full px-4 py-3 text-sm outline-none"
                        style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}>
                        <option value="">— No rating —</option>
                        {[1, 2, 3, 4, 5].map(n =>
                          <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>
                        )}
                      </select>
                    </div>
                  )}
                </div>

                {/* Image URL with live preview */}
                <div>
                  <FormField label="Poster Image URL" name="image_url"
                    value={form.image_url} onChange={handleChange} placeholder="https://..." />
                  {form.image_url && (
                    <div className="mt-2 flex items-center gap-3">
                      <img src={form.image_url} alt="preview"
                        className="object-cover" style={{ width: '44px', height: '60px', borderRadius: '0.125rem' }}
                        onError={(e) => { e.target.style.display = 'none'; }} />
                      <span className="text-[10px]" style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                        Poster preview
                      </span>
                    </div>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] uppercase tracking-widest mb-2"
                    style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>Description</label>
                  <textarea name="description" value={form.description} onChange={handleChange}
                    rows={3} placeholder="Plot synopsis..."
                    className="w-full resize-none text-sm p-4 outline-none"
                    style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'} />
                </div>

                {error && (
                  <p className="text-xs" style={{ color: '#ffb4ab', fontFamily: 'Inter' }}>✕ {error}</p>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving}
                    className="flex-1 py-3 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 disabled:opacity-50"
                    style={{
                      fontFamily: 'Epilogue',
                      background: 'linear-gradient(135deg,#ffb599,#ef6c33)',
                      color: '#5a1c00',
                      borderRadius: '0.125rem',
                    }}>
                    {saving ? 'Saving...' : editingMovie ? 'Update Movie' : 'Create Movie'}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)}
                    className="px-6 py-3 text-sm font-black uppercase tracking-widest"
                    style={{ fontFamily: 'Epilogue', background: 'rgba(53,53,52,0.4)', color: '#a78b80', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── DELETE CONFIRM ────────────────────────────────────── */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(10px)' }}>
            <div className="w-full max-w-sm p-8"
              style={{ background: '#1c1b1b', borderRadius: '0.5rem', border: '1px solid rgba(255,180,171,0.2)' }}>
              <h3 className="text-xl font-black uppercase mb-3" style={{ fontFamily: 'Epilogue', color: '#ffb4ab' }}>
                Delete Movie?
              </h3>
              <p className="text-sm mb-6" style={{ fontFamily: 'Inter', color: '#a78b80' }}>
                Permanently deletes <strong style={{ color: '#e5e2e1' }}>{deleteConfirm.title}</strong>{' '}
                and all associated reviews, ratings, and watch history.
              </p>
              <div className="flex gap-3">
                <button onClick={() => handleDelete(deleteConfirm.movie_id)}
                  className="flex-1 py-3 text-sm font-black uppercase tracking-widest"
                  style={{ fontFamily: 'Epilogue', background: '#93000a', color: '#ffdad6', borderRadius: '0.125rem' }}>
                  Delete
                </button>
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-6 py-3 text-sm font-black uppercase tracking-widest"
                  style={{ fontFamily: 'Epilogue', background: 'rgba(53,53,52,0.4)', color: '#a78b80', borderRadius: '0.125rem' }}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── MOVIE TABLE ───────────────────────────────────────── */}
        {loading ? (
          <div className="space-y-3">
            {Array(6).fill(null).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded" style={{ background: '#1c1b1b' }} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-4xl mb-4">🎬</p>
            <p className="font-black uppercase text-lg mb-2" style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>No Movies Yet</p>
            <p className="text-sm mb-6" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
              Add your first movie to get started.
            </p>
            <button onClick={openCreate}
              className="px-8 py-3 text-sm font-black uppercase tracking-widest"
              style={{ fontFamily: 'Epilogue', background: 'linear-gradient(135deg,#ffb599,#ef6c33)', color: '#5a1c00', borderRadius: '0.125rem' }}>
              + Add First Movie
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(88,66,57,0.2)' }}>
                  {['Poster', 'Title', 'Year', 'Lang', 'Rating', 'Actions'].map(h => (
                    <th key={h} className="text-left pb-4 text-[10px] uppercase tracking-widest"
                      style={{ fontFamily: 'Space Grotesk', color: '#584239', paddingRight: '16px' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {movies.map((movie) => (
                  <tr key={movie.movie_id}
                    className="transition-colors"
                    style={{ borderBottom: '1px solid rgba(53,53,52,0.3)' }}
                    onMouseOver={e => e.currentTarget.style.background = 'rgba(53,53,52,0.2)'}
                    onMouseOut={e => e.currentTarget.style.background = 'transparent'}>

                    <td className="py-4 pr-4">
                      <img src={movie.image_url || PLACEHOLDER} alt={movie.title}
                        onError={(e) => { e.target.src = PLACEHOLDER; }}
                        className="object-cover" style={{ width: '40px', height: '56px', borderRadius: '0.125rem' }} />
                    </td>

                    <td className="py-4 pr-4">
                      <Link to={`/movie/${movie.movie_id}`}
                        className="font-black uppercase tracking-tight text-sm transition-colors hover:text-[#ffb599] block"
                        style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                        {movie.title}
                      </Link>
                      {movie.description && (
                        <p className="text-[11px] mt-0.5"
                          style={{ fontFamily: 'Inter', color: '#4a4a4a', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {movie.description}
                        </p>
                      )}
                    </td>

                    <td className="py-4 pr-4 text-sm" style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                      {movie.release_year}
                    </td>

                    <td className="py-4 pr-4">
                      <span className="px-2 py-0.5 text-[10px] uppercase tracking-widest"
                        style={{ fontFamily: 'Space Grotesk', background: '#1c1b1b', color: '#a78b80', borderRadius: '0.125rem' }}>
                        {movie.language || '—'}
                      </span>
                    </td>

                    <td className="py-4 pr-4">
                      <span style={{ color: '#ffb599' }}>★</span>
                      <span className="ml-1 text-sm font-black" style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                        {movie.avg_rating > 0 ? Number(movie.avg_rating).toFixed(1) : '—'}
                      </span>
                    </td>

                    <td className="py-4">
                      <div className="flex gap-3">
                        <button onClick={() => openEdit(movie)}
                          className="px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105"
                          style={{ fontFamily: 'Space Grotesk', background: 'rgba(255,181,153,0.1)', color: '#ffb599', border: '1px solid rgba(255,181,153,0.2)', borderRadius: '0.125rem' }}>
                          Edit
                        </button>
                        <button onClick={() => setDeleteConfirm(movie)}
                          className="px-4 py-1.5 text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105"
                          style={{ fontFamily: 'Space Grotesk', background: 'rgba(255,180,171,0.08)', color: '#ffb4ab', border: '1px solid rgba(255,180,171,0.15)', borderRadius: '0.125rem' }}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function FormField({ label, name, type = 'text', value, onChange, required, placeholder }) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-widest mb-2"
        style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>{label}</label>
      <input
        name={name} type={type} value={value} onChange={onChange}
        required={required} placeholder={placeholder}
        className="w-full px-4 py-3 text-sm outline-none"
        style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}
        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'} />
    </div>
  );
}
