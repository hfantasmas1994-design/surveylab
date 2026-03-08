import { Shield, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

function getAlphaInterpretation(alpha) {
  if (alpha >= 0.9) return { label: 'Excelente', color: 'text-emerald-600 bg-emerald-50', icon: CheckCircle2 };
  if (alpha >= 0.8) return { label: 'Bueno', color: 'text-blue-600 bg-blue-50', icon: CheckCircle2 };
  if (alpha >= 0.7) return { label: 'Aceptable', color: 'text-cyan-600 bg-cyan-50', icon: Info };
  if (alpha >= 0.6) return { label: 'Cuestionable', color: 'text-amber-600 bg-amber-50', icon: AlertTriangle };
  if (alpha >= 0.5) return { label: 'Pobre', color: 'text-orange-600 bg-orange-50', icon: AlertTriangle };
  return { label: 'Inaceptable', color: 'text-red-600 bg-red-50', icon: AlertTriangle };
}

export default function CronbachPanel({ alpha, itemStats = [], nItems, nResponses }) {
  if (alpha == null) return null;

  const interpretation = getAlphaInterpretation(alpha);
  const InterpIcon = interpretation.icon;

  return (
    <div className="space-y-6">
      {/* Alpha Value */}
      <div className="card bg-gradient-to-br from-primary-50 to-cyan-50 border-primary-100">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Alfa de Cronbach</h4>
            <div className="text-5xl font-black text-primary-600 mt-2">{alpha.toFixed(4)}</div>
            <div className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-lg text-sm font-semibold ${interpretation.color}`}>
              <InterpIcon className="w-4 h-4" />
              {interpretation.label}
            </div>
          </div>
          <div className="text-right space-y-2">
            <div className="text-sm text-slate-500">
              <span className="font-semibold text-slate-700">{nItems}</span> items
            </div>
            <div className="text-sm text-slate-500">
              <span className="font-semibold text-slate-700">{nResponses}</span> respuestas
            </div>
          </div>
        </div>
      </div>

      {/* Item Statistics Table */}
      {itemStats.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Estadisticas por Item</h4>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Media</th>
                  <th>Desv. Est.</th>
                  <th>Corr. Item-Total</th>
                  <th>Alfa si se elimina</th>
                </tr>
              </thead>
              <tbody>
                {itemStats.map((item, idx) => (
                  <tr key={idx}>
                    <td className="font-medium text-slate-700 max-w-xs truncate">
                      {item.label || item.questionText || `Item ${idx + 1}`}
                    </td>
                    <td>{item.mean?.toFixed(2) || '-'}</td>
                    <td>{item.stdDev?.toFixed(2) || '-'}</td>
                    <td>
                      <span className={item.correlation < 0.3 ? 'text-red-600 font-semibold' : 'text-slate-700'}>
                        {item.correlation?.toFixed(3) || '-'}
                      </span>
                      {item.correlation < 0.3 && <AlertTriangle className="w-3 h-3 text-red-500 inline ml-1" />}
                    </td>
                    <td>
                      <span className={item.alphaIfDeleted > alpha ? 'text-red-600 font-semibold' : 'text-slate-700'}>
                        {item.alphaIfDeleted?.toFixed(4) || '-'}
                      </span>
                      {item.alphaIfDeleted > alpha && <AlertTriangle className="w-3 h-3 text-red-500 inline ml-1" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
            <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
            <span>Los valores en rojo indican correlaciones bajas (&lt;0.3) o mejoras al eliminar el item.</span>
          </div>
        </div>
      )}
    </div>
  );
}
