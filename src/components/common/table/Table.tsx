import React from 'react';

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

export const Table: React.FC<TableProps> = ({ children, className = '' }) => (
  <table className={`w-full text-left text-sm text-slate-600 dark:text-slate-300 ${className}`}>
    {children}
  </table>
);

export const TableHead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <thead className="bg-slate-50/90 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200/80 dark:border-slate-800">
    {children}
  </thead>
);

export const TableHeaderRow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tr>{children}</tr>
);

interface TableHeaderCellProps {
  children: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}

export const TableHeaderCell: React.FC<TableHeaderCellProps> = ({
  children,
  align = 'left',
  className = '',
}) => {
  const alignClass = align === 'right' ? 'text-right' : '';
  return (
    <th scope="col" className={`px-6 py-3.5 ${alignClass} ${className}`}>
      {children}
    </th>
  );
};

export const TableBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">{children}</tbody>
);

interface TableRowProps {
  children: React.ReactNode;
  className?: string;
}

export const TableRow: React.FC<TableRowProps> = ({ children, className = '' }) => (
  <tr className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors ${className}`}>
    {children}
  </tr>
);

interface TableCellProps {
  children: React.ReactNode;
  align?: 'left' | 'right';
  className?: string;
}

export const TableCell: React.FC<TableCellProps> = ({
  children,
  align = 'left',
  className = '',
}) => {
  const alignClass = align === 'right' ? 'text-right' : '';
  return <td className={`px-6 py-4 ${alignClass} ${className}`}>{children}</td>;
};
