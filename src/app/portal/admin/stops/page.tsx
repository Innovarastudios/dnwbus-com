'use client';

import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Group, Pagination, ScrollArea, Table } from '@mantine/core';
import { DeleteButton, EditButton, List, ShowButton } from '@/components/admin';

interface IStop {
  id: number;
  address: string;
  lat: string;
  lon: string;
}

const columns: ColumnDef<IStop>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  {
    id: 'address',
    header: 'Address',
    accessorKey: 'address',
    meta: { filterOperator: 'contains' },
  },
  { id: 'lat', header: 'Latitude', accessorKey: 'lat' },
  { id: 'lon', header: 'Longitude', accessorKey: 'lon' },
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

export default function StopList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<IStop>({ columns });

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
