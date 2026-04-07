import { useState, useEffect } from 'react';
import { fetchMovieById, fetchAllMovies, fetchTrending, fetchRecommendations } from '../services/api';

// Fetches trending + all movies independently so one failure doesn't block the other
export function useMovies() {
  const [trending, setTrending] = useState([]);
  const [movies, setMovies]     = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      // Run both in parallel but handle each independently
      const [trendingResult, moviesResult] = await Promise.allSettled([
        fetchTrending(10),
        fetchAllMovies(1, 20),
      ]);

      if (!active) return;

      if (trendingResult.status === 'fulfilled') {
        setTrending(trendingResult.value || []);
      } else {
        console.warn('[useMovies] trending failed:', trendingResult.reason?.message);
        setTrending([]);
      }

      if (moviesResult.status === 'fulfilled') {
        setMovies(moviesResult.value?.data || []);
      } else {
        console.warn('[useMovies] movies failed:', moviesResult.reason?.message);
        setMovies([]);
      }

      setLoading(false);
    };

    load();
    return () => { active = false; };
  }, []);

  return { trending, movies, loading };
}

export function useMovie(id) {
  const [movie, setMovie]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchMovieById(id)
      .then(setMovie)
      .catch(e => {
        console.warn('[useMovie] failed:', e.message);
        setError(e.message);
      })
      .finally(() => setLoading(false));
  }, [id]);

  return { movie, loading, error };
}

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading]                 = useState(true);

  useEffect(() => {
    fetchRecommendations()
      .then(data => setRecommendations(data || []))
      .catch(() => setRecommendations([]))
      .finally(() => setLoading(false));
  }, []);

  return { recommendations, loading };
}
