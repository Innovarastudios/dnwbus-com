'use client';

import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Badge, Group, Pagination, ScrollArea, Table } from '@mantine/core';
import { DeleteButton, EditButton, List } from '@/components/admin';
import { ISchoolYear } from '@/types/registration';

const columns: ColumnDef<ISchoolYear>[] = [
  { id: 'id', header: 'Year', accessorKey: 'id' },
  { id: 'name', header: 'Name', accessorKey: 'name' },
  {
    id: 'is_active',
    header: 'Status',
    accessorKey: 'is_active',
    cell: function render({ getValue }) {
      const isActive = getValue() as boolean;
      return (
        <Badge color={isActive ? 'green' : 'gray'} variant="filled">
          {isActive ? 'Active' : 'Inactive'}
        </Badge>
      );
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
          <EditButton hideText recordItemId={getValue() as number} />
          <DeleteButton hideText recordItemId={getValue() as number} />
        </Group>
      );
    },
  },
];

export default function SchoolYearsList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<ISchoolYear>({
    columns,
  });

  return (
    <ScrollArea>
      <List canCreate title="School Years">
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
