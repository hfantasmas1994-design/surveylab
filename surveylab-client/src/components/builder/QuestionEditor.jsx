import { useState } from 'react';
import {
  Check, X, Plus, BarChart3, ClipboardList, Hash, ListOrdered, Settings
} from 'lucide-react';

export default function QuestionEditor({ question, questionTypes, onSave, onCancel }) {
  const [data, setData] = useState({
    ...question,
    options: question.options || [],
    settings: question.settings || {}
  });

  const handleChange = (field, value) => {
    setData({ ...data, [field]: value });
  };

  const handleSettingChange = (field, value) => {
    setData({
      ...data,
      settings: { ...data.settings, [field]: value }
    });
  };

  const addOption = () => {
    setData({
      ...data,
      options: [...data.options, { value: `opt${data.options.length + 1}`, label: '' }]
    });
  };

  const updateOption = (index, field, value) => {
    const newOptions = [...data.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setData({ ...data, options: newOptions });
  };

  const removeOption = (index) => {
    setData({
      ...data,
      options: data.options.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(data);
  };

  const needsOptions = ['single_choice', 'multiple_choice', 'ranking'].includes(data.type);
  const isLikert = data.type === 'likert';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Question Type */}
      <div className="form-group">
        <label className="label">Tipo de pregunta</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {questionTypes.map(type => (
            <button
              key={type.value}
              type="button"
              onClick={() => handleChange('type', type.value)}
              className={`flex items-center gap-2 p-3 rounded-xl border-2 transition-all text-left ${
                data.type === type.value
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              <span className="text-primary-500">{type.icon}</span>
              <span className="text-sm font-medium">{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Question Text */}
      <div className="form-group">
        <label className="label">Texto de la pregunta *</label>
        <input
          type="text"
          className="input"
          value={data.text}
          onChange={(e) => handleChange('text', e.target.value)}
          placeholder="Escribe tu pregunta aquí"
          required
        />
      </div>

      {/* Description */}
      <div className="form-group">
        <label className="label">Descripción (opcional)</label>
        <input
          type="text"
          className="input"
          value={data.description || ''}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="Instrucciones adicionales o contexto"
        />
      </div>

      {/* Required Toggle */}
      <label className="flex items-center gap-3 cursor-pointer">
        <div className={`relative w-11 h-6 rounded-full transition-colors ${data.required ? 'bg-primary-500' : 'bg-slate-200'}`}>
          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${data.required ? 'translate-x-5' : ''}`} />
        </div>
        <input
          type="checkbox"
          className="sr-only"
          checked={data.required}
          onChange={(e) => handleChange('required', e.target.checked)}
        />
        <span className="text-sm text-slate-700 font-medium">Pregunta obligatoria</span>
      </label>

      {/* Likert Settings */}
      {isLikert && (
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-5 rounded-xl border border-slate-200 space-y-4">
          <h4 className="font-semibold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-500" />
            Configuración de Escala Likert
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Puntos de escala</label>
              <select
                className="input"
                value={data.settings.scalePoints || 5}
                onChange={(e) => handleSettingChange('scalePoints', parseInt(e.target.value))}
              >
                <option value={3}>3 puntos</option>
                <option value={4}>4 puntos</option>
                <option value={5}>5 puntos</option>
                <option value={7}>7 puntos</option>
                <option value={10}>10 puntos</option>
              </select>
            </div>
            <div className="form-group">
              <label className="label">Tipo de escala</label>
              <select
                className="input"
                value={data.settings.scaleType || 'agreement'}
                onChange={(e) => handleSettingChange('scaleType', e.target.value)}
              >
                <option value="agreement">Acuerdo (Muy en desacuerdo - Muy de acuerdo)</option>
                <option value="frequency">Frecuencia (Nunca - Siempre)</option>
                <option value="importance">Importancia (Nada importante - Muy importante)</option>
                <option value="satisfaction">Satisfacción (Muy insatisfecho - Muy satisfecho)</option>
                <option value="likelihood">Probabilidad (Muy improbable - Muy probable)</option>
                <option value="custom">Personalizada</option>
              </select>
            </div>
          </div>

          {data.settings.scaleType === 'custom' && (
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="form-group">
                <label className="label">Etiqueta mínima</label>
                <input
                  type="text"
                  className="input"
                  value={data.settings.minLabel || ''}
                  onChange={(e) => handleSettingChange('minLabel', e.target.value)}
                  placeholder="Ej: Muy en desacuerdo"
                />
              </div>
              <div className="form-group">
                <label className="label">Etiqueta máxima</label>
                <input
                  type="text"
                  className="input"
                  value={data.settings.maxLabel || ''}
                  onChange={(e) => handleSettingChange('maxLabel', e.target.value)}
                  placeholder="Ej: Muy de acuerdo"
                />
              </div>
            </div>
          )}

          <label className="flex items-center gap-3 cursor-pointer pt-2">
            <div className={`relative w-11 h-6 rounded-full transition-colors ${data.settings.isReversed ? 'bg-amber-500' : 'bg-slate-200'}`}>
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${data.settings.isReversed ? 'translate-x-5' : ''}`} />
            </div>
            <input
              type="checkbox"
              className="sr-only"
              checked={data.settings.isReversed || false}
              onChange={(e) => handleSettingChange('isReversed', e.target.checked)}
            />
            <div>
              <span className="text-sm text-slate-700 font-medium">Ítem invertido</span>
              <p className="text-xs text-slate-500">Para análisis de confiabilidad (recodificación automática)</p>
            </div>
          </label>
        </div>
      )}

      {/* Options for choice questions */}
      {needsOptions && (
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-5 rounded-xl border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-primary-500" />
              Opciones de respuesta
            </h4>
            <button
              type="button"
              onClick={addOption}
              className="btn-ghost text-sm !py-1.5 !px-3"
            >
              <Plus className="w-4 h-4" />
              Agregar opción
            </button>
          </div>
          <div className="space-y-2">
            {data.options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <span className="w-6 h-6 flex items-center justify-center text-xs font-medium text-slate-400 bg-white border border-slate-200 rounded-lg">
                  {index + 1}
                </span>
                <input
                  type="text"
                  className="input flex-1"
                  value={option.label}
                  onChange={(e) => updateOption(index, 'label', e.target.value)}
                  placeholder={`Opción ${index + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeOption(index)}
                  className="btn-icon hover:!text-red-600 hover:!bg-red-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            {data.options.length === 0 && (
              <div className="text-center py-6 text-slate-400">
                <ListOrdered className="w-10 h-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No hay opciones aún</p>
                <p className="text-xs">Haz clic en "Agregar opción" para empezar</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Number settings */}
      {data.type === 'number' && (
        <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-5 rounded-xl border border-slate-200 space-y-4">
          <h4 className="font-semibold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary-500" />
            Configuración numérica
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="form-group">
              <label className="label">Valor mínimo</label>
              <input
                type="number"
                className="input"
                value={data.settings.min || ''}
                onChange={(e) => handleSettingChange('min', e.target.value ? parseFloat(e.target.value) : null)}
                placeholder="Sin límite"
              />
            </div>
            <div className="form-group">
              <label className="label">Valor máximo</label>
              <input
                type="number"
                className="input"
                value={data.settings.max || ''}
                onChange={(e) => handleSettingChange('max', e.target.value ? parseFloat(e.target.value) : null)}
                placeholder="Sin límite"
              />
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancelar
        </button>
        <button type="submit" className="btn-primary">
          <Check className="w-4 h-4" />
          {question.id ? 'Actualizar pregunta' : 'Agregar pregunta'}
        </button>
      </div>
    </form>
  );
}
