import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Box, Card, Group, Pagination, Table } from '@mantine/core';
import { ID, IRouteOption, ISchoolRouteOption } from '@/types/admin';
import { DeleteButton, ShowButton } from '../buttons';
import { AddSchoolRouteOptionModal } from './AddSchoolRouteOptionModal';

import { DnwTitle } from '@/components/DnwTitle';
export interface RouteOptionsListProps {
  schoolId: ID;
}

type TItem = ISchoolRouteOption & {
  route_options: Pick<IRouteOption, 'name' | 'price_units' | 'price_currency'>;
};

const columns: ColumnDef<TItem>[] = [
  {
    id: 'name',
    header: 'Name',
    accessorKey: 'route_options.name',
  },
  {
    id: 'price_units',
    header: 'Price',
    accessorKey: 'route_options.price_units',
    cell: function render({ getValue }) {
      return `$${((getValue() as number) / 100).toFixed(2)}`;
    },
  },
  {
    id: 'price_currency',
    header: 'Currency',
    accessorKey: 'route_options.price_currency',
  },
  {
    id: 'actions',
    header: 'Actions',
    enableColumnFilter: false,
    enableSorting: false,
    cell: function render({ row }) {
      return (
        <Group gap="xs" wrap="nowrap">
          <ShowButton
            hideText
            resource="route_options"
            recordItemId={row.original.route_option_id}
          />
          <DeleteButton
            hideText
            resource="school_route_options"
            recordItemId={row.original.id}
          />
        </Group>
      );
    },
  },
];

export const RouteOptionsList = ({ schoolId }: RouteOptionsListProps) => {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<TItem>({
    refineCoreProps: {
      resource: 'school_route_options',
      filters: {
        permanent: [
          {
            field: 'school_id',
            operator: 'eq',
            value: schoolId,
          },
        ],
      },
      meta: {
        select: '*, route_options(name, price_units, price_currency)',
      },
    },
    columns,
  });

  return (
    <Card>
      <Group gap="xs">
        <DnwTitle order={2}>Route Options</DnwTitle>
        <AddSchoolRouteOptionModal schoolId={schoolId} />
      </Group>
      <Box>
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
      </Box>
    </Card>
  );
};
