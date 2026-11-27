import React from 'react';
import { RefreshCw } from 'lucide-react';

interface TableStateRowProps {
  colSpan: number;
  loading: boolean;
  loadingText: string;
  emptyText: string;
  spinnerColorClassName?: string;
}

export const TableStateRow: React.FC<TableStateRowProps> = ({
  colSpan,
  loading,
  loadingText,
  emptyText,
  spinnerColorClassName = 'text-indigo-600 dark:text-indigo-400',
}) => {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-6 py-10 text-center text-slate-400 dark:text-slate-500 text-xs"
      >
        {loading ? (
          <>
            <RefreshCw className={`w-5 h-5 animate-spin mx-auto mb-2 ${spinnerColorClassName}`} />
            {loadingText}
          </>
        ) : (
          emptyText
        )}
      </td>
    </tr>
  );
};
