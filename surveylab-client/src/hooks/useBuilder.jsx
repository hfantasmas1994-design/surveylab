import { useState, useCallback } from 'react';
import { designAPI } from '../services/api';

export function useBuilder(surveyId) {
  const [design, setDesign] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadDesign = useCallback(async () => {
    if (!surveyId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await designAPI.get(surveyId);
      const sections = res.data.sections || res.data || [];
      setDesign(sections);
      return sections;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al cargar el diseño');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [surveyId]);

  const saveDesign = useCallback(async (sections) => {
    if (!surveyId) return;
    setSaving(true);
    try {
      const res = await designAPI.update(surveyId, { sections: sections || design });
      return res.data;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar');
      throw err;
    } finally {
      setSaving(false);
    }
  }, [surveyId, design]);

  const addSection = useCallback(async (data = {}) => {
    try {
      const res = await designAPI.addSection(surveyId, {
        title: data.title || 'Nueva seccion',
        description: data.description || ''
      });
      const section = res.data.section || res.data;
      setDesign(prev => [...prev, { ...section, questions: [] }]);
      return section;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al agregar seccion');
      throw err;
    }
  }, [surveyId]);

  const updateSection = useCallback(async (sectionId, data) => {
    try {
      const res = await designAPI.updateSection(surveyId, sectionId, data);
      const updated = res.data.section || res.data;
      setDesign(prev => prev.map(s =>
        s.id === sectionId ? { ...s, ...updated } : s
      ));
      return updated;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar seccion');
      throw err;
    }
  }, [surveyId]);

  const deleteSection = useCallback(async (sectionId) => {
    try {
      await designAPI.deleteSection(surveyId, sectionId);
      setDesign(prev => prev.filter(s => s.id !== sectionId));
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar seccion');
      throw err;
    }
  }, [surveyId]);

  const addQuestion = useCallback(async (sectionId, data) => {
    try {
      const res = await designAPI.addQuestion(surveyId, sectionId, data);
      const question = res.data.question || res.data;
      setDesign(prev => prev.map(s =>
        s.id === sectionId
          ? { ...s, questions: [...(s.questions || []), question] }
          : s
      ));
      return question;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al agregar pregunta');
      throw err;
    }
  }, [surveyId]);

  const updateQuestion = useCallback(async (questionId, data) => {
    try {
      const res = await designAPI.updateQuestion(surveyId, questionId, data);
      const updated = res.data.question || res.data;
      setDesign(prev => prev.map(s => ({
        ...s,
        questions: (s.questions || []).map(q =>
          q.id === questionId ? { ...q, ...updated } : q
        )
      })));
      return updated;
    } catch (err) {
      setError(err.response?.data?.error || 'Error al actualizar pregunta');
      throw err;
    }
  }, [surveyId]);

  const deleteQuestion = useCallback(async (questionId) => {
    try {
      await designAPI.deleteQuestion(surveyId, questionId);
      setDesign(prev => prev.map(s => ({
        ...s,
        questions: (s.questions || []).filter(q => q.id !== questionId)
      })));
    } catch (err) {
      setError(err.response?.data?.error || 'Error al eliminar pregunta');
      throw err;
    }
  }, [surveyId]);

  const reorderQuestions = useCallback((sectionId, oldIndex, newIndex) => {
    setDesign(prev => prev.map(s => {
      if (s.id !== sectionId) return s;
      const questions = [...(s.questions || [])];
      const [moved] = questions.splice(oldIndex, 1);
      questions.splice(newIndex, 0, moved);
      return { ...s, questions: questions.map((q, i) => ({ ...q, order: i })) };
    }));
  }, []);

  return {
    design,
    setDesign,
    loading,
    saving,
    error,
    loadDesign,
    saveDesign,
    addSection,
    updateSection,
    deleteSection,
    addQuestion,
    updateQuestion,
    deleteQuestion,
    reorderQuestions,
  };
}
