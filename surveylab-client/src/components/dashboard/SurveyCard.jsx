import { Link } from 'react-router-dom';
import {
  Edit3, BarChart3, FlaskConical, Copy, QrCode, Send,
  Lock, Archive, Trash2, MoreVertical, Users, Calendar,
  Eye, ExternalLink
} from 'lucide-react';

const statusConfig = {
  draft: { label: 'Borrador', class: 'badge-gray', icon: Edit3 },
  published: { label: 'Activa', class: 'badge-success', icon: Send },
  closed: { label: 'Cerrada', class: 'badge-danger', icon: Lock },
  archived: { label: 'Archivada', class: 'badge-warning', icon: Archive },
};

export default function SurveyCard({
  survey,
  onPublish,
  onClose,
  onDuplicate,
  onDelete,
  onShowQR,
  responseCount = 0,
}) {
  const status = statusConfig[survey.status] || statusConfig.draft;
  const StatusIcon = status.icon;

  return (
    <div className="card-hover group relative">
      {/* Status Badge */}
      <div className="flex items-center justify-between mb-4">
        <span className={`${status.class} flex items-center gap-1.5`}>
          <StatusIcon className="w-3 h-3" />
          {status.label}
        </span>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {onShowQR && survey.status === 'published' && (
            <button onClick={() => onShowQR(survey)} className="btn-icon" title="Codigo QR">
              <QrCode className="w-4 h-4" />
            </button>
          )}
          {onDuplicate && (
            <button onClick={() => onDuplicate(survey.id)} className="btn-icon" title="Duplicar">
              <Copy className="w-4 h-4" />
            </button>
          )}
          {onDelete && survey.status === 'draft' && (
            <button onClick={() => onDelete(survey.id)} className="btn-icon text-red-400 hover:text-red-600 hover:bg-red-50" title="Eliminar">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Title & Description */}
      <Link to={`/surveys/${survey.id}/design`} className="block mb-4">
        <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-2 mb-1">
          {survey.title}
        </h3>
        {survey.description && (
          <p className="text-sm text-slate-500 line-clamp-2">{survey.description}</p>
        )}
      </Link>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-slate-400 mb-5">
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          <span>{responseCount || survey._count?.responses || 0} respuestas</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          <span>{new Date(survey.createdAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
        <Link
          to={`/surveys/${survey.id}/design`}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-primary-50 transition-all"
        >
          <Edit3 className="w-3.5 h-3.5" />
          Editar
        </Link>
        {survey.status !== 'draft' && (
          <>
            <Link
              to={`/surveys/${survey.id}/results`}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-primary-50 transition-all"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Resultados
            </Link>
            <Link
              to={`/surveys/${survey.id}/analysis`}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary-600 px-3 py-2 rounded-lg hover:bg-primary-50 transition-all"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Analisis
            </Link>
          </>
        )}
        <div className="ml-auto">
          {survey.status === 'draft' && onPublish && (
            <button
              onClick={() => onPublish(survey.id)}
              className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-700 px-3 py-2 rounded-lg hover:bg-emerald-50 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              Publicar
            </button>
          )}
          {survey.status === 'published' && onClose && (
            <button
              onClick={() => onClose(survey.id)}
              className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700 px-3 py-2 rounded-lg hover:bg-amber-50 transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              Cerrar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
