import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Pagination, Table } from '@mantine/core';
import { ID, IRouteRun } from '@/types/admin';
import { List } from '../crud/list';

export interface RouteRunsListProps {
  routeId: ID;
}

const columns: ColumnDef<IRouteRun>[] = [
  { id: 'id', header: 'Route ID', accessorKey: 'id' },
  {
    id: 'routeTime',
    header: 'Time',
    accessorKey: 'route_time',
  },
];

export const RouteRunsList = ({ routeId }: RouteRunsListProps) => {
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
  );
};
