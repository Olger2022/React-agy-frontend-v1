import React from 'react';
import { EndpointRow, type EndpointItem } from './EndpointRow';

interface EndpointGroupCardProps {
  title: string;
  icon: React.ReactNode;
  endpoints: EndpointItem[];
}

export const EndpointGroupCard: React.FC<EndpointGroupCardProps> = ({
  title,
  icon,
  endpoints,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-2">
        {icon}
        <h2 className="font-bold text-slate-900 dark:text-white text-sm">{title}</h2>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
        {endpoints.map((endpoint) => (
          <EndpointRow key={`${endpoint.method}-${endpoint.path}`} endpoint={endpoint} />
        ))}
      </div>
    </div>
  );
};
