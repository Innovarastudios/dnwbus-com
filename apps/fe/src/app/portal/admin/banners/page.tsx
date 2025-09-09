'use client';

import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import {
  Anchor,
  Badge,
  Group,
  Pagination,
  ScrollArea,
  Table,
  Text,
} from '@mantine/core';
import { DeleteButton, EditButton, List, ShowButton } from '@/components/admin';

interface Banner {
  id: number;
  is_active: boolean;
  title: string;
  description?: string;
  cta_text?: string;
  cta_url?: string;
  created_at: string;
  updated_at: string;
}

const columns: ColumnDef<Banner>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  {
    id: 'title',
    header: 'Title',
    accessorKey: 'title',
    meta: { filterOperator: 'contains' },
    cell: function render({ getValue }) {
      return (
        <Text fw={500} lineClamp={1}>
          {getValue() as string}
        </Text>
      );
    },
  },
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
    id: 'description',
    header: 'Description',
    accessorKey: 'description',
    cell: function render({ getValue }) {
      const description = getValue() as string;
      return description ? (
        <Text size="sm" c="dimmed" lineClamp={2}>
          {description}
        </Text>
      ) : (
        <Text size="sm" c="dimmed" fs="italic">
          No description
        </Text>
      );
    },
  },
  {
    id: 'cta',
    header: 'Call to Action',
    accessorKey: 'cta_text',
    cell: function render({ row }) {
      const { cta_text, cta_url } = row.original;
      if (cta_text && cta_url) {
        return (
          <Anchor href={cta_url} target="_blank" size="sm">
            {cta_text}
          </Anchor>
        );
      }
      return (
        <Text size="sm" c="dimmed" fs="italic">
          No CTA
        </Text>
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

export default function BannerList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<Banner>({
    columns,
  });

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
