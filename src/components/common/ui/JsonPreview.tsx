import React from 'react';

interface JsonPreviewProps {
  data: unknown;
  accent?: 'indigo' | 'amber';
  className?: string;
}

export const JsonPreview: React.FC<JsonPreviewProps> = ({
  data,
  accent = 'indigo',
  className = '',
}) => {
  const textColor = accent === 'amber' ? 'text-amber-300' : 'text-indigo-300';

  return (
    <pre
      className={`p-3.5 rounded-xl bg-slate-900 dark:bg-slate-950 ${textColor} font-mono text-xs overflow-x-auto border border-slate-800 ${className}`}
    >
      {JSON.stringify(data, null, 2)}
    </pre>
  );
};
