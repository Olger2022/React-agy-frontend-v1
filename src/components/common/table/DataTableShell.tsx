import React from 'react';
import { Card } from '../ui/Card';

interface DataTableShellProps {
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const DataTableShell: React.FC<DataTableShellProps> = ({
  toolbar,
  footer,
  children,
}) => {
  return (
    <Card className="overflow-hidden">
      {toolbar}
      <div className="overflow-x-auto">{children}</div>
      {footer}
    </Card>
  );
};
