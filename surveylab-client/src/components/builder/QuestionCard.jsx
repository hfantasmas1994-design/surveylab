import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical, Pencil, Trash2, Type, AlignLeft, Hash,
  Circle, CheckSquare, BarChart3, Grid3X3, Trophy,
  CalendarDays, Mail, HelpCircle
} from 'lucide-react';

const typeLabels = {
  text: 'Texto corto',
  textarea: 'Texto largo',
  number: 'Número',
  single_choice: 'Selección única',
  multiple_choice: 'Selección múltiple',
  likert: 'Escala Likert',
  likert_matrix: 'Matriz Likert',
  ranking: 'Ranking',
  date: 'Fecha',
  email: 'Email'
};

const typeIcons = {
  text: <Type className="w-3.5 h-3.5" />,
  textarea: <AlignLeft className="w-3.5 h-3.5" />,
  number: <Hash className="w-3.5 h-3.5" />,
  single_choice: <Circle className="w-3.5 h-3.5" />,
  multiple_choice: <CheckSquare className="w-3.5 h-3.5" />,
  likert: <BarChart3 className="w-3.5 h-3.5" />,
  likert_matrix: <Grid3X3 className="w-3.5 h-3.5" />,
  ranking: <Trophy className="w-3.5 h-3.5" />,
  date: <CalendarDays className="w-3.5 h-3.5" />,
  email: <Mail className="w-3.5 h-3.5" />
};

export default function QuestionCard({ question, index, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-slate-50 border border-slate-200 rounded-xl p-4 transition-all ${
        isDragging ? 'shadow-lg ring-2 ring-primary-500/20' : 'hover:border-slate-300'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg cursor-grab active:cursor-grabbing transition-colors"
        >
          <GripVertical className="w-5 h-5" />
        </button>

        {/* Question content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="inline-flex items-center justify-center w-7 h-7 bg-gradient-to-br from-primary-500 to-cyan-500 text-white text-sm font-bold rounded-lg">
              {index + 1}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 bg-white border border-slate-200 text-slate-600 rounded-lg">
              {typeIcons[question.type] || <HelpCircle className="w-3.5 h-3.5" />}
              {typeLabels[question.type] || question.type}
            </span>
            {question.required && (
              <span className="text-xs px-2.5 py-1 bg-red-50 text-red-600 rounded-lg font-medium">
                Obligatoria
              </span>
            )}
            {question.settings?.isReversed && (
              <span className="text-xs px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg font-medium">
                Invertida
              </span>
            )}
          </div>
          <p className="text-slate-900 font-medium">{question.text}</p>
          {question.description && (
            <p className="text-sm text-slate-500 mt-1">{question.description}</p>
          )}
          {question.options && question.options.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {question.options.slice(0, 5).map((opt, i) => (
                <span key={i} className="text-xs px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-slate-600">
                  {opt.label || opt}
                </span>
              ))}
              {question.options.length > 5 && (
                <span className="text-xs px-2.5 py-1 text-slate-400 italic">
                  +{question.options.length - 5} más
                </span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={onEdit}
            className="btn-icon"
            title="Editar pregunta"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="btn-icon hover:!text-red-600 hover:!bg-red-50"
            title="Eliminar pregunta"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
