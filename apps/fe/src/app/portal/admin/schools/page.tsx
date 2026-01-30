'use client';

import { useCallback } from 'react';
import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { FaSortDown, FaSortUp } from 'react-icons/fa';
import {
  Badge,
  Box,
  Group,
  Pagination,
  ScrollArea,
  Table,
} from '@mantine/core';
import { DeleteButton, EditButton, List, ShowButton } from '@/components/admin';
import { TableSearchInput } from '@/components/admin/TableSearchInput';
import { ISchool } from '@/types/admin';

const columns: ColumnDef<ISchool>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id', enableSorting: true },
  {
    id: 'name',
    header: 'Name',
    accessorKey: 'name',
    meta: { filterOperator: 'contains' },
    enableSorting: true,
  },
  { id: 'code', header: 'Code', accessorKey: 'code', enableSorting: true },
  { id: 'type', header: 'Type', accessorKey: 'type', enableSorting: true },
  {
    id: 'is_active',
    header: 'Status',
    accessorKey: 'is_active',
    enableSorting: true,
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
          <ShowButton hideText recordItemId={getValue() as number} />
          <EditButton hideText recordItemId={getValue() as number} />
          <DeleteButton hideText recordItemId={getValue() as number} />
        </Group>
      );
    },
  },
];

export default function SchoolList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current, setFilters },
  } = useTable<ISchool>({
    columns,
  });

  const handleSearch = useCallback(
    (value: string) => {
      if (value) {
        setFilters([
          {
            operator: 'or',
            value: [
              { field: 'name', operator: 'contains', value },
              { field: 'code', operator: 'contains', value },
            ],
          },
        ]);
      } else {
        setFilters([]);
      }
    },
    [setFilters],
  );

  return (
    <ScrollArea>
      <List canCreate>
        <Box mb="md">
          <TableSearchInput
            onChange={handleSearch}
            placeholder="Search schools by name or code..."
          />
        </Box>
        <Table highlightOnHover>
          <thead>
            {getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id}>
                    {header.column.getCanSort() ? (
                      <Group
                        gap={4}
                        style={{ cursor: 'pointer' }}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext(),
                        )}
                        {header.column.getIsSorted() === 'asc' ? (
                          <FaSortUp size={14} />
                        ) : header.column.getIsSorted() === 'desc' ? (
                          <FaSortDown size={14} />
                        ) : null}
                      </Group>
                    ) : (
                      flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )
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
