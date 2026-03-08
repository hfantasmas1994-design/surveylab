import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { surveysAPI, analysisAPI } from '../services/api';
import CronbachPanel from '../components/analysis/CronbachPanel';
import FactorialPanel from '../components/analysis/FactorialPanel';
import ScreePlot from '../components/analysis/ScreePlot';
import LoadingsTable from '../components/analysis/LoadingsTable';
import Loading from '../components/common/Loading';
import Modal from '../components/common/Modal';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Plus, Archive, ChevronRight, Loader2, FlaskConical,
  AlertTriangle, BarChart3, FileBarChart, Info
} from 'lucide-react';

export default function Analysis() {
  const { id } = useParams();
  const [survey, setSurvey] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState([]);
  const [reversedItems, setReversedItems] = useState([]);
  const [analysisName, setAnalysisName] = useState('');
  const [currentAnalysis, setCurrentAnalysis] = useState(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [surveyRes, analysesRes] = await Promise.all([
        surveysAPI.get(id),
        analysisAPI.getAnalyses(id)
      ]);
      setSurvey(surveyRes.data.survey);
      setAnalyses(analysesRes.data.analyses || []);
    } catch (error) {
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const getLikertQuestions = () => {
    const questions = [];
    survey?.sections?.forEach(section => {
      section.questions?.forEach(q => {
        if (q.type === 'likert') {
          questions.push({
            ...q,
            sectionTitle: section.title,
            isReversed: q.settings?.isReversed || false
          });
        }
      });
    });
    return questions;
  };

  const toggleQuestion = (qId) => {
    setSelectedQuestions(prev =>
      prev.includes(qId)
        ? prev.filter(id => id !== qId)
        : [...prev, qId]
    );
  };

  const toggleReversed = (qId) => {
    setReversedItems(prev =>
      prev.includes(qId)
        ? prev.filter(id => id !== qId)
        : [...prev, qId]
    );
  };

  const runAnalysis = async () => {
    if (selectedQuestions.length < 2) {
      toast.error('Selecciona al menos 2 preguntas');
      return;
    }

    setRunning(true);
    try {
      const res = await analysisAPI.runReliability(id, {
        questionIds: selectedQuestions,
        reversedItems,
        name: analysisName || `Análisis ${new Date().toLocaleDateString('es')}`,
        maxScale: 5
      });
      setCurrentAnalysis(res.data.results);
      setAnalyses([{ id: res.data.analysisId, ...res.data }, ...analyses]);
      setShowModal(false);
      toast.success('Análisis completado');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error en el análisis');
    } finally {
      setRunning(false);
    }
  };

  const viewAnalysis = async (analysisId) => {
    try {
      const res = await analysisAPI.getAnalysis(id, analysisId);
      setCurrentAnalysis({
        reliability: {
          alpha: res.data.analysis.cronbachAlpha
        },
        itemStatistics: res.data.analysis.itemStats,
        nItems: res.data.analysis.itemStats?.length || 0,
        nResponses: res.data.analysis.nResponses || 0,
        factorSuitability: {
          kmo: { kmo: res.data.analysis.kmoValue },
          bartlett: {
            chi2: res.data.analysis.bartlettChi2,
            df: res.data.analysis.bartlettDf,
            pValue: res.data.analysis.bartlettPValue,
            significant: res.data.analysis.bartlettPValue < 0.05
          }
        },
        factorAnalysis: res.data.analysis.eigenvalues ? {
          eigenvalues: res.data.analysis.eigenvalues,
          rotatedLoadings: res.data.analysis.factorLoadings
        } : null,
        questionLabels: res.data.analysis.itemStats?.map(
          (item, i) => item.questionText || item.label || `Item ${i + 1}`
        ) || []
      });
    } catch (error) {
      toast.error('Error al cargar el análisis');
    }
  };

  if (loading) return <Loading message="Cargando datos de análisis..." />;

  const likertQuestions = getLikertQuestions();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm mb-2 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver al Dashboard
              </Link>
              <h1 className="text-2xl font-bold text-slate-900">{survey.title}</h1>
              <p className="text-slate-500 mt-1">Análisis de confiabilidad y factorial</p>
            </div>
            <button
              onClick={() => {
                setSelectedQuestions([]);
                setReversedItems([]);
                setAnalysisName('');
                setShowModal(true);
              }}
              className="btn-primary"
              disabled={likertQuestions.length < 2}
            >
              <Plus className="w-4 h-4" />
              Nuevo Análisis
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {likertQuestions.length < 2 && (
          <div className="alert alert-warning mb-6">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-medium">Preguntas insuficientes</p>
              <p className="text-sm">Necesitas al menos 2 preguntas de escala Likert para realizar un análisis de confiabilidad.</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Saved Analyses */}
          <div className="lg:col-span-1">
            <div className="card">
              <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Archive className="w-5 h-5 text-slate-400" />
                Análisis Guardados
              </h2>
              {analyses.length === 0 ? (
                <div className="text-center py-8 text-slate-400">
                  <FileBarChart className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">No hay análisis guardados</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {analyses.map(analysis => (
                    <button
                      key={analysis.id}
                      onClick={() => viewAnalysis(analysis.id)}
                      className="w-full text-left p-4 border border-slate-200 rounded-xl hover:border-primary-300 hover:bg-primary-50/50 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-medium text-slate-900 group-hover:text-primary-700">
                          {analysis.name}
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-primary-500" />
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg font-bold text-primary-600">
                          {analysis.cronbachAlpha?.toFixed(3) || 'N/A'}
                        </span>
                        <span className="text-xs text-slate-500">Alfa de Cronbach</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Analysis Results */}
          <div className="lg:col-span-2">
            {currentAnalysis ? (
              <div className="space-y-6">
                {/* Cronbach's Alpha + Item Stats */}
                <div className="card">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-primary-500" />
                    Análisis de Confiabilidad
                  </h2>
                  <CronbachPanel
                    alpha={currentAnalysis.reliability.alpha}
                    itemStats={currentAnalysis.itemStatistics || []}
                    nItems={currentAnalysis.nItems || currentAnalysis.itemStatistics?.length || 0}
                    nResponses={currentAnalysis.nResponses || 0}
                  />
                </div>

                {/* Factor Suitability - KMO & Bartlett */}
                <div className="card">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-cyan-500" />
                    Idoneidad para Análisis Factorial
                  </h2>
                  <FactorialPanel
                    kmoValue={currentAnalysis.factorSuitability?.kmo?.kmo}
                    bartlettChi2={currentAnalysis.factorSuitability?.bartlett?.chi2}
                    bartlettDf={currentAnalysis.factorSuitability?.bartlett?.df}
                    bartlettPValue={currentAnalysis.factorSuitability?.bartlett?.pValue}
                  />
                </div>

                {/* Scree Plot */}
                {currentAnalysis.factorAnalysis?.eigenvalues && (
                  <div className="card">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-violet-500" />
                      Gráfico de Sedimentación
                    </h2>
                    <ScreePlot eigenvalues={currentAnalysis.factorAnalysis.eigenvalues} />
                  </div>
                )}

                {/* Factor Loadings Table */}
                {currentAnalysis.factorAnalysis?.rotatedLoadings && (
                  <div className="card">
                    <LoadingsTable
                      loadings={currentAnalysis.factorAnalysis.rotatedLoadings}
                      questionLabels={currentAnalysis.questionLabels || []}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="card text-center py-16">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileBarChart className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">Sin análisis seleccionado</h3>
                <p className="text-slate-500 max-w-md mx-auto">
                  Ejecuta un nuevo análisis o selecciona uno guardado para ver los resultados estadísticos.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* New Analysis Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Nuevo Análisis de Confiabilidad"
        icon={<FlaskConical className="w-5 h-5" />}
        size="lg"
      >
        <div className="space-y-5">
          <div className="form-group">
            <label className="label">Nombre del análisis</label>
            <input
              type="text"
              className="input"
              value={analysisName}
              onChange={(e) => setAnalysisName(e.target.value)}
              placeholder="Ej: Escala de satisfacción laboral"
            />
          </div>

          <div>
            <label className="label flex items-center justify-between">
              <span>Seleccionar preguntas Likert</span>
              <span className="badge badge-primary">{selectedQuestions.length} seleccionadas</span>
            </label>
            <div className="max-h-72 overflow-y-auto border border-slate-200 rounded-xl custom-scrollbar">
              {likertQuestions.map(q => (
                <label
                  key={q.id}
                  className={`flex items-start p-4 border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors ${
                    selectedQuestions.includes(q.id) ? 'bg-primary-50' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedQuestions.includes(q.id)}
                    onChange={() => toggleQuestion(q.id)}
                    className="mt-1 mr-3 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-slate-900">{q.text}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{q.sectionTitle}</div>
                  </div>
                  {selectedQuestions.includes(q.id) && (
                    <label className="flex items-center gap-2 ml-3 shrink-0">
                      <input
                        type="checkbox"
                        checked={reversedItems.includes(q.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleReversed(q.id);
                        }}
                        className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                      />
                      <span className="text-xs text-amber-700 font-medium">Invertido</span>
                    </label>
                  )}
                </label>
              ))}
            </div>
            <div className="mt-2 flex items-start gap-2 text-xs text-slate-500">
              <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
              <span>Marca como "Invertido" los ítems con escala inversa (ej: preguntas negativas)</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button onClick={() => setShowModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button
              onClick={runAnalysis}
              disabled={running || selectedQuestions.length < 2}
              className="btn-primary"
            >
              {running ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analizando...
                </>
              ) : (
                <>
                  <FlaskConical className="w-4 h-4" />
                  Ejecutar Análisis
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
