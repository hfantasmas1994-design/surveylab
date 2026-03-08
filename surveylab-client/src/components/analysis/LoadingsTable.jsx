import { Info } from 'lucide-react';

export default function LoadingsTable({ loadings = [], questionLabels = [] }) {
  if (!loadings.length) return null;

  const nFactors = loadings[0]?.length || 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Cargas Factoriales</h4>
        <span className="badge-primary text-xs">Rotacion Varimax</span>
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Item</th>
              {Array.from({ length: nFactors }, (_, i) => (
                <th key={i} className="text-center">Factor {i + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loadings.map((row, idx) => (
              <tr key={idx}>
                <td className="font-medium text-slate-700 max-w-xs truncate">
                  {questionLabels[idx] || `Item ${idx + 1}`}
                </td>
                {row.map((value, fi) => {
                  const absVal = Math.abs(value);
                  const isSignificant = absVal >= 0.4;
                  const isModerate = absVal >= 0.3 && absVal < 0.4;
                  return (
                    <td key={fi} className="text-center">
                      <span className={`inline-block px-2 py-0.5 rounded ${
                        isSignificant
                          ? 'bg-primary-100 text-primary-700 font-bold'
                          : isModerate
                            ? 'bg-amber-50 text-amber-700 font-medium'
                            : 'text-slate-400'
                      }`}>
                        {value.toFixed(3)}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
        <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
        <span>
          <span className="inline-block w-3 h-3 bg-primary-100 rounded mr-1" /> Carga significativa (|carga| &ge; 0.4) &nbsp;
          <span className="inline-block w-3 h-3 bg-amber-50 rounded mr-1" /> Carga moderada (0.3 - 0.4)
        </span>
      </div>
    </div>
  );
}
