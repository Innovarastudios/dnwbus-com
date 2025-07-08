'use client';

import { useEffect, useState } from 'react';
import { FaCheck, FaExternalLinkAlt, FaSync, FaTimes } from 'react-icons/fa';
import {
  Alert,
  Badge,
  Button,
  Container,
  Divider,
  Group,
  Paper,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';

interface QuickBooksStatus {
  connected: boolean;
  environment: string;
  companyId?: string;
  organizationId?: string;
}

export default function QuickBooksPage() {
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    success?: boolean;
    message?: string;
  } | null>(null);
  const [status, setStatus] = useState<QuickBooksStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [organizationId, setOrganizationId] = useState('');
  const [environment, setEnvironment] = useState<string>('sandbox');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/admin/quickbooks/status');
      const data = await response.json();
      setStatus(data);
      if (data.organizationId) {
        setOrganizationId(data.organizationId);
      }
      if (data.environment) {
        setEnvironment(data.environment);
      }
    } catch (error) {
      console.error('Failed to fetch QuickBooks status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOrganization = async () => {
    if (!organizationId.trim()) {
      notifications.show({
        title: 'Error',
        message: 'Please enter an organization ID',
        color: 'red',
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/admin/quickbooks/organization', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organizationId: organizationId.trim(),
          environment: environment,
        }),
      });

      if (response.ok) {
        notifications.show({
          title: 'Success',
          message: 'Organization ID saved successfully',
          color: 'green',
        });
        await fetchStatus();
      } else {
        const error = await response.json();
        notifications.show({
          title: 'Error',
          message: error.message || 'Failed to save organization ID',
          color: 'red',
        });
      }
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Network error occurred',
        color: 'red',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleConnect = async () => {
    if (!organizationId.trim()) {
      notifications.show({
        title: 'Error',
        message: 'Please set an organization ID first',
        color: 'red',
      });
      return;
    }

    // Open OAuth flow in a new window
    const width = 600;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    const authWindow = window.open(
      `/api/admin/quickbooks/auth?organizationId=${encodeURIComponent(organizationId)}`,
      'QuickBooks OAuth',
      `width=${width},height=${height},left=${left},top=${top}`,
    );

    // Poll for completion
    const pollInterval = setInterval(async () => {
      if (authWindow?.closed) {
        clearInterval(pollInterval);
        await fetchStatus();
      }
    }, 1000);
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect QuickBooks?')) {
      return;
    }

    try {
      const response = await fetch('/api/admin/quickbooks/disconnect', {
        method: 'POST',
      });

      if (response.ok) {
        notifications.show({
          title: 'Success',
          message: 'QuickBooks disconnected successfully',
          color: 'green',
        });
        await fetchStatus();
      } else {
        notifications.show({
          title: 'Error',
          message: 'Failed to disconnect QuickBooks',
          color: 'red',
        });
      }
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Network error occurred',
        color: 'red',
      });
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setSyncResult(null);

    try {
      const response = await fetch('/api/admin/quickbooks/sync', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        setSyncResult({
          success: true,
          message: data.message || 'Sync completed successfully',
        });
      } else {
        setSyncResult({ success: false, message: data.error || 'Sync failed' });
      }
    } catch {
      setSyncResult({ success: false, message: 'Network error occurred' });
    } finally {
      setSyncing(false);
    }
  };

  return (
    <Container size="md" py="xl">
      <Title order={2} mb="lg">
        QuickBooks Integration
      </Title>

      <Paper shadow="sm" p="md" radius="md">
        <Stack gap="md">
          {loading ? (
            <>
              <Skeleton height={40} />
              <Skeleton height={20} />
            </>
          ) : (
            <>
              {/* Organization Settings Section */}
              <Stack gap="sm">
                <Text size="lg" fw={500}>
                  Organization Settings
                </Text>
                <TextInput
                  label="Organization ID"
                  placeholder="Enter your organization ID"
                  value={organizationId}
                  onChange={(e) => setOrganizationId(e.currentTarget.value)}
                  disabled={status?.connected}
                />
                <Select
                  label="Environment"
                  value={environment}
                  onChange={(value) => setEnvironment(value || 'sandbox')}
                  disabled={status?.connected}
                  data={[
                    { value: 'sandbox', label: 'Sandbox (Testing)' },
                    { value: 'production', label: 'Production' },
                  ]}
                />
                {!status?.connected && (
                  <Button
                    onClick={handleSaveOrganization}
                    loading={saving}
                    disabled={saving || !organizationId.trim()}
                    fullWidth
                  >
                    Save Settings
                  </Button>
                )}
                <Text size="xs" c="dimmed">
                  Configure your organization ID and environment for QuickBooks
                  integration
                </Text>
              </Stack>

              <Divider />

              {/* Connection Status Section */}
              <Group justify="space-between">
                <Text size="lg" fw={500}>
                  Connection Status
                </Text>
                <Badge
                  size="lg"
                  color={status?.connected ? 'green' : 'red'}
                  leftSection={
                    status?.connected ? (
                      <FaCheck size={16} />
                    ) : (
                      <FaTimes size={16} />
                    )
                  }
                >
                  {status?.connected ? 'Connected' : 'Not Connected'}
                </Badge>
              </Group>

              {status && (
                <>
                  <Text c="dimmed" size="sm">
                    {status.connected
                      ? `QuickBooks is connected to ${status.environment === 'sandbox' ? 'sandbox' : 'production'} environment${status.companyId ? ` (Company ID: ${status.companyId})` : ''}.`
                      : organizationId
                        ? 'QuickBooks is not connected. Click "Connect to QuickBooks" to authorize.'
                        : 'Please set an organization ID before connecting to QuickBooks.'}
                  </Text>

                  {/* Action Buttons */}
                  {!status.connected && organizationId && (
                    <Button
                      leftSection={<FaExternalLinkAlt size={18} />}
                      onClick={handleConnect}
                      fullWidth
                    >
                      Connect to QuickBooks
                    </Button>
                  )}

                  {status.connected && (
                    <>
                      <Button
                        leftSection={<FaSync size={18} />}
                        onClick={handleSync}
                        loading={syncing}
                        disabled={syncing}
                        fullWidth
                      >
                        Sync All Customers to QuickBooks
                      </Button>

                      <Button
                        variant="outline"
                        color="red"
                        onClick={handleDisconnect}
                        fullWidth
                      >
                        Disconnect QuickBooks
                      </Button>

                      {syncResult && (
                        <Alert
                          color={syncResult.success ? 'green' : 'red'}
                          title={syncResult.success ? 'Success' : 'Error'}
                        >
                          {syncResult.message}
                        </Alert>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </Stack>
      </Paper>
    </Container>
  );
}
