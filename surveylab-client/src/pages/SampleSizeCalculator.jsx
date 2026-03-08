import { useState } from 'react';
import { Link } from 'react-router-dom';
import { analysisAPI } from '../services/api';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Calculator, Loader2, BarChart3, TrendingUp,
  Scale, FlaskConical, Link2, Puzzle, Info
} from 'lucide-react';

const calculationTypes = [
  { value: 'proportion', label: 'Estimación de proporción', icon: <BarChart3 className="w-6 h-6" />, description: 'Para encuestas de opinión y preferencias' },
  { value: 'mean', label: 'Estimación de media', icon: <TrendingUp className="w-6 h-6" />, description: 'Para medir variables continuas' },
  { value: 'twoProportions', label: 'Comparar dos proporciones', icon: <Scale className="w-6 h-6" />, description: 'Diferencia entre dos grupos (chi-cuadrado)' },
  { value: 'twoMeans', label: 'Comparar dos medias', icon: <FlaskConical className="w-6 h-6" />, description: 'Prueba t de Student entre grupos' },
  { value: 'correlation', label: 'Correlación', icon: <Link2 className="w-6 h-6" />, description: 'Detectar relación entre variables' },
  { value: 'factorAnalysis', label: 'Análisis factorial', icon: <Puzzle className="w-6 h-6" />, description: 'Reglas empíricas para AF exploratorio' }
];

