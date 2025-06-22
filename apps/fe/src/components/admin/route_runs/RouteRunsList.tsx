import { useMemo } from 'react';
import { useGo } from '@refinedev/core';
import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Box, Card, Group, Pagination, Table } from '@mantine/core';
import { ID, IRouteRun } from '@/types/admin';
import { DeleteButton, ShowButton } from '../buttons';
import { CreateRouteRunModal } from './CreateRouteRunModal';

import { DnwTitle } from '@/components/DnwTitle';
export interface RouteRunsListProps {
  routeId: ID;
}

export const RouteRunsList = ({ routeId }: RouteRunsListProps) => {
  const go = useGo();

  const columns: ColumnDef<IRouteRun>[] = useMemo(
    () => [
      { id: 'id', header: 'Route ID', accessorKey: 'id' },
      {
        id: 'routeTime',
        header: 'Time',
        accessorKey: 'route_time',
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
              <ShowButton
                hideText
                onClick={(e) => {
                  e.preventDefault();
                  go({
                    to: `/portal/admin/routes/show/${routeId}/runs/${getValue()}`,
                  });
                }}
              />
              <DeleteButton
                hideText
                resource="route_runs"
                recordItemId={getValue() as number}
              />
            </Group>
          );
        },
      },
    ],
    [go, routeId],
  );

  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<IRouteRun>({
    refineCoreProps: {
      resource: 'route_runs',
      filters: {
        permanent: [
          {
            field: 'route_id',
            operator: 'eq',
            value: routeId,
          },
        ],
      },
    },
    columns,
  });

  return (
    <Card>
      <Group gap="xs">
        <DnwTitle order={2}>Runs</DnwTitle>
        <CreateRouteRunModal routeId={routeId} />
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
