import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { fetchAllMovies, fetchGenres, createMovie, updateMovie, deleteMovie } from '../services/api';

const PLACEHOLDER = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&q=80';

const LANGUAGES = ['English','French','Spanish','Italian','German','Korean','Japanese','Hindi','Portuguese','Arabic'];

const EMPTY_FORM = {
  title:          '',
  release_year:   '',
  duration:       '',
  language:       'English',
  director:       '',
  description:    '',
  image_url:      '',
  initial_rating: '',
  genre_ids:      [],     // array of genre UUID strings
  actors:         [],     // array of { name, role }
};

// ── Actor entry row ──────────────────────────────────────────
function ActorRow({ actor, onChange, onRemove }) {
  return (
    <div className="flex gap-2 items-center">
      <input
        placeholder="Actor name"
        value={actor.name}
        onChange={e => onChange({ ...actor, name: e.target.value })}
        className="flex-1 px-3 py-2 text-sm outline-none"
        style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}
        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'}
      />
      <input
        placeholder="Role / Character"
        value={actor.role}
        onChange={e => onChange({ ...actor, role: e.target.value })}
        className="flex-1 px-3 py-2 text-sm outline-none"
        style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}
        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'}
      />
      <button type="button" onClick={onRemove}
        className="w-8 h-8 flex items-center justify-center text-sm transition-colors flex-none"
        style={{ color: '#584239', background: 'rgba(255,180,171,0.08)', borderRadius: '0.125rem' }}
        onMouseOver={e => e.currentTarget.style.color = '#ffb4ab'}
        onMouseOut={e => e.currentTarget.style.color = '#584239'}>✕</button>
    </div>
  );
}

