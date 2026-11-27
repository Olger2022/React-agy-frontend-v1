import React from 'react';
import { Card } from '../ui/Card';

interface DataTableShellProps {
  compact?: boolean;
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const DataTableShell: React.FC<DataTableShellProps> = ({
  compact = false,
  toolbar,
  footer,
  children,
}) => {
  if (compact) {
    return (
      <div className="mt-6">
        {toolbar}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">{children}</div>
          {footer}
        </div>
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      {toolbar}
      <div className="overflow-x-auto">{children}</div>
      {footer}
    </Card>
  );
};
