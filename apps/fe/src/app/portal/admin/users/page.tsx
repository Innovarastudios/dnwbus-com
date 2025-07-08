'use client';

import { useCallback, useEffect, useState } from 'react';
import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { FaSortDown, FaSortUp } from 'react-icons/fa';
import {
  Box,
  Group,
  Pagination,
  ScrollArea,
  Table,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import { EditButton, List, ShowButton } from '@/components/admin';
import { ResendEmailButton } from '@/components/admin/buttons/resend-email';
import { TableSearchInput } from '@/components/admin/TableSearchInput';
import { IUser } from '@/types/admin';
import { SiQuickbooks } from 'react-icons/si';

// TODO: This page expects a Supabase view or API that joins auth.users, profiles, and user_roles into a single table/view for refine to consume.
// Refine cannot query auth.users directly, so you must create a view (e.g., public.user_admin_view) with id, email, first_name, last_name, prefix, phone_number, roles (array).
// Update the dataProvider resource to use that view.

const columns: ColumnDef<IUser>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id', enableSorting: true },
  { id: 'email', header: 'Email', accessorKey: 'email', enableSorting: true },
  {
    id: 'first_name',
    header: 'First Name',
    accessorKey: 'first_name',
    enableSorting: true,
  },
  {
    id: 'last_name',
    header: 'Last Name',
    accessorKey: 'last_name',
    enableSorting: true,
  },
  {
    id: 'prefix',
    header: 'Prefix',
    accessorKey: 'prefix',
    enableSorting: true,
  },
  {
    id: 'phone_number',
    header: 'Phone Number',
    accessorKey: 'phone_number',
    enableSorting: true,
  },
  {
    id: 'roles',
    header: 'Roles',
    accessorKey: 'roles',
    enableSorting: true,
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
    cell: function render({ getValue, row, row }) {
      const userId = getValue() as string;
      const userEmail = row.original.email;
      const quickbooksCustomerId = row.original.quickbooks_customer_id;

      return (
        <Group gap="xs" wrap="nowrap">
          <ShowButton hideText recordItemId={userId} />
          <EditButton hideText recordItemId={userId} />
          <ResendEmailButton hideText userId={userId} userEmail={userEmail} />
        </Group>
      );
    },
  },
];

export default function UserList() {
  const [quickbooksSettings, setQuickbooksSettings] = useState<{
    environment: string;
    companyId: string;
  } | null>(null);

  useEffect(() => {
    // Fetch QuickBooks settings to determine environment
    fetch('/api/admin/quickbooks/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.connected && data.companyId) {
          setQuickbooksSettings({
            environment: data.environment,
            companyId: data.companyId,
          });
        }
      })
      .catch((err) =>
        console.error('Error fetching QuickBooks settings:', err),
      );
  }, []);

  // Update columns to use the settings
  const columnsWithSettings = columns.map((col) => {
    if (col.id === 'actions') {
      return {
        ...col,
        cell: function render({ getValue, row }: any) {
          const userId = getValue() as string;
          const quickbooksCustomerId = row.original.quickbooks_customer_id;

          return (
            <Group gap="xs" wrap="nowrap">
              <ShowButton hideText recordItemId={userId} />
              <EditButton hideText recordItemId={userId} />
              {quickbooksCustomerId && quickbooksSettings && (
                <Tooltip label="View in QuickBooks">
                  <ActionIcon
                    size="sm"
                    variant="subtle"
                    color="green"
                    onClick={(e) => {
                      e.stopPropagation();
                      const baseUrl =
                        quickbooksSettings.environment === 'sandbox'
                          ? 'https://sandbox.qbo.intuit.com'
                          : 'https://qbo.intuit.com';
                      const url = `${baseUrl}/app/customerdetail?nameId=${quickbooksCustomerId}`;
                      window.open(url, '_blank');
                    }}
                  >
                    <SiQuickbooks size={16} />
                  </ActionIcon>
                </Tooltip>
              )}
            </Group>
          );
        },
      };
    }
    return col;
  });

  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current, tableQuery, setFilters },
  } = useTable<IUser>({
    columns: columnsWithSettings,
  });

  const handleSearch = useCallback(
    (value: string) => {
      if (value) {
        setFilters([
          {
            operator: 'or',
            value: [
              { field: 'first_name', operator: 'contains', value },
              { field: 'last_name', operator: 'contains', value },
              { field: 'email', operator: 'contains', value },
              { field: 'phone_number', operator: 'contains', value },
            ],
          },
        ]);
      } else {
        setFilters([]);
      }
    },
    [setFilters],
  );

  // Debug: Log the data to see if quickbooks_customer_id is present
  useEffect(() => {
    if (tableQuery.data?.data) {
      console.log('User data:', tableQuery.data.data);
    }
  }, [tableQuery.data]);

  return (
    <ScrollArea>
      <List canCreate={false}>
        <Box mb="md">
          <TableSearchInput
            onChange={handleSearch}
            placeholder="Search users by name, email, or phone..."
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
