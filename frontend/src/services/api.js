import axios from 'axios';
import { supabase } from './supabaseClient';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE });

// Attach Supabase JWT to every request automatically
api.interceptors.request.use(async (config) => {
  if (!supabase) return config;
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// ── Movies (public) ──────────────────────────────────────────────────────────
export const fetchGenres = () =>
  api.get('/movies/genres').then(r => r.data);

export const fetchTrending = (limit = 10) =>
  api.get('/movies/trending', { params: { limit } }).then(r => r.data);

export const fetchAllMovies = (page = 1, limit = 20) =>
  api.get('/movies', { params: { page, limit } }).then(r => r.data);

export const fetchMovieById = (id) =>
  api.get(`/movies/${id}`).then(r => r.data);

export const fetchRecommendations = () =>
  api.get('/movies/recommendations/me').then(r => r.data);

// ── Movies CRUD (protected) ───────────────────────────────────────────────────
export const createMovie = (movieData) =>
  api.post('/movies', movieData).then(r => r.data);

export const updateMovie = (id, movieData) =>
  api.put(`/movies/${id}`, movieData).then(r => r.data);

export const deleteMovie = (id) =>
  api.delete(`/movies/${id}`).then(r => r.data);

// ── Reviews ──────────────────────────────────────────────────────────────────
export const fetchReviewsByMovie = (movieId) =>
  api.get(`/reviews/movie/${movieId}`).then(r => r.data);

export const submitReview = (movie_id, review_text) =>
  api.post('/reviews', { movie_id, review_text }).then(r => r.data);

// ── User data ─────────────────────────────────────────────────────────────────
export const fetchWatchHistory = () =>
  api.get('/user/watch-history').then(r => r.data);

export const addToWatchHistory = (movie_id, watch_duration, completion_status) =>
  api.post('/user/watch-history', { movie_id, watch_duration, completion_status }).then(r => r.data);

export const deleteFromWatchHistory = (id) =>
  api.delete(`/user/watch-history/${id}`).then(r => r.data);

export const fetchPreferences = () =>
  api.get('/user/preferences').then(r => r.data);

export const savePreferences = (prefs) =>
  api.put('/user/preferences', prefs).then(r => r.data);

export const rateMovie = (movie_id, rating_value) =>
  api.post('/user/ratings', { movie_id, rating_value }).then(r => r.data);

export default api;
