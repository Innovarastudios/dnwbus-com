import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Box, Card, Group, Pagination, Table } from '@mantine/core';
import { ID, IRoute, IRouteOptionEntitlement, IRouteRun } from '@/types/admin';
import { DeleteButton } from '../buttons';
import { AddRouteOptionEntitlementModal } from './AddRouteOptionEntitlementModal';

import { DnwTitle } from '@/components/DnwTitle';
export interface RouteOptionEntitlementsListProps {
  routeOptionId: ID;
}

type TItemRouteRun = Pick<IRouteRun, 'route_time'> & {
  routes: Pick<IRoute, 'name'>;
};

// *, route_runs(route_time, routes(name))
type TItem = IRouteOptionEntitlement & {
  route_runs: TItemRouteRun;
};

const columns: ColumnDef<TItem>[] = [
  {
    id: 'routeRuns',
    header: 'Route Run',
    accessorKey: 'route_runs',
    cell: function render({ getValue }) {
      const {
        route_time,
        routes: { name },
      } = getValue() as TItemRouteRun;
      return (
        <>
          {name} ({route_time})
        </>
      );
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    enableColumnFilter: false,
    enableSorting: false,
    cell: function render({ row }) {
      return (
        <Group gap="xs" wrap="nowrap">
          <DeleteButton
            hideText
            resource="route_option_entitlements"
            recordItemId={row.original.id}
          />
        </Group>
      );
    },
  },
];

export const RouteOptionEntitlementsList = ({
  routeOptionId,
}: RouteOptionEntitlementsListProps) => {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<TItem>({
    refineCoreProps: {
      resource: 'route_option_entitlements',
      filters: {
        permanent: [
          {
            field: 'route_option_id',
            operator: 'eq',
            value: routeOptionId,
          },
        ],
      },
      meta: {
        select: '*, route_runs(route_time, routes(name))',
      },
    },
    columns,
  });

  return (
    <Card>
      <Group gap="xs">
        <DnwTitle order={2}>Route Runs</DnwTitle>
        <AddRouteOptionEntitlementModal routeOptionId={routeOptionId} />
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
