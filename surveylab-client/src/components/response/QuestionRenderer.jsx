import { Check } from 'lucide-react';

const LIKERT_SCALES = {
  agreement: {
    3: ['En desacuerdo', 'Neutral', 'De acuerdo'],
    4: ['Muy en desacuerdo', 'En desacuerdo', 'De acuerdo', 'Muy de acuerdo'],
    5: ['Muy en desacuerdo', 'En desacuerdo', 'Neutral', 'De acuerdo', 'Muy de acuerdo'],
    7: ['Muy en desacuerdo', 'En desacuerdo', 'Algo en desacuerdo', 'Neutral', 'Algo de acuerdo', 'De acuerdo', 'Muy de acuerdo'],
    10: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']
  },
  frequency: {
    5: ['Nunca', 'Raramente', 'A veces', 'Frecuentemente', 'Siempre']
  },
  importance: {
    5: ['Nada importante', 'Poco importante', 'Moderadamente importante', 'Importante', 'Muy importante']
  },
  satisfaction: {
    5: ['Muy insatisfecho', 'Insatisfecho', 'Neutral', 'Satisfecho', 'Muy satisfecho']
  },
  likelihood: {
    5: ['Muy improbable', 'Improbable', 'Neutral', 'Probable', 'Muy probable']
  }
};

export default function QuestionRenderer({ question, index, value, onChange }) {
  const handleChange = (val, numeric = null, selected = null) => {
    onChange(val, numeric, selected);
  };

  const renderInput = () => {
    switch (question.type) {
      case 'text':
        return (
          <input
            type="text"
            className="input"
            value={value?.value || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Escribe tu respuesta..."
          />
        );

      case 'textarea':
        return (
          <textarea
            className="input min-h-[120px]"
            value={value?.value || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="Escribe tu respuesta..."
          />
        );

      case 'number':
        return (
          <input
            type="number"
            className="input max-w-xs"
            value={value?.numericValue ?? ''}
            onChange={(e) => handleChange(e.target.value, parseFloat(e.target.value) || null)}
            min={question.settings?.min}
            max={question.settings?.max}
            placeholder="Ingresa un número"
          />
        );

      case 'email':
        return (
          <input
            type="email"
            className="input max-w-md"
            value={value?.value || ''}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="correo@ejemplo.com"
          />
        );

      case 'date':
        return (
          <input
            type="date"
            className="input max-w-xs"
            value={value?.value || ''}
            onChange={(e) => handleChange(e.target.value)}
          />
        );

      case 'single_choice':
        return (
          <div className="space-y-2">
            {(question.options || []).map((option, i) => {
              const optValue = option.value || option.label || option;
              const isSelected = value?.value === optValue;
              return (
                <label
                  key={i}
                  className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'border-primary-500' : 'border-slate-300'
                  }`}>
                    {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-primary-500" />}
                  </div>
                  <span className={`text-sm ${isSelected ? 'text-primary-700 font-medium' : 'text-slate-700'}`}>
                    {option.label || option}
                  </span>
                  <input
                    type="radio"
                    name={`q-${question.id}`}
                    className="sr-only"
                    checked={isSelected}
                    onChange={() => handleChange(optValue)}
                  />
                </label>
              );
            })}
          </div>
        );

      case 'multiple_choice':
        const selected = value?.selectedOptions || [];
        return (
          <div className="space-y-2">
            {(question.options || []).map((option, i) => {
              const optValue = option.value || option.label || option;
              const isSelected = selected.includes(optValue);
              return (
                <label
                  key={i}
                  className={`flex items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded border-2 mr-4 flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'border-primary-500 bg-primary-500' : 'border-slate-300'
                  }`}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className={`text-sm ${isSelected ? 'text-primary-700 font-medium' : 'text-slate-700'}`}>
                    {option.label || option}
                  </span>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={isSelected}
                    onChange={() => {
                      const newSelected = isSelected
                        ? selected.filter(s => s !== optValue)
                        : [...selected, optValue];
                      handleChange(null, null, newSelected);
                    }}
                  />
                </label>
              );
            })}
          </div>
        );

      case 'likert':
        const scalePoints = question.settings?.scalePoints || 5;
        const scaleType = question.settings?.scaleType || 'agreement';
        let labels;

        if (scaleType === 'custom') {
          labels = Array.from({ length: scalePoints }, (_, i) => {
            if (i === 0) return question.settings?.minLabel || '1';
            if (i === scalePoints - 1) return question.settings?.maxLabel || String(scalePoints);
            return String(i + 1);
          });
        } else {
          labels = LIKERT_SCALES[scaleType]?.[scalePoints] ||
            Array.from({ length: scalePoints }, (_, i) => String(i + 1));
        }

        return (
          <div className="space-y-4">
            {/* Scale Labels */}
            <div className="flex justify-between text-xs text-slate-500 px-2">
              <span>{labels[0]}</span>
              <span>{labels[labels.length - 1]}</span>
            </div>

            {/* Scale Buttons */}
            <div className="flex justify-between gap-2">
              {labels.map((label, i) => {
                const isSelected = value?.numericValue === i + 1;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleChange(String(i + 1), i + 1)}
                    className={`flex-1 py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                      isSelected
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30 scale-105'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            {/* Selected Label */}
            {value?.numericValue && (
              <div className="text-center">
                <span className="inline-flex items-center px-3 py-1 bg-primary-50 text-primary-700 text-sm font-medium rounded-full">
                  {labels[value.numericValue - 1]}
                </span>
              </div>
            )}
          </div>
        );

      case 'ranking':
        return (
          <div className="space-y-2">
            <p className="text-sm text-slate-500 mb-3">Arrastra para ordenar (1 = más importante)</p>
            {(question.options || []).map((option, i) => (
              <div
                key={i}
                className="flex items-center p-4 border border-slate-200 rounded-xl bg-white"
              >
                <span className="w-8 h-8 rounded-lg bg-primary-100 text-primary-600 flex items-center justify-center text-sm font-bold mr-4">
                  {i + 1}
                </span>
                <span className="text-slate-700">{option.label || option}</span>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <input
            type="text"
            className="input"
            value={value?.value || ''}
            onChange={(e) => handleChange(e.target.value)}
          />
        );
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-slate-900 font-medium mb-1">
          <span className="inline-flex items-center justify-center w-6 h-6 bg-slate-100 rounded-md text-xs text-slate-500 mr-2">
            {index + 1}
          </span>
          {question.text}
          {question.required && <span className="text-danger-500 ml-1">*</span>}
        </label>
        {question.description && (
          <p className="text-sm text-slate-500 ml-8">{question.description}</p>
        )}
      </div>
      <div className="ml-8">
        {renderInput()}
      </div>
    </div>
  );
}
