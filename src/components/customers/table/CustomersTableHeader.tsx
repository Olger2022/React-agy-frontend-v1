import React from 'react';
import {
  TableHead,
  TableHeaderCell,
  TableHeaderRow,
} from '../../common/table/Table';

interface CustomersTableHeaderProps {
  isAdmin: boolean;
  compact?: boolean;
}

export const CustomersTableHeader: React.FC<CustomersTableHeaderProps> = ({
  isAdmin,
  compact = false,
}) => {
  return (
    <TableHead>
      <TableHeaderRow>
        <TableHeaderCell compact={compact}>ID</TableHeaderCell>
        <TableHeaderCell compact={compact}>
          {compact ? 'Nombre Completo' : 'Cliente'}
        </TableHeaderCell>
        <TableHeaderCell compact={compact}>
          {compact ? 'Email' : 'Contacto'}
        </TableHeaderCell>
        <TableHeaderCell compact={compact}>Teléfono</TableHeaderCell>
        <TableHeaderCell compact={compact}>Descripción</TableHeaderCell>
        {isAdmin && (
          <TableHeaderCell compact={compact} align="right">
            Acciones
          </TableHeaderCell>
        )}
      </TableHeaderRow>
    </TableHead>
  );
};
