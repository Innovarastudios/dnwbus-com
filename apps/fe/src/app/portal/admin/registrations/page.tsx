'use client';

import { useCallback, useState } from 'react';
import { useList } from '@refinedev/core';
import { useTable } from '@refinedev/react-table';
import { ColumnDef, flexRender } from '@tanstack/react-table';
import { FaSortDown, FaSortUp } from 'react-icons/fa';
import { Money } from 'ts-money';
import {
  Badge,
  Box,
  Divider,
  Group,
  Pagination,
  Popover,
  ScrollArea,
  Stack,
  Table,
  Text,
} from '@mantine/core';
import { EditButton, List, ShowButton } from '@/components/admin';
import { TAX_RATE } from '@/components/admin/RegistrationCostBreakdown';
import { TableSearchInput } from '@/components/admin/TableSearchInput';
import { MoneyView } from '@/components/MoneyView';
import { IRegistrationAdminView } from '@/types/registration';

// Cost breakdown calculation component
interface RouteOptionData {
  id: string;
  name: string;
  price_units: number;
  door_to_door_price_per_family_units?: number;
  door_to_door_price_per_student_units?: number;
}

function CostBreakdownCell({
  registration,
  routeOptions,
}: {
  registration: IRegistrationAdminView;
  routeOptions: RouteOptionData[];
}) {
  const [opened, setOpened] = useState(false);

  // Helper to get pricing for a student - use materialized pricing if available
  const getStudentPricing = (
    student: NonNullable<IRegistrationAdminView['students']>[0],
  ) => {
    // If student has materialized pricing, use it
    if (student.is_pricing_materialized) {
      return {
        id: String(student.route_option_id),
        name: student.route_option_name,
        price_units: student.price_units,
        door_to_door_price_per_family_units:
          student.door_to_door_price_per_family_units ?? undefined,
        door_to_door_price_per_student_units:
          student.door_to_door_price_per_student_units ?? undefined,
      };
    }
    // Fall back to route_options for non-materialized (in-progress registrations)
    return routeOptions.find((r) => r.name === student.route_option_name);
  };

  // Group students by route
  const studentsByRouteId = (registration.students || []).reduce<{
    [routeId: string]: typeof registration.students;
  }>((acc, student) => {
    const pricing = getStudentPricing(student);
    if (!pricing) return acc;

    return {
      ...acc,
      [pricing.id]: [...(acc[pricing.id] ?? []), student],
    };
  }, {});

  // Calculate costs
  const routesWithFirstStudentSeen = new Set<string>();
  let subtotal = new Money(0, 'CAD');
  let totalDiscount = new Money(0, 'CAD');
  const discounts: { name: string; amount: Money }[] = [];

  (registration.students || []).forEach((student) => {
    const pricing = getStudentPricing(student);
    if (!pricing) return;

    const basePrice = new Money(pricing.price_units, 'CAD');
    subtotal = subtotal.add(basePrice);

    if (student.door_to_door_requested) {
      const isFirstChild = !routesWithFirstStudentSeen.has(pricing.id);
      routesWithFirstStudentSeen.add(pricing.id);

      const perFamilyFee = new Money(
        pricing.door_to_door_price_per_family_units ?? 0,
        'CAD',
      );
      const perStudentFee = new Money(
        pricing.door_to_door_price_per_student_units ?? 0,
        'CAD',
      );

      if (isFirstChild) {
        subtotal = subtotal.add(perFamilyFee).add(perStudentFee);
      } else {
        subtotal = subtotal.add(perStudentFee);
      }
    }
  });

  // Calculate discounts
  Object.entries(studentsByRouteId).forEach(([_routeId, students]) => {
    // Get pricing from first student in this route group
    const firstStudent = students?.[0];
    if (!firstStudent) return;
    const pricing = getStudentPricing(firstStudent);
    if (!pricing) return;

    const doorToDoorStudents = (students || []).filter(
      (s) => s.door_to_door_requested,
    );
    if (doorToDoorStudents.length > 1) {
      const perFamilyFee = new Money(
        pricing.door_to_door_price_per_family_units ?? 0,
        'CAD',
      );
      const discountAmount = perFamilyFee.multiply(
        doorToDoorStudents.length - 1,
      );
      totalDiscount = totalDiscount.add(discountAmount);
      discounts.push({
        name: `Door-to-Door Multi-Child - ${pricing.name}`,
        amount: discountAmount,
      });
    }
  });

  const subtotalAfterDiscount = subtotal.subtract(totalDiscount);
  const tax = subtotalAfterDiscount.multiply(TAX_RATE / 100);
  const grandTotal = subtotalAfterDiscount.add(tax);

  return (
    <Popover opened={opened} onChange={setOpened} width={300} position="left">
      <Popover.Target>
        <Text
          fw={700}
          c="green"
          style={{ cursor: 'pointer' }}
          onMouseEnter={() => setOpened(true)}
          onMouseLeave={() => setOpened(false)}
        >
          <MoneyView value={grandTotal} span />
        </Text>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack gap="xs">
          <Text size="sm" fw={600}>
            Cost Breakdown
          </Text>
          <Divider />
          <Group justify="space-between">
            <Text size="sm">Subtotal</Text>
            <Text size="sm">
              <MoneyView value={subtotal} span />
            </Text>
          </Group>
          {discounts.map((discount, idx) => (
            <Group key={idx} justify="space-between">
              <Text size="xs" c="green">
                {discount.name}
              </Text>
              <Text size="xs" c="green">
                -<MoneyView value={discount.amount} span />
              </Text>
            </Group>
          ))}
          {totalDiscount.isPositive() && (
            <>
              <Divider />
              <Group justify="space-between">
                <Text size="sm">After discount</Text>
                <Text size="sm">
                  <MoneyView value={subtotalAfterDiscount} span />
                </Text>
              </Group>
            </>
          )}
          <Group justify="space-between">
            <Text size="xs">HST ({TAX_RATE}%)</Text>
            <Text size="xs">
              <MoneyView value={tax} span />
            </Text>
          </Group>
          <Divider />
          <Group justify="space-between">
            <Text size="sm" fw={600}>
              Total
            </Text>
            <Text size="sm" fw={600} c="green">
              <MoneyView value={grandTotal} span />
            </Text>
          </Group>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

const columns: ColumnDef<IRegistrationAdminView>[] = [
  { id: 'id', header: 'ID', accessorKey: 'id', enableSorting: true },
  {
    id: 'parent_full_name',
    header: 'Parent Name',
    accessorKey: 'parent_full_name',
    meta: { filterOperator: 'contains' },
    enableSorting: true,
  },
  {
    id: 'parent_email',
    header: 'Email',
    accessorKey: 'parent_email',
    meta: { filterOperator: 'contains' },
    enableSorting: true,
  },
  {
    id: 'school_year',
    header: 'School Year',
    accessorKey: 'school_year_name',
    enableSorting: true,
  },
  {
    id: 'student_count',
    header: 'Students',
    accessorKey: 'student_count',
    enableSorting: true,
  },
  {
    id: 'total_cost',
    header: 'Total Cost',
    accessorKey: 'total_cost_units',
    enableSorting: true,
    cell: ({ row }) => {
      // This will be replaced with the cost breakdown component
      return <div id={`cost-${row.original.id}`} />;
    },
  },
  {
    id: 'status',
    header: 'Status',
    accessorKey: 'status',
    enableSorting: true,
    cell: ({ getValue }) => {
      const status = getValue() as string;
      const color =
        {
          Submitted: 'green',
          'Payment Policy Accepted': 'blue',
          'Terms Accepted': 'cyan',
          'In Progress': 'yellow',
        }[status] || 'gray';

      return (
        <Badge color={color} variant="filled">
          {status}
        </Badge>
      );
    },
  },
  {
    id: 'submitted_at',
    header: 'Submitted',
    accessorKey: 'submitted_at',
    enableSorting: true,
    cell: ({ getValue }) => {
      const date = getValue() as string | null;
      if (!date) return 'Not submitted';
      return new Date(date).toLocaleDateString();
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
        </Group>
      );
    },
  },
];

export default function RegistrationsList() {
  const {
    getHeaderGroups,
    getRowModel,
    refineCore: { setCurrent, pageCount, current, setFilters },
  } = useTable<IRegistrationAdminView>({
    columns,
    refineCoreProps: {
      resource: 'registrations_admin_view',
    },
  });

  const handleSearch = useCallback(
    (value: string) => {
      if (value) {
        // Check if the value looks like an email
        if (value.includes('@')) {
          setFilters([{ field: 'parent_email', operator: 'contains', value }]);
        }
        // Check if the value is numeric (likely a year)
        else if (/^\d+$/.test(value)) {
          setFilters([
            { field: 'school_year', operator: 'eq', value: parseInt(value) },
          ]);
        }
        // Otherwise search by name
        else {
          setFilters([
            { field: 'parent_full_name', operator: 'contains', value },
          ]);
        }
      } else {
        setFilters([]);
      }
    },
    [setFilters],
  );

  // Fetch route options for cost calculation
  const { data: routeOptionsData } = useList({
    resource: 'route_options',
    pagination: { mode: 'off' },
  });

  return (
    <ScrollArea>
      <List title="Registrations" canCreate={false}>
        <Box mb="md">
          <TableSearchInput
            onChange={handleSearch}
            placeholder="Search by name, email (@), or year (e.g., 2024)..."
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
                    {cell.column.id === 'total_cost' && routeOptionsData ? (
                      <CostBreakdownCell
                        registration={row.original}
                        routeOptions={
                          routeOptionsData.data as RouteOptionData[]
                        }
                      />
                    ) : (
                      flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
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
