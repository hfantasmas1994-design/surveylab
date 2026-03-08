import { CheckCircle2, AlertTriangle, Info, Shield } from 'lucide-react';

function getKMOInterpretation(kmo) {
  if (kmo >= 0.9) return { label: 'Excelente', color: 'text-emerald-600 bg-emerald-50' };
  if (kmo >= 0.8) return { label: 'Meritorio', color: 'text-blue-600 bg-blue-50' };
  if (kmo >= 0.7) return { label: 'Mediano', color: 'text-cyan-600 bg-cyan-50' };
  if (kmo >= 0.6) return { label: 'Mediocre', color: 'text-amber-600 bg-amber-50' };
  if (kmo >= 0.5) return { label: 'Miserable', color: 'text-orange-600 bg-orange-50' };
  return { label: 'Inaceptable', color: 'text-red-600 bg-red-50' };
}

export default function FactorialPanel({ kmoValue, bartlettChi2, bartlettDf, bartlettPValue }) {
  if (kmoValue == null) return null;

  const kmoInterp = getKMOInterpretation(kmoValue);
  const bartlettSignificant = bartlettPValue != null && bartlettPValue < 0.05;

  return (
    <div className="space-y-6">
      <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Adecuacion de la Muestra</h4>

      <div className="grid sm:grid-cols-2 gap-4">
        {/* KMO */}
        <div className="card bg-gradient-to-br from-slate-50 to-white border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">KMO</p>
              <p className="text-xs text-slate-400 mt-0.5">Kaiser-Meyer-Olkin</p>
            </div>
            <Shield className="w-5 h-5 text-primary-400" />
          </div>
          <div className="text-4xl font-black text-primary-600 mt-3">{kmoValue.toFixed(3)}</div>
          <span className={`inline-flex items-center gap-1 mt-2 px-2.5 py-1 rounded-lg text-xs font-semibold ${kmoInterp.color}`}>
            {kmoValue >= 0.6 ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            {kmoInterp.label}
          </span>
        </div>

        {/* Bartlett */}
        <div className="card bg-gradient-to-br from-slate-50 to-white border-slate-200">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Bartlett</p>
              <p className="text-xs text-slate-400 mt-0.5">Prueba de Esfericidad</p>
            </div>
            <Shield className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Chi-cuadrado:</span>
              <span className="font-bold text-slate-700">{bartlettChi2?.toFixed(2) || '-'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">gl:</span>
              <span className="font-bold text-slate-700">{bartlettDf || '-'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">p-valor:</span>
              <span className={`font-bold ${bartlettSignificant ? 'text-emerald-600' : 'text-red-600'}`}>
                {bartlettPValue != null ? (bartlettPValue < 0.001 ? '<0.001' : bartlettPValue.toFixed(4)) : '-'}
              </span>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1 mt-3 px-2.5 py-1 rounded-lg text-xs font-semibold ${
            bartlettSignificant ? 'text-emerald-600 bg-emerald-50' : 'text-red-600 bg-red-50'
          }`}>
            {bartlettSignificant ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
            {bartlettSignificant ? 'Significativo (p<0.05)' : 'No significativo'}
          </span>
        </div>
      </div>

      {/* Interpretation Note */}
      <div className="alert-info text-xs">
        <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold mb-1">Interpretacion:</p>
          <ul className="space-y-0.5 list-disc list-inside text-primary-700/80">
            <li>KMO &ge; 0.6 y Bartlett significativo (p&lt;0.05): adecuado para analisis factorial</li>
            <li>KMO &lt; 0.5: las variables no se relacionan suficientemente entre si</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
