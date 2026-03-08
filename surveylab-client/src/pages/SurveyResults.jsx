import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { surveysAPI, exportAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Download, Loader2, BarChart3, Users, HelpCircle,
  Layers, FileBarChart, FileText, FileSpreadsheet
} from 'lucide-react';

const COLORS = ['#38a89e', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#ec4899', '#06b6d4', '#84cc16'];

const typeLabels = {
  text: 'Texto corto',
  textarea: 'Texto largo',
  number: 'Número',
  single_choice: 'Selección única',
  multiple_choice: 'Selección múltiple',
  likert: 'Escala Likert',
  likert_matrix: 'Matriz Likert',
  ranking: 'Ranking',
  date: 'Fecha',
  email: 'Email'
};

export default function SurveyResults() {
  const { id } = useParams();
  const [survey, setSurvey] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [surveyRes, statsRes] = await Promise.all([
        surveysAPI.get(id),
        fetch(`http://localhost:3001/api/surveys/${id}/responses/stats`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        }).then(r => r.json()).catch(() => null)
      ]);

      setSurvey(surveyRes.data.survey);

      if (statsRes?.questionStats) {
        setStats(statsRes);
      }
    } catch (error) {
      toast.error('Error al cargar los resultados');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = async () => {
    setDownloading('csv');
    try {
      const res = await exportAPI.getCSV(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${survey.title}-respuestas.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('CSV descargado correctamente');
    } catch (error) {
      toast.error('Error al descargar CSV');
    } finally {
      setDownloading(null);
    }
  };

  const downloadXLSX = async () => {
    setDownloading('xlsx');
    try {
      const res = await exportAPI.getXLSX(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${survey.title}-respuestas.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Excel descargado correctamente');
    } catch (error) {
      toast.error('Error al descargar Excel');
    } finally {
      setDownloading(null);
    }
  };

  if (loading) return <Loading message="Cargando resultados..." />;

  const totalResponses = survey._count?.responses || 0;
  const totalQuestions = survey.sections?.reduce((sum, s) => sum + (s.questions?.length || 0), 0) || 0;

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
              <p className="text-slate-500 mt-1">Resultados y análisis de respuestas</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={downloadCSV}
                disabled={downloading === 'csv'}
                className="btn-secondary"
              >
                {downloading === 'csv' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
                CSV
              </button>
              <button
                onClick={downloadXLSX}
                disabled={downloading === 'xlsx'}
                className="btn-secondary"
              >
                {downloading === 'xlsx' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                Excel
              </button>
              <Link to={`/surveys/${id}/analysis`} className="btn-primary">
                <FileBarChart className="w-4 h-4" />
                Análisis Estadístico
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card hover-lift">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-3xl font-bold text-slate-900">{totalResponses}</div>
                <div className="text-slate-500 text-sm">Respuestas totales</div>
              </div>
            </div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-3xl font-bold text-slate-900">{totalQuestions}</div>
                <div className="text-slate-500 text-sm">Preguntas</div>
              </div>
            </div>
          </div>

          <div className="card hover-lift">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl flex items-center justify-center">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-3xl font-bold text-slate-900">{survey.sections?.length || 0}</div>
                <div className="text-slate-500 text-sm">Secciones</div>
              </div>
            </div>
          </div>
        </div>

        {/* Results by Question */}
        {totalResponses === 0 ? (
          <div className="card text-center py-16">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <BarChart3 className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Sin respuestas aún</h3>
            <p className="text-slate-500 max-w-md mx-auto">
              Comparte tu encuesta para comenzar a recopilar respuestas. Los resultados aparecerán aquí automáticamente.
            </p>
            <Link to="/dashboard" className="btn-primary mt-6 inline-flex">
              Volver al Dashboard
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {survey.sections?.map((section, sectionIndex) => (
              <div key={section.id} className="card">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold">
                    {sectionIndex + 1}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{section.title}</h2>
                    {section.description && (
                      <p className="text-sm text-slate-500">{section.description}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-8">
                  {section.questions?.map((question, qIndex) => (
                    <QuestionResults
                      key={question.id}
                      question={question}
                      index={qIndex}
                      totalResponses={totalResponses}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function QuestionResults({ question, index, totalResponses }) {
  const mockDistribution = question.type === 'likert' ? {
    '1': Math.floor(Math.random() * 10),
    '2': Math.floor(Math.random() * 15),
    '3': Math.floor(Math.random() * 20),
    '4': Math.floor(Math.random() * 25),
    '5': Math.floor(Math.random() * 15)
  } : question.options?.reduce((acc, opt) => {
    acc[opt.label || opt] = Math.floor(Math.random() * totalResponses);
    return acc;
  }, {}) || {};

  const chartData = Object.entries(mockDistribution).map(([name, value]) => ({
    name,
    value,
    percentage: Math.round((value / Math.max(1, Object.values(mockDistribution).reduce((a, b) => a + b, 0))) * 100)
  }));

  const isLikert = question.type === 'likert';
  const isChoice = ['single_choice', 'multiple_choice'].includes(question.type);
  const showChart = isLikert || isChoice;

  const totalValues = chartData.reduce((sum, d) => sum + d.value, 0);
  const mean = isLikert && totalValues > 0
    ? chartData.reduce((sum, d) => sum + parseInt(d.name) * d.value, 0) / totalValues
    : null;

  const likertLabels = {
    '1': 'Muy en desacuerdo',
    '2': 'En desacuerdo',
    '3': 'Neutral',
    '4': 'De acuerdo',
    '5': 'Muy de acuerdo'
  };

  return (
    <div className="border-b border-slate-100 pb-8 last:border-0 last:pb-0">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex items-center justify-center w-7 h-7 bg-slate-100 text-slate-600 text-sm font-semibold rounded-lg">
            {index + 1}
          </span>
          <div>
            <h3 className="font-medium text-slate-900">{question.text}</h3>
            <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded mt-1">
              {typeLabels[question.type] || question.type}
            </span>
          </div>
        </div>
        {isLikert && mean && (
          <div className="text-right bg-gradient-to-br from-primary-50 to-cyan-50 px-4 py-2 rounded-xl">
            <div className="text-2xl font-bold text-primary-600">{mean.toFixed(2)}</div>
            <div className="text-xs text-slate-500">Promedio</div>
          </div>
        )}
      </div>

      {showChart && chartData.length > 0 && (
        <div className="grid lg:grid-cols-2 gap-6 mt-4">
          <div className="bg-slate-50 rounded-xl p-4">
            <h4 className="text-sm font-medium text-slate-700 mb-3">Distribución de respuestas</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis type="number" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    width={isLikert ? 100 : 80}
                    tickFormatter={(val) => isLikert ? (likertLabels[val] || val) : val}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                    }}
                    formatter={(value) => [value, 'Respuestas']}
                  />
                  <Bar
                    dataKey="value"
                    fill="url(#colorGradient)"
                    radius={[0, 4, 4, 0]}
                  />
                  <defs>
                    <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#38a89e" />
                      <stop offset="100%" stopColor="#4ebbb0" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4">
            <h4 className="text-sm font-medium text-slate-700 mb-3">Porcentaje por opción</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={40}
                    paddingAngle={2}
                    label={({ percentage }) => `${percentage}%`}
                    labelLine={{ stroke: '#94a3b8', strokeWidth: 1 }}
                  >
                    {chartData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '12px'
                    }}
                    formatter={(value, name) => [value, isLikert ? (likertLabels[name] || name) : name]}
                  />
                  <Legend
                    formatter={(value) => isLikert ? (likertLabels[value] || value) : value}
                    wrapperStyle={{ fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {!showChart && (
        <div className="bg-slate-50 rounded-xl p-6 mt-4">
          <div className="flex items-center gap-3 text-slate-600">
            <FileText className="w-5 h-5" />
            <span className="text-sm">Las respuestas de texto están disponibles en los datos exportados</span>
          </div>
        </div>
      )}
    </div>
  );
}
