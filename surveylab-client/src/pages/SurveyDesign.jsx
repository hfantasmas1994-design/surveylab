import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { designAPI, surveysAPI } from '../services/api';
import SectionEditor from '../components/builder/SectionEditor';
import QuestionCard from '../components/builder/QuestionCard';
import QuestionEditor from '../components/builder/QuestionEditor';
import Modal from '../components/common/Modal';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Save, Loader2, Plus, Eye, HelpCircle,
  Type, AlignLeft, Hash, Circle, CheckSquare, BarChart3,
  Grid3X3, Trophy, CalendarDays, Mail
} from 'lucide-react';

const QUESTION_TYPES = [
  { value: 'text', label: 'Texto corto', icon: <Type className="w-5 h-5" /> },
  { value: 'textarea', label: 'Texto largo', icon: <AlignLeft className="w-5 h-5" /> },
  { value: 'number', label: 'Número', icon: <Hash className="w-5 h-5" /> },
  { value: 'single_choice', label: 'Selección única', icon: <Circle className="w-5 h-5" /> },
  { value: 'multiple_choice', label: 'Selección múltiple', icon: <CheckSquare className="w-5 h-5" /> },
  { value: 'likert', label: 'Escala Likert', icon: <BarChart3 className="w-5 h-5" /> },
  { value: 'likert_matrix', label: 'Matriz Likert', icon: <Grid3X3 className="w-5 h-5" /> },
  { value: 'ranking', label: 'Ranking', icon: <Trophy className="w-5 h-5" /> },
  { value: 'date', label: 'Fecha', icon: <CalendarDays className="w-5 h-5" /> },
  { value: 'email', label: 'Email', icon: <Mail className="w-5 h-5" /> }
];

