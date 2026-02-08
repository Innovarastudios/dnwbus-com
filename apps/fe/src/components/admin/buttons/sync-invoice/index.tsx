import React, { useState } from 'react';
import { TbRefresh } from 'react-icons/tb';
import { ActionIcon, Button } from '@mantine/core';
import { notifications } from '@mantine/notifications';

export interface SyncInvoiceButtonProps {
  invoiceId: number;
  onSuccess?: () => void;
  hideText?: boolean;
}

export const SyncInvoiceButton: React.FC<SyncInvoiceButtonProps> = ({
  invoiceId,
  onSuccess,
  hideText = false,
}) => {
  const [loading, setLoading] = useState(false);

  const handleSync = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/quickbooks/invoices/sync-one', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ invoiceId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to sync invoice');
      }

      notifications.show({
        title: 'Invoice synced',
        message: data.message,
        color: 'green',
      });

      onSuccess?.();
    } catch (error) {
      notifications.show({
        title: 'Sync failed',
        message:
          error instanceof Error ? error.message : 'Failed to sync invoice',
        color: 'red',
      });
    } finally {
      setLoading(false);
    }
  };

  if (hideText) {
    return (
      <ActionIcon
        variant="subtle"
        color="blue"
        onClick={handleSync}
        disabled={loading}
        loading={loading}
        title="Sync to QuickBooks"
      >
        <TbRefresh size={18} />
      </ActionIcon>
    );
  }

  return (
    <Button
      variant="light"
      color="blue"
      size="compact-sm"
      onClick={handleSync}
      disabled={loading}
      loading={loading}
      leftSection={<TbRefresh size={14} />}
    >
      Sync
    </Button>
  );
};
