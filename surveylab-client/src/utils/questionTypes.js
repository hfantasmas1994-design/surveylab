/**
 * Question Types Configuration
 * Centralized definition of all supported question types for SurveyLab
 */

export const QUESTION_TYPES = [
  {
    type: 'likert',
    icon: 'BarChart2',
    label: 'Escala Likert',
    description: 'Escala de acuerdo/frecuencia con puntos configurables',
    category: 'scale',
    color: 'text-blue-600 bg-blue-50',
  },
  {
    type: 'likert_matrix',
    icon: 'LayoutGrid',
    label: 'Matriz Likert',
    description: 'Multiples items evaluados con la misma escala',
    category: 'scale',
    color: 'text-orange-600 bg-orange-50',
  },
  {
    type: 'single_choice',
    icon: 'CircleDot',
    label: 'Seleccion unica',
    description: 'El respondiente selecciona una sola opcion',
    category: 'choice',
    color: 'text-violet-600 bg-violet-50',
  },
  {
    type: 'multiple_choice',
    icon: 'CheckSquare',
    label: 'Seleccion multiple',
    description: 'El respondiente puede seleccionar varias opciones',
    category: 'choice',
    color: 'text-emerald-600 bg-emerald-50',
  },
  {
    type: 'text',
    icon: 'Type',
    label: 'Texto corto',
    description: 'Respuesta de texto breve (una linea)',
    category: 'text',
    color: 'text-cyan-600 bg-cyan-50',
  },
  {
    type: 'textarea',
    icon: 'AlignLeft',
    label: 'Texto largo',
    description: 'Respuesta de texto extendida (parrafo)',
    category: 'text',
    color: 'text-teal-600 bg-teal-50',
  },
  {
    type: 'number',
    icon: 'Hash',
    label: 'Numerico',
    description: 'Valor numerico con rango opcional',
    category: 'basic',
    color: 'text-pink-600 bg-pink-50',
  },
  {
    type: 'ranking',
    icon: 'ListOrdered',
    label: 'Ranking',
    description: 'Ordenar opciones por preferencia',
    category: 'advanced',
    color: 'text-cyan-600 bg-cyan-50',
  },
  {
    type: 'date',
    icon: 'Calendar',
    label: 'Fecha',
    description: 'Selector de fecha',
    category: 'basic',
    color: 'text-amber-600 bg-amber-50',
  },
  {
    type: 'email',
    icon: 'Mail',
    label: 'Email',
    description: 'Direccion de correo electronico con validacion',
    category: 'basic',
    color: 'text-red-600 bg-red-50',
  },
];

export const QUESTION_TYPE_MAP = Object.fromEntries(
  QUESTION_TYPES.map(qt => [qt.type, qt])
);

export const QUESTION_CATEGORIES = [
  { id: 'scale', label: 'Escalas', description: 'Preguntas con escala de valoracion' },
  { id: 'choice', label: 'Seleccion', description: 'Preguntas de opcion multiple o unica' },
  { id: 'text', label: 'Texto', description: 'Preguntas abiertas de texto' },
  { id: 'basic', label: 'Basicas', description: 'Preguntas de datos simples' },
  { id: 'advanced', label: 'Avanzadas', description: 'Tipos de pregunta avanzados' },
];

export const LIKERT_SCALE_TYPES = {
  agreement: {
    key: 'agreement',
    label: 'Acuerdo',
    labels: {
      3: ['En desacuerdo', 'Neutral', 'De acuerdo'],
      4: ['Totalmente en desacuerdo', 'En desacuerdo', 'De acuerdo', 'Totalmente de acuerdo'],
      5: ['Totalmente en desacuerdo', 'En desacuerdo', 'Neutral', 'De acuerdo', 'Totalmente de acuerdo'],
      7: ['Totalmente en desacuerdo', 'Muy en desacuerdo', 'En desacuerdo', 'Neutral', 'De acuerdo', 'Muy de acuerdo', 'Totalmente de acuerdo'],
      10: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    },
  },
  frequency: {
    key: 'frequency',
    label: 'Frecuencia',
    labels: {
      3: ['Nunca', 'A veces', 'Siempre'],
      4: ['Nunca', 'Raramente', 'Frecuentemente', 'Siempre'],
      5: ['Nunca', 'Raramente', 'A veces', 'Frecuentemente', 'Siempre'],
      7: ['Nunca', 'Muy raramente', 'Raramente', 'A veces', 'Frecuentemente', 'Muy frecuentemente', 'Siempre'],
      10: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    },
  },
  importance: {
    key: 'importance',
    label: 'Importancia',
    labels: {
      3: ['No importante', 'Neutral', 'Importante'],
      4: ['Nada importante', 'Poco importante', 'Importante', 'Muy importante'],
      5: ['Nada importante', 'Poco importante', 'Neutral', 'Importante', 'Muy importante'],
      7: ['Nada importante', 'Muy poco importante', 'Poco importante', 'Neutral', 'Algo importante', 'Importante', 'Muy importante'],
      10: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    },
  },
  satisfaction: {
    key: 'satisfaction',
    label: 'Satisfaccion',
    labels: {
      3: ['Insatisfecho', 'Neutral', 'Satisfecho'],
      4: ['Muy insatisfecho', 'Insatisfecho', 'Satisfecho', 'Muy satisfecho'],
      5: ['Muy insatisfecho', 'Insatisfecho', 'Neutral', 'Satisfecho', 'Muy satisfecho'],
      7: ['Totalmente insatisfecho', 'Muy insatisfecho', 'Insatisfecho', 'Neutral', 'Satisfecho', 'Muy satisfecho', 'Totalmente satisfecho'],
      10: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    },
  },
  likelihood: {
    key: 'likelihood',
    label: 'Probabilidad',
    labels: {
      3: ['Improbable', 'Posible', 'Probable'],
      4: ['Muy improbable', 'Improbable', 'Probable', 'Muy probable'],
      5: ['Muy improbable', 'Improbable', 'Neutral', 'Probable', 'Muy probable'],
      7: ['Totalmente improbable', 'Muy improbable', 'Improbable', 'Neutral', 'Probable', 'Muy probable', 'Totalmente probable'],
      10: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
    },
  },
  custom: {
    key: 'custom',
    label: 'Personalizada',
    labels: {},
  },
};

export const LIKERT_POINTS = [3, 4, 5, 7, 10];

export const DEFAULT_LIKERT_CONFIG = {
  points: 5,
  scaleType: 'agreement',
  isReversed: false,
};

export function getQuestionTypeInfo(type) {
  return QUESTION_TYPE_MAP[type] || { type, icon: 'HelpCircle', label: type, description: '', category: 'basic', color: 'text-slate-600 bg-slate-50' };
}

export function getLikertLabels(scaleType, points) {
  const scale = LIKERT_SCALE_TYPES[scaleType];
  if (!scale || !scale.labels[points]) {
    return Array.from({ length: points }, (_, i) => String(i + 1));
  }
  return scale.labels[points];
}
