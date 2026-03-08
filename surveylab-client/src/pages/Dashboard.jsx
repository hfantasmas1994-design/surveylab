import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { surveysAPI, exportAPI } from '../services/api';
import Modal from '../components/common/Modal';
import PublishModal from '../components/common/PublishModal';
import toast from 'react-hot-toast';
import {
  Plus, ClipboardList, CircleDot, BarChart3, PenLine, Pencil,
  FileBarChart, QrCode, MoreVertical, Rocket, Lock, Copy, Trash2,
  Users, Calendar, Layers, Eye, Send, Archive, ExternalLink, Check,
  Download, ClipboardCopy, RefreshCw, CalendarClock, Clock, Timer
} from 'lucide-react';

export default function Dashboard() {
  const [surveys, setSurveys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState(null);
  const [qrData, setQrData] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [copied, setCopied] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishTarget, setPublishTarget] = useState(null); // { id, action: 'publish' | 'reopen' }
  const [publishLoading, setPublishLoading] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    if (openMenuId !== null) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuId]);

  useEffect(() => {
    loadSurveys();
  }, []);

  const loadSurveys = async () => {
    try {
      const res = await surveysAPI.list();
      setSurveys(res.data.surveys);
    } catch (error) {
      toast.error('Error al cargar las encuestas');
    } finally {
      setLoading(false);
    }
  };

  const createSurvey = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await surveysAPI.create({ title: newTitle, description: newDescription });
      setShowNewModal(false);
      setNewTitle('');
      setNewDescription('');
      navigate(`/surveys/${res.data.survey.id}/design`);
    } catch (error) {
      toast.error('Error al crear la encuesta');
    }
  };

  const deleteSurvey = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta encuesta? Esta acción no se puede deshacer.')) return;

    try {
      await surveysAPI.delete(id);
      setSurveys(surveys.filter(s => s.id !== id));
      toast.success('Encuesta eliminada');
    } catch (error) {
      toast.error('Error al eliminar la encuesta');
    }
  };

  const duplicateSurvey = async (id) => {
    try {
      const res = await surveysAPI.duplicate(id);
      setSurveys([res.data.survey, ...surveys]);
      toast.success('Encuesta duplicada');
    } catch (error) {
      toast.error('Error al duplicar');
    }
  };

  const openPublishModal = (id, action = 'publish') => {
    setPublishTarget({ id, action });
    setShowPublishModal(true);
  };

  const handlePublishConfirm = async (body) => {
    if (!publishTarget) return;
    setPublishLoading(true);
    const { id, action } = publishTarget;

    try {
      const apiCall = action === 'reopen' ? surveysAPI.reopen : surveysAPI.publish;
      const res = await apiCall(id, body);
      const updated = res.data.survey;
      setSurveys(surveys.map(s =>
        s.id === id ? { ...s, status: 'published', startDate: updated.startDate, endDate: updated.endDate } : s
      ));
      setShowPublishModal(false);
      const isScheduled = body.startDate && new Date(body.startDate) > new Date();
      toast.success(
        isScheduled ? '¡Encuesta programada!' :
        action === 'reopen' ? '¡Encuesta reabierta!' : '¡Encuesta publicada!'
      );
      showQR({ ...surveys.find(s => s.id === id), shareToken: res.data.survey.shareToken });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error al procesar');
    } finally {
      setPublishLoading(false);
    }
  };

  const closeSurvey = async (id) => {
    try {
      await surveysAPI.close(id);
      setSurveys(surveys.map(s =>
        s.id === id ? { ...s, status: 'closed' } : s
      ));
      toast.success('Encuesta cerrada');
    } catch (error) {
      toast.error('Error al cerrar');
    }
  };

  const showQR = async (survey) => {
    setSelectedSurvey(survey);
    try {
      const res = await exportAPI.getQR(survey.id);
      setQrData(res.data);
      setShowQRModal(true);
    } catch (error) {
      toast.error('Error al generar QR');
    }
  };

  const handleCopyLink = (url) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('¡Enlace copiado!');
    setTimeout(() => setCopied(false), 2000);
  };

  const statusConfig = {
    draft: { label: 'Borrador', class: 'badge-gray', icon: <PenLine className="w-3 h-3" /> },
    published: { label: 'Publicada', class: 'badge-success', icon: <CircleDot className="w-3 h-3" /> },
    closed: { label: 'Cerrada', class: 'badge-danger', icon: <Lock className="w-3 h-3" /> },
    archived: { label: 'Archivada', class: 'badge-gray', icon: <Archive className="w-3 h-3" /> }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/4" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="card h-24 bg-slate-100" />
            ))}
          </div>
          <div className="grid gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="card h-32 bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mis Encuestas</h1>
          <p className="text-slate-600 mt-1">Gestiona y analiza tus encuestas</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="btn-primary"
        >
          <Plus className="w-5 h-5" />
          Nueva Encuesta
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Encuestas"
          value={surveys.length}
          icon={<ClipboardList className="w-6 h-6" />}
          color="primary"
        />
        <StatCard
          label="Publicadas"
          value={surveys.filter(s => s.status === 'published').length}
          icon={<Send className="w-6 h-6" />}
          color="success"
        />
        <StatCard
          label="Respuestas"
          value={surveys.reduce((sum, s) => sum + (s._count?.responses || 0), 0)}
          icon={<BarChart3 className="w-6 h-6" />}
          color="cyan"
        />
        <StatCard
          label="Borradores"
          value={surveys.filter(s => s.status === 'draft').length}
          icon={<PenLine className="w-6 h-6" />}
          color="slate"
        />
      </div>

      {/* Survey List */}
      {surveys.length === 0 ? (
        <div className="card text-center py-16">
          <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ClipboardList className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No tienes encuestas</h3>
          <p className="text-slate-600 mb-6">Crea tu primera encuesta para comenzar a recolectar datos</p>
          <button onClick={() => setShowNewModal(true)} className="btn-primary">
            <Plus className="w-5 h-5" />
            Crear Encuesta
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {surveys.map(survey => (
            <div key={survey.id} className={`card-hover group relative ${openMenuId === survey.id ? 'z-10' : ''}`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-slate-900 truncate">
                      {survey.title}
                    </h3>
                    {(() => {
                      const isScheduled = survey.status === 'published' && survey.startDate && new Date(survey.startDate) > new Date();
                      if (isScheduled) {
                        return (
                          <span className="inline-flex items-center gap-1.5 badge-warning">
                            <CalendarClock className="w-3 h-3" />
                            Programada
                          </span>
                        );
                      }
                      const cfg = statusConfig[survey.status];
                      return (
                        <span className={`inline-flex items-center gap-1.5 ${cfg?.class || 'badge-gray'}`}>
                          {cfg?.icon}
                          {cfg?.label || survey.status}
                        </span>
                      );
                    })()}
                  </div>
                  {survey.description && (
                    <p className="text-slate-600 text-sm mb-3 line-clamp-1">{survey.description}</p>
                  )}
                  <ScheduleNote survey={survey} />
                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-4 h-4" />
                      {survey._count?.sections || 0} secciones
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-4 h-4" />
                      {survey._count?.responses || 0} respuestas
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      {new Date(survey.createdAt).toLocaleDateString('es-ES')}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link
                    to={`/surveys/${survey.id}/design`}
                    className="btn-secondary text-sm"
                  >
                    <Pencil className="w-4 h-4" />
                    Editar
                  </Link>

                  {(survey.status === 'published' || survey.status === 'closed') && (
                    <>
                      <Link
                        to={`/surveys/${survey.id}/results`}
                        className="btn-secondary text-sm"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Resultados
                      </Link>
                      <Link
                        to={`/surveys/${survey.id}/analysis`}
                        className="btn-secondary text-sm"
                      >
                        <FileBarChart className="w-4 h-4" />
                        Análisis
                      </Link>
                      {survey.status === 'published' && (
                        <button
                          onClick={() => showQR(survey)}
                          className="btn-icon"
                          title="Código QR"
                        >
                          <QrCode className="w-5 h-5" />
                        </button>
                      )}
                    </>
                  )}

                  {/* More Menu */}
                  <div className="relative" ref={openMenuId === survey.id ? menuRef : null}>
                    <button
                      className="btn-icon"
                      onClick={() => setOpenMenuId(openMenuId === survey.id ? null : survey.id)}
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    {openMenuId === survey.id && (
                      <div className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-xl rounded-xl shadow-lg border border-slate-100 py-1.5 z-50 animate-scale-in origin-top-right">
                        <Link
                          to={`/surveys/${survey.id}/preview`}
                          className="dropdown-item"
                          onClick={() => setOpenMenuId(null)}
                        >
                          <Eye className="w-4 h-4 mr-2" /> Vista Previa
                        </Link>
                        {survey.status === 'draft' && (
                          <button
                            onClick={() => { openPublishModal(survey.id, 'publish'); setOpenMenuId(null); }}
                            className="dropdown-item"
                          >
                            <Rocket className="w-4 h-4 mr-2" /> Publicar
                          </button>
                        )}
                        {survey.status === 'published' && (
                          <button
                            onClick={() => { closeSurvey(survey.id); setOpenMenuId(null); }}
                            className="dropdown-item"
                          >
                            <Lock className="w-4 h-4 mr-2" /> Cerrar
                          </button>
                        )}
                        {survey.status === 'closed' && (
                          <button
                            onClick={() => { openPublishModal(survey.id, 'reopen'); setOpenMenuId(null); }}
                            className="dropdown-item"
                          >
                            <RefreshCw className="w-4 h-4 mr-2" /> Reabrir
                          </button>
                        )}
                        <button
                          onClick={() => { duplicateSurvey(survey.id); setOpenMenuId(null); }}
                          className="dropdown-item"
                        >
                          <Copy className="w-4 h-4 mr-2" /> Duplicar
                        </button>
                        <button
                          onClick={() => { deleteSurvey(survey.id); setOpenMenuId(null); }}
                          className="dropdown-item-danger"
                        >
                          <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Survey Modal */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Nueva Encuesta"
        icon={<Plus className="w-5 h-5" />}
      >
        <form onSubmit={createSurvey} className="space-y-4">
          <div className="form-group">
            <label className="label">Título de la encuesta</label>
            <input
              type="text"
              className="input"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ej: Encuesta de satisfacción laboral"
              autoFocus
              required
            />
          </div>
          <div className="form-group">
            <label className="label">Descripción <span className="text-slate-400 font-normal">(opcional)</span></label>
            <textarea
              className="input"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Breve descripción de la encuesta..."
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              Crear Encuesta
            </button>
          </div>
        </form>
      </Modal>

      {/* QR Modal */}
      <Modal
        isOpen={showQRModal}
        onClose={() => { setShowQRModal(false); setCopied(false); }}
        title="Compartir Encuesta"
        icon={<QrCode className="w-5 h-5" />}
      >
        {qrData && (
          <div className="text-center">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 inline-block mb-6 shadow-sm">
              <img
                src={qrData.qrCode}
                alt="Código QR"
                className="w-48 h-48"
              />
            </div>
            <p className="text-sm text-slate-600 mb-3">
              Comparte este enlace con los participantes:
            </p>
            <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-3">
              <input
                type="text"
                readOnly
                value={qrData.surveyUrl}
                className="flex-1 bg-transparent text-sm text-slate-700 outline-none"
              />
              <button
                onClick={() => handleCopyLink(qrData.surveyUrl)}
                className="btn-primary text-sm py-2"
              >
                {copied ? <Check className="w-4 h-4" /> : <ClipboardCopy className="w-4 h-4" />}
                {copied ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <button
              onClick={() => window.open(qrData.surveyUrl, '_blank')}
              className="btn-secondary text-sm mt-3"
            >
              <ExternalLink className="w-4 h-4" />
              Abrir en nueva pestaña
            </button>
          </div>
        )}
      </Modal>

      {/* Publish / Reopen Modal */}
      <PublishModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        isReopen={publishTarget?.action === 'reopen'}
        onConfirm={handlePublishConfirm}
        loading={publishLoading}
      />
    </div>
  );
}

function ScheduleNote({ survey }) {
  if (survey.status !== 'published') return null;

  const now = new Date();
  const startDate = survey.startDate ? new Date(survey.startDate) : null;
  const endDate = survey.endDate ? new Date(survey.endDate) : null;
  const isScheduled = startDate && startDate > now;
  const hasDeadline = endDate && endDate > now;

  const fmt = (d) => new Date(d).toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'short'
  });
  const fmtTime = (d) => new Date(d).toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit'
  });

  if (isScheduled && hasDeadline) {
    return (
      <div className="flex flex-wrap gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg px-2.5 py-1">
          <CalendarClock className="w-3.5 h-3.5" />
          Abre: {fmt(startDate)} a las {fmtTime(startDate)}
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-lg px-2.5 py-1">
          <Timer className="w-3.5 h-3.5" />
          Cierra: {fmt(endDate)} a las {fmtTime(endDate)}
        </span>
      </div>
    );
  }

  if (isScheduled) {
    return (
      <div className="mb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg px-2.5 py-1">
          <CalendarClock className="w-3.5 h-3.5" />
          Programada: abre el {fmt(startDate)} a las {fmtTime(startDate)}
        </span>
      </div>
    );
  }

  if (hasDeadline) {
    return (
      <div className="mb-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 rounded-lg px-2.5 py-1">
          <Clock className="w-3.5 h-3.5" />
          Cierra el {fmt(endDate)} a las {fmtTime(endDate)}
        </span>
      </div>
    );
  }

  return null;
}

function StatCard({ label, value, icon, color }) {
  const colors = {
    primary: 'from-primary-500 to-cyan-500',
    success: 'from-emerald-500 to-teal-500',
    cyan: 'from-cyan-500 to-purple-500',
    slate: 'from-slate-500 to-slate-600',
  };

  return (
    <div className="card hover-lift">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center text-white`}>
          {icon}
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-900">{value}</div>
          <div className="text-sm text-slate-500">{label}</div>
        </div>
      </div>
    </div>
  );
}
