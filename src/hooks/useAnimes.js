import { useState, useEffect } from 'react';
import { animesAPI } from '../services/api';

export const useAnimes = (params = {}) => {
  const [animes, setAnimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadAnimes();
  }, [JSON.stringify(params)]);

  const loadAnimes = async () => {
    try {
      setLoading(true);
      const response = await animesAPI.getAll(params);
      setAnimes(response.data.data || []);
      setError(null);
    } catch (err) {
      console.error('Error loading animes:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const refresh = () => {
    loadAnimes();
  };

  return { animes, loading, error, refresh };
};

export const useAnime = (id) => {
  const [anime, setAnime] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      loadAnime();
    }
  }, [id]);

  const loadAnime = async () => {
    try {
      setLoading(true);
      const response = await animesAPI.getById(id);
      setAnime(response.data.data);
      setError(null);
    } catch (err) {
      console.error('Error loading anime:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { anime, loading, error };
};
