import React from 'react';
import { TableHead, TableHeaderCell, TableHeaderRow } from '../../common/table/Table';

export const InvoicesTableHeader: React.FC = () => {
  return (
    <TableHead>
      <TableHeaderRow>
        <TableHeaderCell>N.º Factura</TableHeaderCell>
        <TableHeaderCell>Cliente</TableHeaderCell>
        <TableHeaderCell>Detalle</TableHeaderCell>
        <TableHeaderCell>Fecha</TableHeaderCell>
        <TableHeaderCell>Estado</TableHeaderCell>
        <TableHeaderCell align="right">Total</TableHeaderCell>
        <TableHeaderCell align="right">Acciones</TableHeaderCell>
      </TableHeaderRow>
    </TableHead>
  );
};
