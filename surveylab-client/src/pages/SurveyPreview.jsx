import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { designAPI, surveysAPI } from '../services/api';
import QuestionRenderer from '../components/response/QuestionRenderer';
import { LoadingSpinner } from '../components/common/Loading';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Eye, Edit3, Send, ChevronLeft, ChevronRight,
  AlertCircle, Smartphone, Monitor, Tablet, Rocket,
  ClipboardList, RefreshCw
} from 'lucide-react';
import PublishModal from '../components/common/PublishModal';

export default function SurveyPreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [design, setDesign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [answers, setAnswers] = useState({});
  const [viewMode, setViewMode] = useState('desktop');

  useEffect(() => {
    loadPreview();
  }, [id]);

  const loadPreview = async () => {
    try {
      const [surveyRes, designRes] = await Promise.all([
        surveysAPI.get(id),
        designAPI.get(id)
      ]);
      const surveyData = surveyRes.data.survey || surveyRes.data;
      setSurvey(surveyData);

      const designData = designRes.data.design || designRes.data;
      const sections = designData.sections || [];
      setDesign(sections);

      // Initialize answers
      const initialAnswers = {};
      sections.forEach(section => {
        (section.questions || []).forEach(q => {
          initialAnswers[q.id] = { questionId: q.id, value: null, numericValue: null, selectedOptions: null };
        });
      });
      setAnswers(initialAnswers);
    } catch (error) {
      toast.error('Error al cargar la vista previa');
      navigate(`/surveys/${id}/design`);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, value, numericValue = null, selectedOptions = null) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: { questionId, value, numericValue, selectedOptions }
    }));
  };

  const openPublishModal = () => {
    setShowPublishModal(true);
  };

  const handlePublishConfirm = async (body) => {
    setPublishing(true);
    const isClosed = survey?.status === 'closed';

    try {
      const apiCall = isClosed ? surveysAPI.reopen : surveysAPI.publish;
      await apiCall(id, body);
      toast.success(isClosed ? 'Encuesta reabierta exitosamente' : 'Encuesta publicada exitosamente');
      setShowPublishModal(false);
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al procesar');
    } finally {
      setPublishing(false);
    }
  };

  const sections = design || [];
  const currentSectionData = sections[currentSection];
  const totalSections = sections.length;
  const isLastSection = currentSection === totalSections - 1;
  const progress = totalSections > 0 ? ((currentSection + 1) / totalSections) * 100 : 0;
  const isDraft = survey?.status === 'draft';
  const isClosed = survey?.status === 'closed';
  const canPublish = isDraft || isClosed;

  const goNext = () => {
    if (currentSection < totalSections - 1) {
      setCurrentSection(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goPrev = () => {
    if (currentSection > 0) {
      setCurrentSection(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmitPreview = () => {
    toast.success('Vista previa completada. Los datos no se guardaron.', { duration: 3000 });
    setCurrentSection(0);
    setAnswers({});
  };

  const getViewWidth = () => {
    switch (viewMode) {
      case 'mobile': return 'max-w-[375px]';
      case 'tablet': return 'max-w-[768px]';
      default: return 'max-w-2xl';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Preview Toolbar */}
      <div className="sticky top-16 z-40 bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/surveys/${id}/design`)}
                className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver al editor
              </button>
              <div className="h-6 w-px bg-slate-200" />
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-semibold text-slate-900">Vista Previa</span>
              </div>
              <span className="badge-warning text-xs">
                <AlertCircle className="w-3 h-3" />
                Modo prueba
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Device Toggle */}
              <div className="hidden sm:flex items-center bg-slate-100 rounded-lg p-0.5">
                {[
                  { mode: 'desktop', icon: Monitor },
                  { mode: 'tablet', icon: Tablet },
                  { mode: 'mobile', icon: Smartphone },
                ].map(({ mode, icon: Icon }) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    className={`p-2 rounded-md transition-all duration-200 ${
                      viewMode === mode
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>

              <Link
                to={`/surveys/${id}/design`}
                className="btn-secondary text-sm py-2"
              >
                <Edit3 className="w-4 h-4" />
                Editar
              </Link>

              {/* Publish / Reopen button */}
              {canPublish && (
                <button
                  onClick={openPublishModal}
                  disabled={totalSections === 0}
                  className="btn-success text-sm py-2"
                  title={totalSections === 0 ? 'Agrega al menos una seccion' : (isClosed ? 'Reabrir encuesta' : 'Publicar encuesta')}
                >
                  {isClosed ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      Reabrir
                    </>
                  ) : (
                    <>
                      <Rocket className="w-4 h-4" />
                      Publicar
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Content - mirrors PublicSurvey layout */}
      <div className="py-8 px-4 flex justify-center">
        <div className={`w-full ${getViewWidth()} transition-all duration-500`}>

          {/* Survey Header Card */}
          <div className="card mb-6 animate-fade-in">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{survey?.title || 'Sin titulo'}</h1>
                {survey?.description && (
                  <p className="text-slate-600 mt-1 leading-relaxed">{survey.description}</p>
                )}
              </div>
            </div>
          </div>

          {/* Progress */}
          {totalSections > 0 && (
            <div className="mb-6 animate-fade-in">
              <div className="flex justify-between text-sm mb-2">
                <span className="font-medium text-slate-700">
                  Seccion {currentSection + 1} de {totalSections}
                </span>
                <span className="text-slate-500">{Math.round(progress)}% completado</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {/* Section Content Card */}
          {currentSectionData ? (
            <div className="card animate-slide-up">
              <div className="border-b border-slate-200 pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center text-sm font-bold">
                    {currentSection + 1}
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      {currentSectionData.title || `Seccion ${currentSection + 1}`}
                    </h2>
                    {currentSectionData.description && (
                      <p className="text-slate-500 text-sm mt-0.5">{currentSectionData.description}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                {(currentSectionData.questions || [])
                  .sort((a, b) => a.order - b.order)
                  .map((question, idx) => (
                    <div key={question.id} className="animate-fade-in-up fill-mode-both" style={{ animationDelay: `${idx * 80}ms` }}>
                      <QuestionRenderer
                        question={question}
                        index={idx}
                        value={answers[question.id]}
                        onChange={(val, numeric, selected) => handleAnswer(question.id, val, numeric, selected)}
                      />
                    </div>
                  ))}
              </div>

              {/* Navigation */}
              <div className="flex justify-between mt-10 pt-6 border-t border-slate-200">
                <button
                  onClick={goPrev}
                  disabled={currentSection === 0}
                  className={`btn-secondary ${currentSection === 0 ? 'invisible' : ''}`}
                >
                  <ChevronLeft className="w-5 h-5" />
                  Anterior
                </button>

                {isLastSection ? (
                  <button onClick={handleSubmitPreview} className="btn-primary">
                    <Send className="w-5 h-5" />
                    Enviar (Vista previa)
                  </button>
                ) : (
                  <button onClick={goNext} className="btn-primary">
                    Siguiente
                    <ChevronRight className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="card text-center py-12">
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-slate-400" />
              </div>
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No hay secciones</h3>
              <p className="text-slate-600 mb-6">Agrega secciones y preguntas en el editor para ver la vista previa</p>
              <Link to={`/surveys/${id}/design`} className="btn-primary">
                <Edit3 className="w-5 h-5" />
                Ir al editor
              </Link>
            </div>
          )}

          {/* Footer */}
          <p className="text-center text-sm text-slate-400 mt-6">
            Creado con SurveyLab
          </p>
        </div>
      </div>

      {/* Publish / Reopen Modal */}
      <PublishModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        isReopen={isClosed}
        onConfirm={handlePublishConfirm}
        loading={publishing}
      />
    </div>
  );
}
