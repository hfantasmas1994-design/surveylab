import { useState, useCallback } from 'react';
import { surveysAPI } from '../services/api';

export function useSurvey() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSurveys = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await surveysAPI.list(params);
      setSurveys(res.data.surveys || res.data || []);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar encuestas');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createSurvey = useCallback(async (data) => {
    setLoading(true);
    try {
      const res = await surveysAPI.create(data);
      const newSurvey = res.data.survey || res.data;
      setSurveys(prev => [newSurvey, ...prev]);
      return newSurvey;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear encuesta');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteSurvey = useCallback(async (id) => {
    try {
      await surveysAPI.delete(id);
      setSurveys(prev => prev.filter(s => s.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar encuesta');
      throw err;
    }
  }, []);

  const publishSurvey = useCallback(async (id) => {
    try {
      const res = await surveysAPI.publish(id);
      const updated = res.data.survey || res.data;
      setSurveys(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
      return updated;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al publicar encuesta');
      throw err;
    }
  }, []);

  const closeSurvey = useCallback(async (id) => {
    try {
      const res = await surveysAPI.close(id);
      const updated = res.data.survey || res.data;
      setSurveys(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
      return updated;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cerrar encuesta');
      throw err;
    }
  }, []);

  const duplicateSurvey = useCallback(async (id) => {
    try {
      const res = await surveysAPI.duplicate(id);
      const newSurvey = res.data.survey || res.data;
      setSurveys(prev => [newSurvey, ...prev]);
      return newSurvey;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al duplicar encuesta');
      throw err;
    }
  }, []);

  return {
    surveys,
    loading,
    error,
    fetchSurveys,
    createSurvey,
    deleteSurvey,
    publishSurvey,
    closeSurvey,
    duplicateSurvey,
  };
}