export default function SampleSizeCalculator() {
  const [calcType, setCalcType] = useState('proportion');
  const [params, setParams] = useState({
    populationSize: '',
    confidenceLevel: 0.95,
    marginOfError: 0.05,
    expectedProportion: 0.5,
    standardDeviation: '',
    proportion1: '',
    proportion2: '',
    meanDifference: '',
    expectedCorrelation: '',
    power: 0.8,
    alpha: 0.05,
    numberOfVariables: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setParams({ ...params, [field]: value });
  };

  const calculate = async () => {
    setLoading(true);
    try {
      const data = { type: calcType };

      switch (calcType) {
        case 'proportion':
          data.populationSize = params.populationSize ? parseInt(params.populationSize) : null;
          data.confidenceLevel = params.confidenceLevel;
          data.marginOfError = params.marginOfError;
          data.expectedProportion = params.expectedProportion;
          break;
        case 'mean':
          data.populationSize = params.populationSize ? parseInt(params.populationSize) : null;
          data.confidenceLevel = params.confidenceLevel;
          data.marginOfError = parseFloat(params.marginOfError);
          data.standardDeviation = parseFloat(params.standardDeviation);
          break;
        case 'twoProportions':
          data.proportion1 = parseFloat(params.proportion1);
          data.proportion2 = parseFloat(params.proportion2);
          data.power = params.power;
          data.alpha = params.alpha;
          break;
        case 'twoMeans':
          data.meanDifference = parseFloat(params.meanDifference);
          data.standardDeviation = parseFloat(params.standardDeviation);
          data.power = params.power;
          data.alpha = params.alpha;
          break;
        case 'correlation':
          data.expectedCorrelation = parseFloat(params.expectedCorrelation);
          data.power = params.power;
          data.alpha = params.alpha;
          break;
        case 'factorAnalysis':
          data.numberOfVariables = parseInt(params.numberOfVariables);
          break;
      }

      const res = await analysisAPI.calculateSampleSize(data);
      setResult(res.data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Error en el cálculo');
    } finally {
      setLoading(false);
    }
  };

  const currentCalcType = calculationTypes.find(t => t.value === calcType);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 text-sm mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Calculadora de Tamaño de Muestra</h1>
          <p className="text-slate-500 mt-1">Determina el número de participantes necesarios para tu estudio</p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Calculation Type Selection */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Tipo de cálculo</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {calculationTypes.map(type => (
              <button
                key={type.value}
                onClick={() => {
                  setCalcType(type.value);
                  setResult(null);
                }}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  calcType === type.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={calcType === type.value ? 'text-primary-600' : 'text-slate-400'}>
                    {type.icon}
                  </span>
                  <div>
                    <div className={`font-medium ${calcType === type.value ? 'text-primary-700' : 'text-slate-900'}`}>
                      {type.label}
                    </div>
                    <div className="text-xs text-slate-500">{type.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Parameters */}
          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <span className="text-primary-500">{currentCalcType?.icon}</span>
              Parámetros
            </h2>

            <div className="space-y-4">
              {/* Common fields for proportion/mean estimation */}
              {['proportion', 'mean'].includes(calcType) && (
                <>
                  <div className="form-group">
                    <label className="label">Tamaño de población (opcional)</label>
                    <input
                      type="number"
                      className="input"
                      value={params.populationSize}
                      onChange={(e) => handleChange('populationSize', e.target.value)}
                      placeholder="Dejar vacío si es desconocida o muy grande"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Si conoces el tamaño total de tu población, ingrésalo para una estimación más precisa
                    </p>
                  </div>

                  <div className="form-group">
                    <label className="label">Nivel de confianza</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[0.90, 0.95, 0.99].map(level => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => handleChange('confidenceLevel', level)}
                          className={`py-2.5 px-4 rounded-lg border-2 font-medium transition-all ${
                            params.confidenceLevel === level
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {(level * 100).toFixed(0)}%
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="label">Margen de error</label>
                    <div className="relative">
                      <input
                        type="range"
                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                        value={params.marginOfError}
                        onChange={(e) => handleChange('marginOfError', parseFloat(e.target.value))}
                        step="0.01"
                        min="0.01"
                        max="0.15"
                      />
                      <div className="flex justify-between text-xs text-slate-500 mt-1">
                        <span>1%</span>
                        <span className="text-lg font-bold text-primary-600">
                          {(params.marginOfError * 100).toFixed(0)}%
                        </span>
                        <span>15%</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {calcType === 'proportion' && (
                <div className="form-group">
                  <label className="label">Proporción esperada</label>
                  <div className="relative">
                    <input
                      type="range"
                      className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
                      value={params.expectedProportion}
                      onChange={(e) => handleChange('expectedProportion', parseFloat(e.target.value))}
                      step="0.05"
                      min="0.05"
                      max="0.95"
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>5%</span>
                      <span className="text-lg font-bold text-primary-600">
                        {(params.expectedProportion * 100).toFixed(0)}%
                      </span>
                      <span>95%</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Usa 50% si no tienes una estimación previa (más conservador)
                  </p>
                </div>
              )}

              {calcType === 'mean' && (
                <div className="form-group">
                  <label className="label">Desviación estándar esperada</label>
                  <input
                    type="number"
                    className="input"
                    value={params.standardDeviation}
                    onChange={(e) => handleChange('standardDeviation', e.target.value)}
                    step="0.1"
                    min="0"
                    placeholder="Basada en estudios previos o piloto"
                  />
                </div>
              )}

              {/* Two proportions */}
              {calcType === 'twoProportions' && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="form-group">
                      <label className="label">Proporción grupo 1</label>
                      <input
                        type="number"
                        className="input"
                        value={params.proportion1}
                        onChange={(e) => handleChange('proportion1', e.target.value)}
                        step="0.05"
                        min="0"
                        max="1"
                        placeholder="Ej: 0.30"
                      />
                    </div>
                    <div className="form-group">
                      <label className="label">Proporción grupo 2</label>
                      <input
                        type="number"
                        className="input"
                        value={params.proportion2}
                        onChange={(e) => handleChange('proportion2', e.target.value)}
                        step="0.05"
                        min="0"
                        max="1"
                        placeholder="Ej: 0.50"
                      />
                    </div>
                  </div>
                  <PowerAlphaFields params={params} handleChange={handleChange} />
                </>
              )}

              {/* Two means */}
              {calcType === 'twoMeans' && (
                <>
                  <div className="form-group">
                    <label className="label">Diferencia de medias esperada</label>
                    <input
                      type="number"
                      className="input"
                      value={params.meanDifference}
                      onChange={(e) => handleChange('meanDifference', e.target.value)}
                      step="0.1"
                      placeholder="Diferencia mínima a detectar"
                    />
                  </div>
                  <div className="form-group">
                    <label className="label">Desviación estándar</label>
                    <input
                      type="number"
                      className="input"
                      value={params.standardDeviation}
                      onChange={(e) => handleChange('standardDeviation', e.target.value)}
                      step="0.1"
                      min="0"
                      placeholder="DE común de ambos grupos"
                    />
                  </div>
                  <PowerAlphaFields params={params} handleChange={handleChange} />
                </>
              )}

              {/* Correlation */}
              {calcType === 'correlation' && (
                <>
                  <div className="form-group">
                    <label className="label">Correlación esperada (r)</label>
                    <input
                      type="number"
                      className="input"
                      value={params.expectedCorrelation}
                      onChange={(e) => handleChange('expectedCorrelation', e.target.value)}
                      step="0.05"
                      min="-1"
                      max="1"
                      placeholder="Ej: 0.30"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Pequeña: 0.10 | Mediana: 0.30 | Grande: 0.50
                    </p>
                  </div>
                  <PowerAlphaFields params={params} handleChange={handleChange} />
                </>
              )}

              {/* Factor Analysis */}
              {calcType === 'factorAnalysis' && (
                <div className="form-group">
                  <label className="label">Número de variables/ítems</label>
                  <input
                    type="number"
                    className="input"
                    value={params.numberOfVariables}
                    onChange={(e) => handleChange('numberOfVariables', e.target.value)}
                    min="2"
                    placeholder="Cantidad de preguntas en la escala"
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    Se calcularán diferentes recomendaciones según reglas empíricas
                  </p>
                </div>
              )}

              <button
                onClick={calculate}
                disabled={loading}
                className="btn-primary w-full mt-6"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Calculando...
                  </>
                ) : (
                  <>
                    <Calculator className="w-4 h-4" />
                    Calcular
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Result */}
          <div className="card">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Resultado</h2>

            {result ? (
              <div className="space-y-6">
                {result.sampleSize && (
                  <div className="text-center py-8 bg-gradient-to-br from-primary-50 to-cyan-50 rounded-xl">
                    <div className="text-6xl font-bold bg-gradient-to-r from-primary-600 to-cyan-500 bg-clip-text text-transparent">
                      {result.sampleSize}
                    </div>
                    <div className="text-slate-600 mt-2 font-medium">Tamaño de muestra requerido</div>
                  </div>
                )}

                {result.sampleSizePerGroup && (
                  <div className="text-center py-8 bg-gradient-to-br from-primary-50 to-cyan-50 rounded-xl">
                    <div className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-cyan-500 bg-clip-text text-transparent">
                      {result.sampleSizePerGroup}
                    </div>
                    <div className="text-slate-600 mt-2">Por grupo</div>
                    <div className="text-3xl font-bold text-slate-700 mt-3">
                      {result.totalSampleSize} <span className="text-lg font-normal">total</span>
                    </div>
                  </div>
                )}

                {result.recommendations && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900">Recomendaciones para Análisis Factorial</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(result.recommendations).map(([key, value]) => (
                        <div key={key} className="p-4 bg-slate-50 rounded-xl">
                          <div className="text-2xl font-bold text-slate-900">{value}</div>
                          <div className="text-sm text-slate-600 capitalize">
                            {key === 'minimum' ? 'Mínimo absoluto' :
                             key === 'comfortable' ? 'Recomendado' :
                             key === 'ideal' ? 'Ideal' :
                             key.replace(/([A-Z])/g, ' $1').trim()}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500">
                      Basado en reglas de: mínimo 100, ratio 5:1 a 10:1 sujetos por variable, y criterio de Comrey & Lee
                    </p>
                  </div>
                )}

                {result.parameters && (
                  <div className="pt-4 border-t border-slate-200">
                    <h3 className="font-medium text-slate-900 mb-3">Parámetros utilizados</h3>
                    <dl className="text-sm space-y-2">
                      {Object.entries(result.parameters).map(([key, value]) => (
                        value !== null && (
                          <div key={key} className="flex justify-between py-1.5 border-b border-slate-100 last:border-0">
                            <dt className="text-slate-500">
                              {key === 'confidenceLevel' ? 'Nivel de confianza' :
                               key === 'marginOfError' ? 'Margen de error' :
                               key === 'expectedProportion' ? 'Proporción esperada' :
                               key === 'populationSize' ? 'Tamaño de población' :
                               key === 'standardDeviation' ? 'Desviación estándar' :
                               key === 'power' ? 'Potencia' :
                               key === 'alpha' ? 'Alfa (α)' :
                               key === 'numberOfVariables' ? 'Número de variables' :
                               key.replace(/([A-Z])/g, ' $1').trim()}
                            </dt>
                            <dd className="text-slate-900 font-medium">
                              {typeof value === 'number' && value < 1 && key !== 'alpha'
                                ? `${(value * 100).toFixed(0)}%`
                                : value}
                            </dd>
                          </div>
                        )
                      ))}
                    </dl>
                  </div>
                )}

                <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
                  <div className="flex gap-3">
                    <Info className="w-5 h-5 flex-shrink-0" />
                    <p>
                      Considera agregar un <strong>10-20% adicional</strong> para compensar posibles respuestas incompletas o abandono.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-400">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calculator className="w-10 h-10" />
                </div>
                <p className="text-slate-500">Ingresa los parámetros y haz clic en Calcular</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PowerAlphaFields({ params, handleChange }) {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="form-group">
        <label className="label">Potencia estadística</label>
        <div className="grid grid-cols-3 gap-1">
          {[0.8, 0.9, 0.95].map(power => (
            <button
              key={power}
              type="button"
              onClick={() => handleChange('power', power)}
              className={`py-2 px-2 rounded-lg border-2 text-sm font-medium transition-all ${
                params.power === power
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {(power * 100).toFixed(0)}%
            </button>
          ))}
        </div>
      </div>
      <div className="form-group">
        <label className="label">Nivel alfa (α)</label>
        <div className="grid grid-cols-2 gap-1">
          {[0.05, 0.01].map(alpha => (
            <button
              key={alpha}
              type="button"
              onClick={() => handleChange('alpha', alpha)}
              className={`py-2 px-3 rounded-lg border-2 text-sm font-medium transition-all ${
                params.alpha === alpha
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              {alpha}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
