import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function SummaryTable({ stats = [] }) {
  const getTrendIcon = (mean, max) => {
    const ratio = mean / max;
    if (ratio >= 0.7) return <TrendingUp className="w-4 h-4 text-emerald-500" />;
    if (ratio <= 0.3) return <TrendingDown className="w-4 h-4 text-red-500" />;
    return <Minus className="w-4 h-4 text-slate-400" />;
  };

  if (!stats.length) {
    return (
      <div className="text-center py-8 text-slate-400">
        <p>No hay datos estadisticos disponibles</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Pregunta</th>
            <th>N</th>
            <th>Media</th>
            <th>Desv. Est.</th>
            <th>Min</th>
            <th>Max</th>
            <th>Tendencia</th>
          </tr>
        </thead>
        <tbody>
          {stats.map((stat, idx) => (
            <tr key={idx}>
              <td className="max-w-xs truncate font-medium text-slate-700">
                {stat.questionText || stat.label || `Pregunta ${idx + 1}`}
              </td>
              <td className="text-slate-500">{stat.n || stat.count || '-'}</td>
              <td className="font-semibold text-primary-600">
                {stat.mean != null ? stat.mean.toFixed(2) : '-'}
              </td>
              <td className="text-slate-500">
                {stat.stdDev != null ? stat.stdDev.toFixed(2) : '-'}
              </td>
              <td className="text-slate-500">{stat.min ?? '-'}</td>
              <td className="text-slate-500">{stat.max ?? '-'}</td>
              <td>
                {stat.mean != null && stat.max ? getTrendIcon(stat.mean, stat.max) : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
