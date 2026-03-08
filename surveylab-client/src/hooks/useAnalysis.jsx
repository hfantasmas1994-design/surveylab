import { useState, useCallback } from 'react';
import { analysisAPI } from '../services/api';

export function useAnalysis(surveyId) {
  const [analyses, setAnalyses] = useState([]);
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getAnalyses = useCallback(async () => {
    if (!surveyId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await analysisAPI.getAnalyses(surveyId);
      const list = res.data.analyses || res.data || [];
      setAnalyses(list);
      return list;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar analisis');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  const getAnalysis = useCallback(async (analysisId) => {
    setLoading(true);
    try {
      const res = await analysisAPI.getAnalysis(surveyId, analysisId);
      const analysis = res.data.analysis || res.data;
      setCurrentAnalysis(analysis);
      return analysis;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar analisis');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  const runReliability = useCallback(async (questionIds, name) => {
    setLoading(true);
    setError(null);
    try {
      const res = await analysisAPI.runReliability(surveyId, { questionIds, name });
      const analysis = res.data.analysis || res.data;
      setCurrentAnalysis(analysis);
      setAnalyses(prev => [analysis, ...prev]);
      return analysis;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al ejecutar analisis');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  const deleteAnalysis = useCallback(async (analysisId) => {
    try {
      await analysisAPI.deleteAnalysis(surveyId, analysisId);
      setAnalyses(prev => prev.filter(a => a.id !== analysisId));
      if (currentAnalysis?.id === analysisId) setCurrentAnalysis(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar analisis');
      throw err;
    }
  }, [surveyId, currentAnalysis]);

  const getCorrelationMatrix = useCallback(async (questionIds) => {
    setLoading(true);
    try {
      const res = await analysisAPI.getCorrelationMatrix(surveyId, { questionIds });
      return res.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al calcular matriz');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  const calculateSampleSize = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await analysisAPI.calculateSampleSize(params);
      return res.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al calcular tamaño de muestra');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    analyses,
    currentAnalysis,
    setCurrentAnalysis,
    loading,
    error,
    getAnalyses,
    getAnalysis,
    runReliability,
    deleteAnalysis,
    getCorrelationMatrix,
    calculateSampleSize,
  };
}
