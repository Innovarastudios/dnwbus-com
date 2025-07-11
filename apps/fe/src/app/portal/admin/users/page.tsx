'use client';

import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { Group, Pagination, ScrollArea, Table } from '@mantine/core';
import { EditButton, List, ShowButton } from '@/components/admin';
import { ResendEmailButton } from '@/components/admin/buttons/resend-email';
import { IUser } from '@/types/admin';

// TODO: This page expects a Supabase view or API that joins auth.users, profiles, and user_roles into a single table/view for refine to consume.
// Refine cannot query auth.users directly, so you must create a view (e.g., public.user_admin_view) with id, email, first_name, last_name, prefix, phone_number, roles (array).
// Update the dataProvider resource to use that view.

const columns: ColumnDef<IUser>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id' },
  { id: 'email', header: 'Email', accessorKey: 'email' },
  { id: 'first_name', header: 'First Name', accessorKey: 'first_name' },
  { id: 'last_name', header: 'Last Name', accessorKey: 'last_name' },
  { id: 'prefix', header: 'Prefix', accessorKey: 'prefix' },
  { id: 'phone_number', header: 'Phone Number', accessorKey: 'phone_number' },
  {
    id: 'roles',
    header: 'Roles',
    accessorKey: 'roles',
    cell: function render({ getValue }) {
      return (getValue() as string[]).join(', ');
    },
  },
  {
    id: 'actions',
    header: 'Actions',
    accessorKey: 'id',
    enableColumnFilter: false,
    enableSorting: false,
    cell: function render({ getValue, row }) {
      const userId = getValue() as string;
      const userEmail = row.original.email;
      return (
        <Group gap="xs" wrap="nowrap">
          <ShowButton hideText recordItemId={userId} />
          <EditButton hideText recordItemId={userId} />
          <ResendEmailButton 
            hideText 
            userId={userId} 
            userEmail={userEmail}
          />
        </Group>
      );
    },
  },
];

export default function UserList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current },
  } = useTable<IUser>({
    columns,
  });

  return (
    <ScrollArea>
      <List canCreate={false}>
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
