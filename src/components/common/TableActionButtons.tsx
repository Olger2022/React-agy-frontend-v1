import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';

interface TableActionButtonsProps {
  onEdit: () => void;
  onDelete: () => void;
  editTitle?: string;
  deleteTitle?: string;
  disableDelete?: boolean;
  accent?: 'indigo' | 'amber';
}

export const TableActionButtons: React.FC<TableActionButtonsProps> = ({
  onEdit,
  onDelete,
  editTitle = 'Editar',
  deleteTitle = 'Eliminar',
  disableDelete = false,
  accent = 'indigo',
}) => {
  const editClasses =
    accent === 'amber'
      ? 'text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 shadow-xs shadow-amber-500/20 focus-visible:ring-amber-500'
      : 'text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-xs shadow-indigo-500/20 focus-visible:ring-indigo-500';

  return (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={onEdit}
        title={editTitle}
        aria-label={editTitle}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-[background-color,box-shadow,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 cursor-pointer active:scale-95 ${editClasses}`}
      >
        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Editar</span>
      </button>
      <button
        type="button"
        onClick={onDelete}
        disabled={disableDelete}
        title={deleteTitle}
        aria-label={deleteTitle}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg text-white bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 shadow-xs shadow-rose-500/20 transition-[background-color,box-shadow,transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer active:scale-95"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Eliminar</span>
      </button>
    </div>
  );
};
