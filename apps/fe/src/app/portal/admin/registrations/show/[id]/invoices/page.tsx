'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useList } from '@refinedev/core';
import { TbArrowLeft, TbFileInvoice, TbPlus } from 'react-icons/tb';
import {
  ActionIcon,
  Alert,
  Anchor,
  Box,
  Button,
  Card,
  Group,
  Loader,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { SyncInvoiceButton } from '@/components/admin/buttons/sync-invoice';
import { generateInvoicesForRegistration } from '@/lib/invoices/service';
import { getOrCreateClient } from '@/lib/supabase/client';

interface Invoice {
  id: number;
  registration_form_id: number;
  amount_units: number;
  amount_currency: string;
  invoice_date: string;
  due_date: string;
  invoice_type: 'deposit' | 'monthly';
  quickbooks_invoice_id: string | null;
  created_at: string;
}

export default function RegistrationInvoicesPage() {
  const params = useParams();
  const router = useRouter();
  const registrationId = Number(params.id);

  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [qbEnvironment, setQbEnvironment] = useState<string | null>(null);

  const {
    data: invoicesData,
    isLoading,
    refetch,
  } = useList<Invoice>({
    resource: 'invoices',
    filters: [
      {
        field: 'registration_form_id',
        operator: 'eq',
        value: registrationId,
      },
    ],
    sorters: [
      {
        field: 'invoice_date',
        order: 'asc',
      },
    ],
    pagination: {
      mode: 'off',
    },
  });

  const invoices = invoicesData?.data ?? [];

  useEffect(() => {
    fetch('/api/admin/quickbooks/status')
      .then((res) => res.json())
      .then((data) => {
        if (data.connected && data.environment) {
          setQbEnvironment(data.environment);
        }
      })
      .catch(() => {
        // Ignore errors - link just won't be shown
      });
  }, []);

  const getQuickBooksInvoiceUrl = (invoiceId: string) => {
    const baseUrl =
      qbEnvironment === 'sandbox'
        ? 'https://sandbox.qbo.intuit.com'
        : 'https://qbo.intuit.com';
    return `${baseUrl}/app/invoice?txnId=${invoiceId}`;
  };

  const handleGenerateInvoices = async () => {
    setIsGenerating(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const supabase = getOrCreateClient();
      const result = await generateInvoicesForRegistration(
        supabase,
        registrationId,
      );

      setSuccessMessage(
        `Successfully generated ${result.invoiceCount} invoices. Total: $${(result.totalAmount / 100).toFixed(2)}, Deposit: $${(result.depositAmount / 100).toFixed(2)}`,
      );
      refetch();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to generate invoices',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const formatCurrency = (units: number, currency: string) => {
    return new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: currency,
    }).format(units / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-CA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleBack = () => {
    router.push(`/portal/admin/registrations/show/${registrationId}`);
  };

  return (
    <Card p="md">
      <Group justify="space-between" align="center" mb="md">
        <Group gap="xs">
          <ActionIcon variant="subtle" onClick={handleBack}>
            <TbArrowLeft />
          </ActionIcon>
          <Title order={3}>Registration #{registrationId} - Invoices</Title>
        </Group>
      </Group>

      <Box>
        <Stack gap="md">
          {error && (
            <Alert color="red" title="Error">
              {error}
            </Alert>
          )}

          {successMessage && (
            <Alert color="green" title="Success">
              {successMessage}
            </Alert>
          )}

          {isLoading ? (
            <Group justify="center" py="xl">
              <Loader />
            </Group>
          ) : invoices.length === 0 ? (
            <Card withBorder p="xl">
              <Stack align="center" gap="md">
                <TbFileInvoice size={48} color="gray" />
                <Text size="lg" c="dimmed">
                  No invoices have been generated for this registration.
                </Text>
                <Button
                  leftSection={<TbPlus size={16} />}
                  onClick={handleGenerateInvoices}
                  loading={isGenerating}
                >
                  Generate Invoices
                </Button>
              </Stack>
            </Card>
          ) : (
            <Table striped highlightOnHover>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>ID</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Invoice Date</Table.Th>
                  <Table.Th>Due Date</Table.Th>
                  <Table.Th>Amount</Table.Th>
                  <Table.Th>QuickBooks ID</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {invoices.map((invoice) => (
                  <Table.Tr key={invoice.id}>
                    <Table.Td>{invoice.id}</Table.Td>
                    <Table.Td style={{ textTransform: 'capitalize' }}>
                      {invoice.invoice_type}
                    </Table.Td>
                    <Table.Td>{formatDate(invoice.invoice_date)}</Table.Td>
                    <Table.Td>{formatDate(invoice.due_date)}</Table.Td>
                    <Table.Td>
                      {formatCurrency(
                        invoice.amount_units,
                        invoice.amount_currency,
                      )}
                    </Table.Td>
                    <Table.Td>
                      {invoice.quickbooks_invoice_id ? (
                        qbEnvironment ? (
                          <Anchor
                            href={getQuickBooksInvoiceUrl(
                              invoice.quickbooks_invoice_id,
                            )}
                            target="_blank"
                            size="sm"
                          >
                            {invoice.quickbooks_invoice_id}
                          </Anchor>
                        ) : (
                          invoice.quickbooks_invoice_id
                        )
                      ) : (
                        <SyncInvoiceButton
                          invoiceId={invoice.id}
                          onSuccess={refetch}
                        />
                      )}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </Stack>
      </Box>
    </Card>
  );
}
