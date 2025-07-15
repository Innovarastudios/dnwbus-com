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
  Stack,
  Table,
  Text,
} from '@mantine/core';
import { DeleteButton, EditButton, List, ShowButton } from '@/components/admin';
import { TableSearchInput } from '@/components/admin/TableSearchInput';
import { IRouteOption } from '@/types/admin';

const columns: ColumnDef<IRouteOption>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id', enableSorting: true },
  {
    id: 'name',
    header: 'Name',
    accessorKey: 'name',
    meta: { filterOperator: 'contains' },
    enableSorting: true,
  },
  {
    id: 'price_units',
    header: 'Base Price',
    accessorKey: 'price_units',
    enableSorting: true,
    cell: function render({ getValue }) {
      return `$${((getValue() as number) / 100).toFixed(2)}`;
    },
  },
  {
    id: 'is_door_to_door_offered',
    header: 'Door-to-Door',
    accessorKey: 'is_door_to_door_offered',
    enableSorting: true,
    cell: function render({ getValue, row }) {
      const isDoorToDoorOffered = getValue() as boolean;
      const perFamily = row.original.door_to_door_price_per_family_units;
      const perStudent = row.original.door_to_door_price_per_student_units;

      if (!isDoorToDoorOffered) {
        return (
          <Badge color="gray" variant="light">
            Not Available
          </Badge>
        );
      }

      return (
        <Stack gap={4}>
          <Badge color="green" variant="light">
            Available
          </Badge>
          <Text size="xs">
            {(perFamily || perStudent) &&
              `+$${(((perFamily || 0) + (perStudent || 0)) / 100).toFixed(2)} first child`}
            {perFamily && perStudent && ', '}
            {perStudent && `+$${(perStudent / 100).toFixed(2)} each additional`}
          </Text>
        </Stack>
      );
    },
  },
  {
    id: 'price_currency',
    header: 'Currency',
    accessorKey: 'price_currency',
    enableSorting: true,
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
    refineCore: { setCurrent, pageCount, current, setFilters },
  } = useTable<IRouteOption>({
    columns,
  });

  const handleSearch = useCallback(
    (value: string) => {
      if (value) {
        setFilters([
          {
            field: 'name',
            operator: 'contains',
            value,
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
            placeholder="Search route options by name..."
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
