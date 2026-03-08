import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { publicAPI } from '../services/api';
import QuestionRenderer from '../components/response/QuestionRenderer';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';
import {
  ClipboardList, AlertCircle, ChevronLeft, ChevronRight, Check, Loader2, Send,
  Clock, CalendarClock, Lock
} from 'lucide-react';

export default function PublicSurvey() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [survey, setSurvey] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [errorCode, setErrorCode] = useState(null);
  const [errorStartDate, setErrorStartDate] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [answers, setAnswers] = useState({});
  const [currentSection, setCurrentSection] = useState(0);

  useEffect(() => {
    loadSurvey();
  }, [token]);

  // Countdown timer for NOT_STARTED surveys
  useEffect(() => {
    if (errorCode !== 'NOT_STARTED' || !errorStartDate) return;

    const update = () => {
      const now = new Date();
      const start = new Date(errorStartDate);
      const diff = start - now;
      if (diff <= 0) {
        setCountdown(null);
        window.location.reload();
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setCountdown({ days, hours, mins, secs });
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [errorCode, errorStartDate]);

  const loadSurvey = async () => {
    try {
      const res = await publicAPI.getSurvey(token);
      setSurvey(res.data.survey);
      const initialAnswers = {};
      res.data.survey.sections.forEach(section => {
        section.questions.forEach(q => {
          initialAnswers[q.id] = { questionId: q.id, value: null, numericValue: null, selectedOptions: null };
        });
      });
      setAnswers(initialAnswers);
    } catch (err) {
      const data = err.response?.data;
      setError(data?.error || 'Encuesta no encontrada');
      setErrorCode(data?.code || null);
      if (data?.startDate) setErrorStartDate(data.startDate);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, value, numericValue = null, selectedOptions = null) => {
    setAnswers({
      ...answers,
      [questionId]: { questionId, value, numericValue, selectedOptions }
    });
  };

  const validateSection = (sectionIndex) => {
    const section = survey.sections[sectionIndex];
    for (const question of section.questions) {
      if (question.required) {
        const answer = answers[question.id];
        if (!answer || (answer.value === null && answer.numericValue === null && !answer.selectedOptions)) {
          return false;
        }
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateSection(currentSection)) {
      toast.error('Por favor responde todas las preguntas obligatorias');
      return;
    }
    setCurrentSection(currentSection + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevious = () => {
    setCurrentSection(currentSection - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async () => {
    if (!validateSection(currentSection)) {
      toast.error('Por favor responde todas las preguntas obligatorias');
      return;
    }

    setSubmitting(true);
    try {
      await publicAPI.submitResponse(token, {
        answers: Object.values(answers).filter(a =>
          a.value !== null || a.numericValue !== null || a.selectedOptions !== null
        )
      });
      navigate('/thank-you');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al enviar las respuestas');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading message="Cargando encuesta..." />;

  if (error) {
    const isNotStarted = errorCode === 'NOT_STARTED';
    const isEnded = errorCode === 'ENDED';

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="card text-center max-w-md w-full">
          {isNotStarted ? (
            <>
              <div className="w-20 h-20 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <CalendarClock className="w-10 h-10 text-primary-500" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Encuesta programada</h2>
              <p className="text-slate-600 mb-1">Esta encuesta aun no esta disponible.</p>
              {errorStartDate && (
                <p className="text-sm text-slate-500 mb-5">
                  Se abrira el{' '}
                  <strong className="text-slate-700">
                    {new Date(errorStartDate).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </strong>{' '}
                  a las{' '}
                  <strong className="text-slate-700">
                    {new Date(errorStartDate).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </strong>
                </p>
              )}
              {countdown && (
                <div className="flex justify-center gap-3 mb-4">
                  {[
                    { val: countdown.days, label: 'Dias' },
                    { val: countdown.hours, label: 'Horas' },
                    { val: countdown.mins, label: 'Min' },
                    { val: countdown.secs, label: 'Seg' }
                  ].map(({ val, label }) => (
                    <div key={label} className="bg-slate-800 text-white rounded-xl px-3 py-2 min-w-[56px]">
                      <div className="text-2xl font-bold tabular-nums">{String(val).padStart(2, '0')}</div>
                      <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{label}</div>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-slate-400">La pagina se actualizara automaticamente cuando la encuesta se abra</p>
            </>
          ) : isEnded ? (
            <>
              <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Lock className="w-10 h-10 text-slate-400" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Encuesta cerrada</h2>
              <p className="text-slate-600">Esta encuesta ya no acepta respuestas.</p>
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-danger-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-10 h-10 text-danger-500" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">No se puede cargar la encuesta</h2>
              <p className="text-slate-600">{error}</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const section = survey.sections[currentSection];
  const totalSections = survey.sections.length;
  const isLastSection = currentSection === totalSections - 1;
  const progress = ((currentSection + 1) / totalSections) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="card mb-6 animate-fade-in">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <ClipboardList className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{survey.title}</h1>
              {survey.description && (
                <p className="text-slate-600 mt-1">{survey.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-6 animate-fade-in">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-slate-700">
              Sección {currentSection + 1} de {totalSections}
            </span>
            <span className="text-slate-500">{Math.round(progress)}% completado</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {/* Section */}
        <div className="card animate-slide-up">
          <div className="border-b border-slate-200 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 bg-primary-100 text-primary-600 rounded-lg flex items-center justify-center text-sm font-bold">
                {currentSection + 1}
              </span>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
                {section.description && (
                  <p className="text-slate-500 text-sm mt-0.5">{section.description}</p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            {section.questions.map((question, index) => (
              <QuestionRenderer
                key={question.id}
                question={question}
                index={index}
                value={answers[question.id]}
                onChange={(value, numericValue, selectedOptions) =>
                  handleAnswerChange(question.id, value, numericValue, selectedOptions)
                }
              />
            ))}
          </div>

          {/* Navigation */}
          <div className="flex justify-between mt-10 pt-6 border-t border-slate-200">
            <button
              onClick={handlePrevious}
              disabled={currentSection === 0}
              className={`btn-secondary ${currentSection === 0 ? 'invisible' : ''}`}
            >
              <ChevronLeft className="w-5 h-5" />
              Anterior
            </button>

            {isLastSection ? (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    Enviar Respuestas
                    <Send className="w-5 h-5" />
                  </>
                )}
              </button>
            ) : (
              <button onClick={handleNext} className="btn-primary">
                Siguiente
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-400 mt-6">
          Creado con SurveyLab
        </p>
      </div>
    </div>
  );
}
