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
  Modal,
  Paper,
  Progress,
  ScrollArea,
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

interface SyncProgress {
  total: number;
  completed: number;
  failed: number;
  skipped: number;
  inProgress: boolean;
  currentProfile: string | null;
  cancelled: boolean;
}

interface SyncResult {
  profileId: string;
  status: 'success' | 'duplicate' | 'error' | 'skipped';
  displayName: string;
  message: string;
  customerId?: string;
  duplicateData?: {
    originalName: string;
    email: string;
  };
}

export default function QuickBooksPage() {
  const [syncResult, setSyncResult] = useState<{
    success?: boolean;
    message?: string;
    duplicates?: Array<{
      profileId: string;
      originalName: string;
      email: string;
    }>;
  } | null>(null);
  const [status, setStatus] = useState<QuickBooksStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [organizationId, setOrganizationId] = useState('');
  const [environment, setEnvironment] = useState<string>('sandbox');
  const [saving, setSaving] = useState(false);
  const [customers, setCustomers] = useState<
    Array<{
      id: string;
      displayName: string;
      email?: string;
      phone?: string;
      createdTime?: string;
    }>
  >([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [showDuplicatesModal, setShowDuplicatesModal] = useState(false);
  const [duplicateResolutions, setDuplicateResolutions] = useState<
    Record<string, string>
  >({});
  const [progress, setProgress] = useState<SyncProgress>({
    total: 0,
    completed: 0,
    failed: 0,
    skipped: 0,
    inProgress: false,
    currentProfile: null,
    cancelled: false,
  });
  const [syncResults, setSyncResults] = useState<SyncResult[]>([]);
  const [duplicates, setDuplicates] = useState<SyncResult[]>([]);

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

  const handleRefreshToken = async () => {
    try {
      const response = await fetch('/api/admin/quickbooks/refresh', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        notifications.show({
          title: 'Success',
          message: data.message,
          color: 'green',
        });
        await fetchStatus();
      } else {
        notifications.show({
          title: 'Error',
          message: data.error || 'Failed to refresh token',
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

  const handleReset = async () => {
    if (
      !confirm(
        'This will clear all QuickBooks customer IDs from your database. You will need to sync again. Continue?',
      )
    ) {
      return;
    }

    try {
      const response = await fetch('/api/admin/quickbooks/reset', {
        method: 'POST',
      });

      const data = await response.json();

      if (response.ok) {
        notifications.show({
          title: 'Success',
          message: data.message,
          color: 'green',
        });
      } else {
        notifications.show({
          title: 'Error',
          message: data.error || 'Failed to reset',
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

  const fetchCustomers = async () => {
    setLoadingCustomers(true);
    try {
      const response = await fetch('/api/admin/quickbooks/customers');
      const data = await response.json();

      if (response.ok) {
        setCustomers(data.customers || []);
        notifications.show({
          title: 'Success',
          message: `Found ${data.count} customers in QuickBooks (Company: ${data.companyId})`,
          color: 'blue',
        });
      } else {
        notifications.show({
          title: 'Error',
          message: data.error || 'Failed to fetch customers',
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
      setLoadingCustomers(false);
    }
  };

  const checkSyncStatus = async () => {
    try {
      const response = await fetch('/api/admin/quickbooks/check');
      const data = await response.json();

      if (response.ok) {
        notifications.show({
          title: 'Sync Status',
          message: `${data.profilesWithQbId} profiles synced, ${data.profilesWithoutQbId} not synced (Total: ${data.totalProfiles})`,
          color: 'blue',
        });

        if (data.examples.length > 0) {
          console.log('Example synced profiles:', data.examples);
        }
      }
    } catch {
      notifications.show({
        title: 'Error',
        message: 'Failed to check sync status',
        color: 'red',
      });
    }
  };

  const handleResolveDuplicates = async () => {
    const resolutions = Object.entries(duplicateResolutions).map(
      ([profileId, newName]) => ({
        profileId,
        newName,
      }),
    );

    try {
      const response = await fetch('/api/admin/quickbooks/resolve-duplicates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolutions }),
      });

      const data = await response.json();

      if (response.ok) {
        notifications.show({
          title: 'Success',
          message: data.message,
          color: 'green',
        });
        setShowDuplicatesModal(false);
        // Clear the sync result
        setSyncResult(null);
      } else {
        notifications.show({
          title: 'Error',
          message: data.error || 'Failed to resolve duplicates',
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
    // Reset state
    setProgress({
      total: 0,
      completed: 0,
      failed: 0,
      skipped: 0,
      inProgress: true,
      currentProfile: null,
      cancelled: false,
    });
    setSyncResults([]);
    setDuplicates([]);
    setSyncResult(null);

    try {
      // 1. Fetch unsynced profiles
      const response = await fetch('/api/admin/quickbooks/profiles');
      if (!response.ok) {
        throw new Error('Failed to fetch profiles');
      }

      const { profiles, count } = await response.json();

      if (count === 0) {
        notifications.show({
          title: 'Info',
          message: 'No profiles to sync',
          color: 'blue',
        });
        setProgress((prev) => ({ ...prev, inProgress: false }));
        return;
      }

      setProgress((prev) => ({ ...prev, total: count }));

      // 2. Iterate through profiles
      for (const profile of profiles) {
        // Check for cancellation - read from state
        const currentProgress = progress;
        if (currentProgress.cancelled) {
          notifications.show({
            title: 'Cancelled',
            message: 'Sync cancelled by user',
            color: 'orange',
          });
          break;
        }

        // Update current profile
        setProgress((prev) => ({
          ...prev,
          currentProfile: profile.displayName,
        }));

        // Sync single profile
        try {
          const syncResponse = await fetch('/api/admin/quickbooks/sync-one', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ profileId: profile.id }),
          });

          const result = await syncResponse.json();

          // Handle different result types
          if (result.success) {
            // Success
            setProgress((prev) => ({ ...prev, completed: prev.completed + 1 }));
            setSyncResults((prev) => [
              ...prev,
              {
                profileId: profile.id,
                status: 'success',
                displayName: result.displayName,
                message: result.message,
                customerId: result.customerId,
              },
            ]);
          } else if (result.error === 'duplicate') {
            // Duplicate - accumulate for later
            setDuplicates((prev) => [
              ...prev,
              {
                profileId: profile.id,
                status: 'duplicate',
                displayName: result.originalName,
                message: result.message,
                duplicateData: {
                  originalName: result.originalName,
                  email: result.email,
                },
              },
            ]);
          } else if (result.error === 'token_expired') {
            // Token expired - stop sync
            notifications.show({
              title: 'Token Expired',
              message:
                'Access token expired. Click "Refresh Access Token" and try again.',
              color: 'red',
              autoClose: false,
            });
            setProgress((prev) => ({ ...prev, inProgress: false }));
            return;
          } else {
            // Other error
            setProgress((prev) => ({ ...prev, failed: prev.failed + 1 }));
            setSyncResults((prev) => [
              ...prev,
              {
                profileId: profile.id,
                status: 'error',
                displayName: profile.displayName,
                message: result.message,
              },
            ]);
          }
        } catch (error) {
          // Network error
          setProgress((prev) => ({ ...prev, failed: prev.failed + 1 }));
          setSyncResults((prev) => [
            ...prev,
            {
              profileId: profile.id,
              status: 'error',
              displayName: profile.displayName,
              message: error instanceof Error ? error.message : 'Network error',
            },
          ]);
        }

        // Small delay to prevent rate limiting
        await new Promise((resolve) => setTimeout(resolve, 200));
      }

      // 3. Show completion
      setProgress((prev) => ({
        ...prev,
        inProgress: false,
        currentProfile: null,
      }));

      const successCount = syncResults.filter(
        (r) => r.status === 'success',
      ).length;
      const failedCount = syncResults.filter(
        (r) => r.status === 'error',
      ).length;

      notifications.show({
        title: 'Sync Complete',
        message: `${successCount} synced, ${failedCount} failed, ${duplicates.length} duplicates`,
        color: failedCount > 0 ? 'orange' : 'green',
      });

      // 4. Show duplicates modal if any
      if (duplicates.length > 0) {
        const initialResolutions: Record<string, string> = {};
        duplicates.forEach((dup) => {
          if (dup.duplicateData) {
            initialResolutions[dup.profileId] =
              `${dup.duplicateData.originalName} (${dup.duplicateData.email})`;
          }
        });
        setDuplicateResolutions(initialResolutions);

        // Update syncResult for modal compatibility
        setSyncResult({
          success: true,
          duplicates: duplicates.map((d) => ({
            profileId: d.profileId,
            originalName: d.duplicateData?.originalName || '',
            email: d.duplicateData?.email || '',
          })),
        });

        setShowDuplicatesModal(true);
      }
    } catch (error) {
      notifications.show({
        title: 'Error',
        message:
          error instanceof Error ? error.message : 'Failed to start sync',
        color: 'red',
      });
      setProgress((prev) => ({ ...prev, inProgress: false }));
    }
  };

  const handleCancelSync = () => {
    setProgress((prev) => ({ ...prev, cancelled: true }));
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
                      {/* Sync Controls */}
                      {!progress.inProgress ? (
                        <Button
                          leftSection={<FaSync size={18} />}
                          onClick={handleSync}
                          fullWidth
                        >
                          Sync Customers to QuickBooks
                        </Button>
                      ) : (
                        <Button
                          color="red"
                          variant="outline"
                          onClick={handleCancelSync}
                          fullWidth
                        >
                          Cancel Sync
                        </Button>
                      )}

                      {/* Progress Display */}
                      {progress.total > 0 && (
                        <Paper withBorder p="md">
                          <Stack gap="sm">
                            <Group justify="space-between">
                              <Text size="sm" fw={500}>
                                Sync Progress
                              </Text>
                              <Text size="sm" c="dimmed">
                                {progress.completed + progress.failed} /{' '}
                                {progress.total}
                              </Text>
                            </Group>

                            <Progress
                              value={
                                ((progress.completed + progress.failed) /
                                  progress.total) *
                                100
                              }
                              color={progress.failed > 0 ? 'orange' : 'blue'}
                              size="lg"
                            />

                            {progress.currentProfile && (
                              <Text size="xs" c="dimmed">
                                Syncing: {progress.currentProfile}
                              </Text>
                            )}

                            <Group gap="xs">
                              <Badge color="green" size="sm">
                                {progress.completed} synced
                              </Badge>
                              <Badge color="red" size="sm">
                                {progress.failed} failed
                              </Badge>
                              {duplicates.length > 0 && (
                                <Badge color="yellow" size="sm">
                                  {duplicates.length} duplicates
                                </Badge>
                              )}
                            </Group>
                          </Stack>
                        </Paper>
                      )}

                      {/* Results Panel */}
                      {syncResults.length > 0 && (
                        <Paper withBorder p="md">
                          <Text size="sm" fw={500} mb="xs">
                            Sync Results
                          </Text>
                          <ScrollArea h={200}>
                            <Stack gap="xs">
                              {syncResults.map((result) => (
                                <Group
                                  key={result.profileId}
                                  justify="space-between"
                                >
                                  <Text size="sm">{result.displayName}</Text>
                                  <Badge
                                    color={
                                      result.status === 'success'
                                        ? 'green'
                                        : 'red'
                                    }
                                    size="sm"
                                  >
                                    {result.status}
                                  </Badge>
                                </Group>
                              ))}
                            </Stack>
                          </ScrollArea>
                        </Paper>
                      )}

                      <Button
                        variant="light"
                        onClick={fetchCustomers}
                        loading={loadingCustomers}
                        disabled={loadingCustomers}
                        fullWidth
                      >
                        Check Customers in QuickBooks
                      </Button>

                      <Button
                        variant="subtle"
                        color="blue"
                        onClick={checkSyncStatus}
                        fullWidth
                      >
                        Check Sync Status
                      </Button>

                      <Button
                        variant="subtle"
                        color="green"
                        onClick={handleRefreshToken}
                        fullWidth
                      >
                        Refresh Access Token
                      </Button>

                      <Button
                        variant="subtle"
                        color="orange"
                        onClick={handleReset}
                        fullWidth
                      >
                        Reset Sync Status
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

                      {customers.length > 0 && (
                        <div>
                          <Text size="sm" fw={500} mb="xs">
                            Recent QuickBooks Customers:
                          </Text>
                          <Stack gap="xs">
                            {customers.slice(0, 5).map((customer) => (
                              <Paper key={customer.id} p="xs" withBorder>
                                <Text size="sm">{customer.displayName}</Text>
                                <Text size="xs" c="dimmed">
                                  {customer.email || 'No email'} | ID:{' '}
                                  {customer.id}
                                </Text>
                              </Paper>
                            ))}
                            {customers.length > 5 && (
                              <Text size="xs" c="dimmed" ta="center">
                                ...and {customers.length - 5} more
                              </Text>
                            )}
                          </Stack>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </Stack>
      </Paper>

      <Modal
        opened={showDuplicatesModal}
        onClose={() => setShowDuplicatesModal(false)}
        title="Resolve Duplicate Names"
        size="lg"
      >
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            The following customers already exist in QuickBooks with the same
            name. Please provide unique names for each duplicate you want to
            create.
          </Text>

          {syncResult?.duplicates?.map((dup) => (
            <div key={dup.profileId}>
              <Text size="sm" fw={500} mb="xs">
                {dup.originalName} ({dup.email})
              </Text>
              <TextInput
                placeholder="Enter a unique name for this customer"
                value={duplicateResolutions[dup.profileId] || ''}
                onChange={(e) =>
                  setDuplicateResolutions({
                    ...duplicateResolutions,
                    [dup.profileId]: e.currentTarget.value,
                  })
                }
              />
            </div>
          ))}

          <Group justify="flex-end" mt="md">
            <Button
              variant="outline"
              onClick={() => setShowDuplicatesModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleResolveDuplicates}
              disabled={Object.values(duplicateResolutions).some(
                (name) => !name.trim(),
              )}
            >
              Create with New Names
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Container>
  );
}