// ── Generic text field ───────────────────────────────────────
function FormField({ label, name, type = 'text', value, onChange, required, placeholder }) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-widest mb-2"
        style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>{label}</label>
      <input name={name} type={type} value={value} onChange={onChange}
        required={required} placeholder={placeholder}
        className="w-full px-4 py-3 text-sm outline-none"
        style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}
        onFocus={e => e.target.style.borderColor = 'rgba(255,181,153,0.4)'}
        onBlur={e => e.target.style.borderColor = 'rgba(88,66,57,0.2)'} />
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────
export default function AdminMovies() {
  const [movies, setMovies]               = useState([]);
  const [genres, setGenres]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showForm, setShowForm]           = useState(false);
  const [editingMovie, setEditingMovie]   = useState(null);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [saving, setSaving]               = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [flash, setFlash]                 = useState(null); // { type: 'success'|'error', msg }
  const [formError, setFormError]         = useState(null);

  // Load movies + genres on mount
  useEffect(() => {
    Promise.allSettled([
      fetchAllMovies(1, 50),
      fetchGenres(),
    ]).then(([moviesRes, genresRes]) => {
      if (moviesRes.status === 'fulfilled') setMovies(moviesRes.value?.data || []);
      if (genresRes.status === 'fulfilled') setGenres(genresRes.value || []);
    }).finally(() => setLoading(false));
  }, []);

  const showFlash = (msg, type = 'success') => {
    setFlash({ msg, type });
    setTimeout(() => setFlash(null), 3500);
  };

  // ── Open Create ──────────────────────────────────────────
  const openCreate = () => {
    setEditingMovie(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  };

  // ── Open Edit — prefill ALL fields including genres+actors ──
  const openEdit = (movie) => {
    setEditingMovie(movie);
    setFormError(null);

    // Extract genre IDs from the nested join structure
    const existingGenreIds = movie.movie_genre
      ?.map(mg => mg.genre?.genre_id)
      .filter(Boolean) || [];

    // Extract actors from movie_cast
    const existingActors = movie.movie_cast
      ?.map(mc => ({ name: mc.actor?.actor_name || '', role: mc.role_name || '' }))
      .filter(a => a.name) || [];

    setForm({
      title:          movie.title || '',
      release_year:   movie.release_year || '',
      duration:       movie.duration || '',
      language:       movie.language || 'English',
      director:       movie.director || '',
      description:    movie.description || '',
      image_url:      movie.image_url || '',
      initial_rating: '',
      genre_ids:      existingGenreIds,
      actors:         existingActors.length > 0 ? existingActors : [{ name: '', role: '' }],
    });
    setShowForm(true);
  };

  // ── Toggle genre pill ──────────────────────────────────
  const toggleGenre = (gid) => {
    setForm(f => ({
      ...f,
      genre_ids: f.genre_ids.includes(gid)
        ? f.genre_ids.filter(id => id !== gid)
        : [...f.genre_ids, gid],
    }));
  };

  // ── Actor management ───────────────────────────────────
  const addActor    = () => setForm(f => ({ ...f, actors: [...f.actors, { name: '', role: '' }] }));
  const updateActor = (idx, val) => setForm(f => {
    const actors = [...f.actors];
    actors[idx] = val;
    return { ...f, actors };
  });
  const removeActor = (idx) => setForm(f => ({
    ...f,
    actors: f.actors.filter((_, i) => i !== idx),
  }));

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  // ── Submit ─────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const payload = {
        ...form,
        release_year:   parseInt(form.release_year),
        duration:       form.duration ? parseInt(form.duration) : null,
        initial_rating: form.initial_rating ? parseInt(form.initial_rating) : undefined,
        // Filter out blank actor entries
        actors:         form.actors.filter(a => a.name.trim()),
      };

      if (editingMovie) {
        const updated = await updateMovie(editingMovie.movie_id, payload);
        // Refresh the movie list row
        setMovies(prev => prev.map(m => m.movie_id === updated.movie_id ? updated : m));
        showFlash('Movie updated!');
      } else {
        const created = await createMovie(payload);
        setMovies(prev => [created, ...prev]);
        showFlash('Movie created!');
      }
      setShowForm(false);
    } catch (err) {
      setFormError(err.response?.data?.error || err.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await deleteMovie(id);
      setMovies(prev => prev.filter(m => m.movie_id !== id));
      setDeleteConfirm(null);
      showFlash('Movie deleted.');
    } catch (err) {
      showFlash(err.response?.data?.error || 'Delete failed.', 'error');
    }
  };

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
            style={{ fontFamily: 'Epilogue', background: 'linear-gradient(135deg,#ffb599,#ef6c33)', color: '#5a1c00', borderRadius: '0.125rem', boxShadow: '0 0 20px rgba(239,108,51,0.3)' }}>
            + Add Movie
          </button>
        </div>

        {/* Flash */}
        {flash && (
          <div className="mb-6 px-5 py-3 text-sm font-medium"
            style={{
              fontFamily: 'Inter',
              borderRadius: '0.25rem',
              background: flash.type === 'success' ? 'rgba(255,181,153,0.12)' : 'rgba(255,180,171,0.12)',
              color:      flash.type === 'success' ? '#ffb599'                : '#ffb4ab',
            }}>
            {flash.type === 'success' ? '✓' : '✕'} {flash.msg}
          </div>
        )}

        {/* ── FORM MODAL ──────────────────────────────────────── */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-start justify-center px-4 py-8 overflow-y-auto"
            style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)' }}>
            <div className="w-full max-w-2xl my-auto"
              style={{ background: '#1c1b1b', borderRadius: '0.5rem', border: '1px solid rgba(88,66,57,0.3)' }}>

              {/* Modal Header */}
              <div className="flex items-center justify-between px-8 pt-8 pb-6"
                style={{ borderBottom: '1px solid rgba(88,66,57,0.15)' }}>
                <h2 className="text-xl font-black uppercase tracking-tight"
                  style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                  {editingMovie ? `Edit: ${editingMovie.title}` : 'Add New Movie'}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-lg transition-colors"
                  style={{ color: '#584239' }}
                  onMouseOver={e => e.target.style.color = '#e5e2e1'}
                  onMouseOut={e => e.target.style.color = '#584239'}>✕</button>
              </div>

              <form onSubmit={handleSubmit} className="px-8 pb-8 pt-6 space-y-6">

                {/* ── Row 1: Title */}
                <FormField label="Title *" name="title" value={form.title}
                  onChange={handleChange} required />

                {/* ── Row 2: Year + Duration + Language */}
                <div className="grid grid-cols-3 gap-4">
                  <FormField label="Year *" name="release_year" type="number"
                    value={form.release_year} onChange={handleChange} required />
                  <FormField label="Duration (min)" name="duration" type="number"
                    value={form.duration} onChange={handleChange} />
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest mb-2"
                      style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>Language</label>
                    <select name="language" value={form.language} onChange={handleChange}
                      className="w-full px-4 py-3 text-sm outline-none"
                      style={{ background: '#0e0e0e', color: '#e5e2e1', fontFamily: 'Inter', borderRadius: '0.125rem', border: '1px solid rgba(88,66,57,0.2)' }}>
                      {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                    </select>
                  </div>
                </div>

                {/* ── Row 3: Director + Initial Rating */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Director" name="director" value={form.director}
                    onChange={handleChange} placeholder="e.g. Christopher Nolan" />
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
                        {[1,2,3,4,5].map(n =>
                          <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>
                        )}
                      </select>
                    </div>
                  )}
                </div>

                {/* ── Genre Pills ─────────────────────────────── */}
                <div>
                  <label className="block text-[10px] uppercase tracking-widest mb-3"
                    style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                    Genres
                    <span className="ml-2 normal-case" style={{ color: '#4a4a4a' }}>
                      ({form.genre_ids.length} selected — used by recommendation engine)
                    </span>
                  </label>
                  {genres.length === 0 ? (
                    <p className="text-xs" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
                      No genres found. Run 05_seed_data.sql in Supabase SQL Editor.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {genres.map(genre => {
                        const selected = form.genre_ids.includes(genre.genre_id);
                        return (
                          <button key={genre.genre_id} type="button"
                            onClick={() => toggleGenre(genre.genre_id)}
                            className="px-4 py-1.5 text-xs font-black uppercase tracking-widest transition-all"
                            style={{
                              fontFamily: 'Space Grotesk',
                              borderRadius: '2rem',
                              border: '1px solid',
                              borderColor: selected ? '#ffb599' : 'rgba(88,66,57,0.3)',
                              background:  selected ? 'rgba(255,181,153,0.2)' : 'transparent',
                              color:       selected ? '#ffb599' : '#584239',
                              transform:   selected ? 'scale(1.05)' : 'scale(1)',
                            }}>
                            {selected ? '✓ ' : ''}{genre.genre_name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* ── Cast / Actors ────────────────────────────── */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-[10px] uppercase tracking-widest"
                      style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                      Cast
                      <span className="ml-2 normal-case" style={{ color: '#4a4a4a' }}>
                        (used by recommendation engine)
                      </span>
                    </label>
                    <button type="button" onClick={addActor}
                      className="px-3 py-1 text-[10px] font-black uppercase tracking-widest transition-all hover:scale-105"
                      style={{ fontFamily: 'Space Grotesk', background: 'rgba(255,181,153,0.1)', color: '#ffb599', border: '1px solid rgba(255,181,153,0.2)', borderRadius: '0.125rem' }}>
                      + Add Actor
                    </button>
                  </div>
                  <div className="space-y-2">
                    {form.actors.length === 0 ? (
                      <p className="text-xs" style={{ fontFamily: 'Inter', color: '#4a4a4a' }}>
                        No actors yet. Click "+ Add Actor".
                      </p>
                    ) : (
                      form.actors.map((actor, idx) => (
                        <ActorRow key={idx} actor={actor}
                          onChange={val => updateActor(idx, val)}
                          onRemove={() => removeActor(idx)} />
                      ))
                    )}
                  </div>
                </div>

                {/* ── Image URL ──────────────────────────────────── */}
                <div>
                  <FormField label="Poster Image URL" name="image_url"
                    value={form.image_url} onChange={handleChange} placeholder="https://..." />
                  {form.image_url && (
                    <div className="mt-2 flex items-center gap-3">
                      <img src={form.image_url} alt="preview"
                        className="object-cover" style={{ width: '44px', height: '60px', borderRadius: '0.125rem' }}
                        onError={e => { e.target.style.display = 'none'; }} />
                      <span className="text-[10px]" style={{ fontFamily: 'Space Grotesk', color: '#4a4a4a' }}>
                        Poster preview
                      </span>
                    </div>
                  )}
                </div>

                {/* ── Description ───────────────────────────────── */}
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

                {formError && (
                  <p className="text-xs" style={{ color: '#ffb4ab', fontFamily: 'Inter' }}>✕ {formError}</p>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={saving}
                    className="flex-1 py-3 text-sm font-black uppercase tracking-widest transition-all hover:scale-105 disabled:opacity-50"
                    style={{ fontFamily: 'Epilogue', background: 'linear-gradient(135deg,#ffb599,#ef6c33)', color: '#5a1c00', borderRadius: '0.125rem' }}>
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

        {/* ── DELETE CONFIRM ─────────────────────────────────── */}
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4"
            style={{ background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(10px)' }}>
            <div className="w-full max-w-sm p-8"
              style={{ background: '#1c1b1b', borderRadius: '0.5rem', border: '1px solid rgba(255,180,171,0.2)' }}>
              <h3 className="text-xl font-black uppercase mb-3" style={{ fontFamily: 'Epilogue', color: '#ffb4ab' }}>
                Delete Movie?
              </h3>
              <p className="text-sm mb-6" style={{ fontFamily: 'Inter', color: '#a78b80' }}>
                Permanently deletes <strong style={{ color: '#e5e2e1' }}>{deleteConfirm.title}</strong> and all reviews, ratings, and watch history.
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
            <p className="font-black uppercase text-lg mb-2" style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
              No Movies Yet
            </p>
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
                  {['Poster', 'Title', 'Year', 'Director', 'Genres', 'Rating', 'Actions'].map(h => (
                    <th key={h} className="text-left pb-4 text-[10px] uppercase tracking-widest"
                      style={{ fontFamily: 'Space Grotesk', color: '#584239', paddingRight: '12px' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {movies.map((movie) => {
                  const genres = movie.movie_genre?.map(mg => mg.genre?.genre_name).filter(Boolean) || [];
                  return (
                    <tr key={movie.movie_id}
                      className="transition-colors"
                      style={{ borderBottom: '1px solid rgba(53,53,52,0.3)' }}
                      onMouseOver={e => e.currentTarget.style.background = 'rgba(53,53,52,0.2)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}>

                      <td className="py-4 pr-3">
                        <img src={movie.image_url || PLACEHOLDER} alt={movie.title}
                          onError={e => { e.target.src = PLACEHOLDER; }}
                          className="object-cover" style={{ width: '40px', height: '56px', borderRadius: '0.125rem' }} />
                      </td>

                      <td className="py-4 pr-3">
                        <Link to={`/movie/${movie.movie_id}`}
                          className="font-black uppercase tracking-tight text-sm transition-colors hover:text-[#ffb599] block"
                          style={{ fontFamily: 'Epilogue', color: '#e5e2e1' }}>
                          {movie.title}
                        </Link>
                        {movie.description && (
                          <p className="text-[10px] mt-0.5"
                            style={{ fontFamily: 'Inter', color: '#4a4a4a', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {movie.description}
                          </p>
                        )}
                      </td>

                      <td className="py-4 pr-3 text-sm" style={{ fontFamily: 'Space Grotesk', color: '#a78b80' }}>
                        {movie.release_year}
                      </td>

                      <td className="py-4 pr-3 text-sm" style={{ fontFamily: 'Inter', color: '#a78b80', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {movie.director || '—'}
                      </td>

                      <td className="py-4 pr-3">
                        <div className="flex flex-wrap gap-1">
                          {genres.length > 0
                            ? genres.slice(0, 2).map(g => (
                              <span key={g} className="px-2 py-0.5 text-[9px] uppercase tracking-widest"
                                style={{ fontFamily: 'Space Grotesk', background: 'rgba(255,181,153,0.1)', color: '#ffb599', borderRadius: '2rem' }}>
                                {g}
                              </span>
                            ))
                            : <span style={{ color: '#4a4a4a', fontSize: '11px', fontFamily: 'Inter' }}>—</span>
                          }
                        </div>
                      </td>

                      <td className="py-4 pr-3">
                        <span style={{ color: '#ffb599' }}>★</span>
                        <span className="ml-1 text-sm font-black" style={{ fontFamily: 'Space Grotesk', color: '#e5e2e1' }}>
                          {movie.avg_rating > 0 ? Number(movie.avg_rating).toFixed(1) : '—'}
                        </span>
                      </td>

                      <td className="py-4">
                        <div className="flex gap-2">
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
