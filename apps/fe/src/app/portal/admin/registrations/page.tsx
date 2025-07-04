'use client';

import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Money } from 'ts-money';
import { Badge, Group, Pagination, ScrollArea, Table } from '@mantine/core';
import { List, ShowButton } from '@/components/admin';
import { IRegistrationAdminView } from '@/types/registration';

const columns: ColumnDef<IRegistrationAdminView>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  {
    id: 'parent_full_name',
    header: 'Parent Name',
    accessorKey: 'parent_full_name',
    meta: { filterOperator: 'contains' },
  },
  {
    id: 'parent_email',
    header: 'Email',
    accessorKey: 'parent_email',
    meta: { filterOperator: 'contains' },
  },
  {
    id: 'school_year',
    header: 'School Year',
    accessorKey: 'school_year',
  },
  {
    id: 'student_count',
    header: 'Students',
    accessorKey: 'student_count',
  },
  {
    id: 'total_cost',
    header: 'Total Cost',
    accessorKey: 'total_cost_units',
    cell: ({ getValue }) => {
      const units = getValue() as number;
      if (!units) return '$0.00';
      const money = Money.fromDecimal(units / 100, 'USD');
      return money.toString();
    },
  },
  {
    id: 'status',
    header: 'Status',
    accessorKey: 'status',
    cell: ({ getValue }) => {
      const status = getValue() as string;
      const color =
        {
          Submitted: 'green',
          'Payment Policy Accepted': 'blue',
          'Terms Accepted': 'cyan',
          'In Progress': 'yellow',
        }[status] || 'gray';

      return (
        <Badge color={color} variant="filled">
          {status}
        </Badge>
      );
    },
  },
  {
    id: 'submitted_at',
    header: 'Submitted',
    accessorKey: 'submitted_at',
    cell: ({ getValue }) => {
      const date = getValue() as string | null;
      if (!date) return 'Not submitted';
      return new Date(date).toLocaleDateString();
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    accessorKey: 'id',
    enableColumnFilter: false,
    enableSorting: false,
    cell: function render({ getValue }) {
      return (
        <Group gap="xs" wrap="nowrap">
          <ShowButton hideText recordItemId={getValue() as number} />
        </Group>
      );
    },
  },
];

export default function RegistrationsList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<IRegistrationAdminView>({
    columns,
    refineCoreProps: {
      resource: 'registrations_admin_view',
    },
  });

  return (
    <ScrollArea>
      <List title="Registrations" canCreate={false}>
        <Table highlightOnHover>
          <thead>
            {getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {getRowModel().rows.map((row) => (
              <tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
        <br />
        <Pagination total={pageCount} value={current} onChange={setCurrent} />
      </List>
    </ScrollArea>
  );
}