export default function SurveyDesign() {
  const { id } = useParams();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [currentSectionId, setCurrentSectionId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  );

  useEffect(() => {
    loadSurvey();
  }, [id]);

  const loadSurvey = async () => {
    try {
      const res = await designAPI.get(id);
      setSurvey(res.data.design);
    } catch (error) {
      toast.error('Error al cargar la encuesta');
    } finally {
      setLoading(false);
    }
  };

  const saveDesign = async () => {
    setSaving(true);
    try {
      await designAPI.update(id, { sections: survey.sections });
      toast.success('¡Cambios guardados!');
    } catch (error) {
      toast.error('Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const addSection = async () => {
    try {
      const res = await designAPI.addSection(id, { title: 'Nueva Sección' });
      setSurvey({
        ...survey,
        sections: [...survey.sections, { ...res.data.section, questions: [] }]
      });
    } catch (error) {
      toast.error('Error al agregar sección');
    }
  };

  const updateSection = (sectionId, updates) => {
    setSurvey({
      ...survey,
      sections: survey.sections.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      )
    });
  };

  const deleteSection = (sectionId) => {
    if (!confirm('¿Eliminar esta sección y todas sus preguntas?')) return;
    setSurvey({
      ...survey,
      sections: survey.sections.filter(s => s.id !== sectionId)
    });
  };

  const addQuestion = (sectionId) => {
    setCurrentSectionId(sectionId);
    setEditingQuestion({
      type: 'text',
      text: '',
      description: '',
      required: true,
      options: [],
      settings: {}
    });
    setShowQuestionModal(true);
  };

  const saveQuestion = (question) => {
    if (question.id) {
      setSurvey({
        ...survey,
        sections: survey.sections.map(s => ({
          ...s,
          questions: s.questions.map(q =>
            q.id === question.id ? question : q
          )
        }))
      });
    } else {
      const newQuestion = {
        ...question,
        id: `temp-${Date.now()}`,
        order: survey.sections.find(s => s.id === currentSectionId)?.questions.length || 0
      };
      setSurvey({
        ...survey,
        sections: survey.sections.map(s =>
          s.id === currentSectionId
            ? { ...s, questions: [...s.questions, newQuestion] }
            : s
        )
      });
    }
    setShowQuestionModal(false);
    setEditingQuestion(null);
  };

  const editQuestion = (question, sectionId) => {
    setCurrentSectionId(sectionId);
    setEditingQuestion(question);
    setShowQuestionModal(true);
  };

  const deleteQuestion = (questionId, sectionId) => {
    if (!confirm('¿Eliminar esta pregunta?')) return;
    setSurvey({
      ...survey,
      sections: survey.sections.map(s =>
        s.id === sectionId
          ? { ...s, questions: s.questions.filter(q => q.id !== questionId) }
          : s
      )
    });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    for (const section of survey.sections) {
      const oldIndex = section.questions.findIndex(q => q.id === active.id);
      const newIndex = section.questions.findIndex(q => q.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1) {
        const newQuestions = arrayMove(section.questions, oldIndex, newIndex)
          .map((q, i) => ({ ...q, order: i }));

        setSurvey({
          ...survey,
          sections: survey.sections.map(s =>
            s.id === section.id ? { ...s, questions: newQuestions } : s
          )
        });
        break;
      }
    }
  };

  if (loading) return <Loading message="Cargando diseño..." />;

  const totalQuestions = survey.sections.reduce((sum, s) => sum + s.questions.length, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sticky Header */}
      <div className="sticky top-16 z-40 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="btn-icon">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-slate-900">{survey.title}</h1>
                <div className="flex items-center gap-3 text-sm text-slate-500">
                  <span>{survey.sections.length} secciones</span>
                  <span>•</span>
                  <span>{totalQuestions} preguntas</span>
                  <span className={`badge ${
                    survey.status === 'draft' ? 'badge-gray' :
                    survey.status === 'published' ? 'badge-success' : 'badge-danger'
                  }`}>
                    {survey.status === 'draft' ? 'Borrador' :
                     survey.status === 'published' ? 'Publicada' : 'Cerrada'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to={`/surveys/${id}/preview`} className="btn-secondary text-sm">
                <Eye className="w-4 h-4" />
                Vista Previa
              </Link>
              <button onClick={saveDesign} disabled={saving} className="btn-primary">
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Guardar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Survey Settings */}
        <div className="card mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Configuración General</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Título de la encuesta</label>
              <input
                type="text"
                className="input"
                value={survey.title}
                onChange={(e) => setSurvey({ ...survey, title: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="label">Descripción</label>
              <input
                type="text"
                className="input"
                value={survey.description || ''}
                onChange={(e) => setSurvey({ ...survey, description: e.target.value })}
                placeholder="Descripción opcional"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-6 mt-4 pt-4 border-t border-slate-100">
            <label className="flex items-center gap-3 cursor-pointer">
              <div className={`relative w-11 h-6 rounded-full transition-colors ${survey.isAnonymous ? 'bg-primary-500' : 'bg-slate-200'}`}>
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${survey.isAnonymous ? 'translate-x-5' : ''}`} />
              </div>
              <input
                type="checkbox"
                className="sr-only"
                checked={survey.isAnonymous}
                onChange={(e) => setSurvey({ ...survey, isAnonymous: e.target.checked })}
              />
              <span className="text-sm text-slate-700">Respuestas anónimas</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <div className={`relative w-11 h-6 rounded-full transition-colors ${survey.requiresAuth ? 'bg-primary-500' : 'bg-slate-200'}`}>
                <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${survey.requiresAuth ? 'translate-x-5' : ''}`} />
              </div>
              <input
                type="checkbox"
                className="sr-only"
                checked={survey.requiresAuth}
                onChange={(e) => setSurvey({ ...survey, requiresAuth: e.target.checked })}
              />
              <span className="text-sm text-slate-700">Requiere autenticación</span>
            </label>
          </div>
        </div>

        {/* Sections */}
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="space-y-6">
            {survey.sections.map((section, sectionIndex) => (
              <div key={section.id} className="card">
                <SectionEditor
                  section={section}
                  onUpdate={(updates) => updateSection(section.id, updates)}
                  onDelete={() => deleteSection(section.id)}
                  sectionNumber={sectionIndex + 1}
                />

                <div className="mt-4 space-y-3">
                  <SortableContext
                    items={section.questions.map(q => q.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    {section.questions.map((question, qIndex) => (
                      <QuestionCard
                        key={question.id}
                        question={question}
                        index={qIndex}
                        onEdit={() => editQuestion(question, section.id)}
                        onDelete={() => deleteQuestion(question.id, section.id)}
                      />
                    ))}
                  </SortableContext>

                  {section.questions.length === 0 && (
                    <div className="text-center py-8 text-slate-400">
                      <HelpCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">No hay preguntas en esta sección</p>
                    </div>
                  )}

                  <button
                    onClick={() => addQuestion(section.id)}
                    className="w-full py-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 hover:border-primary-300 hover:text-primary-600 hover:bg-primary-50/50 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-5 h-5" />
                    Agregar pregunta
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DndContext>

        <button
          onClick={addSection}
          className="w-full mt-6 py-5 border-2 border-dashed border-slate-300 rounded-2xl text-slate-500 hover:border-primary-400 hover:text-primary-600 hover:bg-primary-50/50 transition-all flex items-center justify-center gap-2 text-lg"
        >
          <Plus className="w-6 h-6" />
          Agregar sección
        </button>
      </div>

      {/* Question Editor Modal */}
      <Modal
        isOpen={showQuestionModal}
        onClose={() => {
          setShowQuestionModal(false);
          setEditingQuestion(null);
        }}
        title={editingQuestion?.id ? 'Editar Pregunta' : 'Nueva Pregunta'}
        size="lg"
      >
        {editingQuestion && (
          <QuestionEditor
            question={editingQuestion}
            questionTypes={QUESTION_TYPES}
            onSave={saveQuestion}
            onCancel={() => {
              setShowQuestionModal(false);
              setEditingQuestion(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
