import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { TbMinus } from 'react-icons/tb';
import { Box, Card, Group, Pagination, Table } from '@mantine/core';
import { DnwTitle } from '@/components/DnwTitle';
import { ID, IRouteRunStop, IStop } from '@/types/admin';
import { DeleteButton, ShowButton } from '../buttons';
import { AddRunStopModal } from './AddRunStopModal';

export interface RunStopsListProps {
  runId: ID;
}

type TItem = IRouteRunStop & {
  stops: Pick<IStop, 'name' | 'address' | 'lat' | 'lon'>;
};

const columns: ColumnDef<TItem>[] = [
  { id: 'position', header: 'Position', accessorKey: 'position' },
  {
    id: 'name',
    header: 'Name',
    accessorKey: 'stops.name',
    meta: { filterOperator: 'contains' },
    cell: ({ getValue }) => getValue() || '-',
  },
  {
    id: 'address',
    header: 'Address',
    accessorKey: 'stops.address',
    meta: { filterOperator: 'contains' },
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
            resource="stops"
            recordItemId={row.original.stop_id}
          />
          <DeleteButton
            icon={TbMinus}
            resource="route_run_stops"
            hideText
            recordItemId={row.original.id}
          />
        </Group>
      );
    },
  },
];

export const RunStopsList = ({ runId }: RunStopsListProps) => {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
    getRowCount,
  } = useTable<TItem>({
    refineCoreProps: {
      resource: 'route_run_stops',
      meta: {
        select: '*, stops(name, address, lat, lon)',
      },
      filters: {
        permanent: [
          {
            field: 'route_run_id',
            operator: 'eq',
            value: runId,
          },
        ],
      },
      sorters: {
        initial: [
          {
            field: 'position',
            order: 'asc',
          },
        ],
      },
    },
    columns,
  });

  return (
    <Card>
      <Group gap="xs">
        <DnwTitle order={2}>Stops</DnwTitle>
        <AddRunStopModal runId={runId} nextPosition={getRowCount() + 1} />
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
