'use client';

import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Group, Pagination, ScrollArea, Table } from '@mantine/core';
import { DeleteButton, EditButton, List, ShowButton } from '@/components/admin';
import { IRouteOption } from '@/types/admin';

const columns: ColumnDef<IRouteOption>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  {
    id: 'name',
    header: 'Name',
    accessorKey: 'name',
    meta: { filterOperator: 'contains' },
  },
  {
    id: 'price_units',
    header: 'Price',
    accessorKey: 'price_units',
    cell: function render({ getValue }) {
      return `$${((getValue() as number) / 100).toFixed(2)}`;
    },
  },
  {
    id: 'price_currency',
    header: 'Currency',
    accessorKey: 'price_currency',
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
          <EditButton hideText recordItemId={getValue() as number} />
          <DeleteButton hideText recordItemId={getValue() as number} />
        </Group>
      );
    },
  },
];

export default function RouteOptionList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<IRouteOption>({ columns });

  return (
    <ScrollArea>
      <List canCreate>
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
