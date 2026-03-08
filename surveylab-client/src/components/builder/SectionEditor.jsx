import { useState } from 'react';
import { Pencil, Trash2, Check, MessageSquare } from 'lucide-react';

export default function SectionEditor({ section, onUpdate, onDelete, sectionNumber }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(section.title);
  const [description, setDescription] = useState(section.description || '');

  const handleSave = () => {
    onUpdate({ title, description: description || null });
    setEditing(false);
  };

  const handleCancel = () => {
    setTitle(section.title);
    setDescription(section.description || '');
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="border-b border-slate-200 pb-4 mb-4">
        <div className="space-y-3">
          <input
            type="text"
            className="input text-lg font-semibold"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título de la sección"
            autoFocus
          />
          <textarea
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción de la sección (opcional)"
            rows={2}
          />
          <div className="flex gap-2">
            <button onClick={handleSave} className="btn-primary text-sm">
              <Check className="w-4 h-4" />
              Guardar
            </button>
            <button onClick={handleCancel} className="btn-secondary text-sm">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between border-b border-slate-200 pb-4 mb-4">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-cyan-500 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
          {sectionNumber}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{section.title}</h3>
          {section.description && (
            <p className="text-slate-500 text-sm mt-1">{section.description}</p>
          )}
          <span className="inline-flex items-center gap-1 text-xs text-slate-400 mt-2">
            <MessageSquare className="w-3 h-3" />
            {section.questions?.length || 0} preguntas
          </span>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setEditing(true)}
          className="btn-icon"
          title="Editar sección"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className="btn-icon hover:!text-red-600 hover:!bg-red-50"
          title="Eliminar sección"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
