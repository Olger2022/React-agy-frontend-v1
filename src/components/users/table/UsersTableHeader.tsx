import React from 'react';
import {
  TableHead,
  TableHeaderCell,
  TableHeaderRow,
} from '../../common/table/Table';

export const UsersTableHeader: React.FC = () => {
  return (
    <TableHead>
      <TableHeaderRow>
        <TableHeaderCell>ID</TableHeaderCell>
        <TableHeaderCell>Usuario</TableHeaderCell>
        <TableHeaderCell>Correo</TableHeaderCell>
        <TableHeaderCell>Rol y Permisos</TableHeaderCell>
        <TableHeaderCell align="right">Acciones</TableHeaderCell>
      </TableHeaderRow>
    </TableHead>
  );
};
