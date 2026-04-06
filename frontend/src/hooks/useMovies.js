import { useState, useEffect } from 'react';
import { fetchMovieById, fetchAllMovies, fetchTrending, fetchRecommendations } from '../services/api';

export function useMovies() {
  const [trending, setTrending] = useState([]);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTrending(10), fetchAllMovies()])
      .then(([trendingData, allData]) => {
        setTrending(trendingData || []);
        setMovies(allData?.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return { trending, movies, loading };
}

export function useMovie(id) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchMovieById(id)
      .then(setMovie)
      .finally(() => setLoading(false));
  }, [id]);

  return { movie, loading };
}

export function useRecommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations()
      .then(setRecommendations)
      .catch(() => setRecommendations([]))
      .finally(() => setLoading(false));
  }, []);

  return { recommendations, loading };
}
