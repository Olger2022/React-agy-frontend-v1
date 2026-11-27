import React from 'react';
import {
  TableHead,
  TableHeaderCell,
  TableHeaderRow,
} from '../../common/table/Table';

interface UsersTableHeaderProps {
  compact?: boolean;
}

export const UsersTableHeader: React.FC<UsersTableHeaderProps> = ({ compact = false }) => {
  return (
    <TableHead>
      <TableHeaderRow>
        <TableHeaderCell compact={compact}>ID</TableHeaderCell>
        <TableHeaderCell compact={compact}>
          {compact ? 'Nombre' : 'Usuario'}
        </TableHeaderCell>
        <TableHeaderCell compact={compact}>
          {compact ? 'Email' : 'Correo'}
        </TableHeaderCell>
        <TableHeaderCell compact={compact}>
          {compact ? 'Roles' : 'Rol y Permisos'}
        </TableHeaderCell>
        <TableHeaderCell compact={compact} align="right">
          Acciones
        </TableHeaderCell>
      </TableHeaderRow>
    </TableHead>
  );
};
