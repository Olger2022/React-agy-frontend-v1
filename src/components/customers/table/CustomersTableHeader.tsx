import React from 'react';
import {
  TableHead,
  TableHeaderCell,
  TableHeaderRow,
} from '../../common/table/Table';

export const CustomersTableHeader: React.FC = () => {
  return (
    <TableHead>
      <TableHeaderRow>
        <TableHeaderCell>ID</TableHeaderCell>
        <TableHeaderCell>Cliente</TableHeaderCell>
        <TableHeaderCell>Contacto</TableHeaderCell>
        <TableHeaderCell>Teléfono</TableHeaderCell>
        <TableHeaderCell>Descripción</TableHeaderCell>
        <TableHeaderCell align="right">Acciones</TableHeaderCell>
      </TableHeaderRow>
    </TableHead>
  );
};
