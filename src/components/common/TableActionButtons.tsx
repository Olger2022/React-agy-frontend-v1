import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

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
  const editHover =
    accent === 'amber'
      ? 'hover:text-amber-700 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50'
      : 'hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50';

  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        onClick={onEdit}
        title={editTitle}
        className={`p-1.5 text-slate-500 dark:text-slate-400 ${editHover} rounded-lg transition-colors cursor-pointer`}
      >
        <Edit2 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        disabled={disableDelete}
        title={deleteTitle}
        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors disabled:opacity-20 cursor-pointer"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
};
