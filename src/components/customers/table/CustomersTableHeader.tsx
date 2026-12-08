import React from 'react';
import {
  TableHead,
  TableHeaderCell,
  TableHeaderRow,
} from '../../common/table/Table';

interface CustomersTableHeaderProps {
  isAdmin: boolean;
}

export const CustomersTableHeader: React.FC<CustomersTableHeaderProps> = ({ isAdmin }) => {
  return (
    <TableHead>
      <TableHeaderRow>
        <TableHeaderCell>ID</TableHeaderCell>
        <TableHeaderCell>Cliente</TableHeaderCell>
        <TableHeaderCell>Contacto</TableHeaderCell>
        <TableHeaderCell>Teléfono</TableHeaderCell>
        <TableHeaderCell>Descripción</TableHeaderCell>
        {isAdmin && <TableHeaderCell align="right">Acciones</TableHeaderCell>}
      </TableHeaderRow>
    </TableHead>
  );
};
