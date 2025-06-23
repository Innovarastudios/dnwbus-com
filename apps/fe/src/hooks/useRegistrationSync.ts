import { useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { notifications } from '@mantine/notifications';

interface RegistrationSyncData {
  parentInfo: {
    prefix: string;
    first_name: string;
    last_name: string;
    email: string;
    phone_number: string;
    address: string;
    address_components: {
      addressLine1: string;
      addressLine2: string;
      city: string;
      state: string;
      zip: string;
      country: string;
      latitude: number;
      longitude: number;
    } | null;
  };
  students: Array<{
    name: string;
    age?: number;
    grade?: string;
    school_id?: number;
    route_option_id?: number;
    door_to_door_selected?: boolean;
    door_to_door_pickup_address?: string;
  }>;
  doorToDoorSettings?: Record<number, boolean>;
  hasAgreedToTerms?: boolean;
  hasAcknowledgedPaymentPolicy?: boolean;
  schoolYear?: number;
}

export function useRegistrationSync() {
  const router = useRouter();
  const isSyncingRef = useRef(false);

  const syncRegistrationData = useCallback(
    async (data: RegistrationSyncData) => {
      // Prevent concurrent syncs
      if (isSyncingRef.current) {
        console.log('Sync already in progress, skipping...');
        return { success: false, error: 'Sync already in progress' };
      }

      isSyncingRef.current = true;

      try {
        const response = await fetch('/api/registration/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...data,
            schoolYear: data.schoolYear || 2025,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || 'Failed to sync registration data');
        }

        const result = await response.json();

        // Save to localStorage as backup
        localStorage.setItem(
          'registration-backup',
          JSON.stringify({
            data,
            timestamp: new Date().toISOString(),
            synced: true,
          }),
        );

        return { success: true, data: result };
      } catch (error) {
        console.error('Failed to sync registration data:', error);

        // Save to localStorage as backup even on failure
        localStorage.setItem(
          'registration-backup',
          JSON.stringify({
            data,
            timestamp: new Date().toISOString(),
            synced: false,
          }),
        );

        // Show user-friendly error notification
        notifications.show({
          title: 'Save Error',
          message:
            "Your progress has been saved locally. We'll try to sync again when you continue.",
          color: 'yellow',
        });

        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        };
      } finally {
        isSyncingRef.current = false;
      }
    },
    [],
  );

  const syncAndNavigate = useCallback(
    async (data: RegistrationSyncData, nextPath: string) => {
      const result = await syncRegistrationData(data);

      // Navigate regardless of sync result
      // This ensures users can continue even if sync fails
      router.push(nextPath, { scroll: false });

      return result;
    },
    [syncRegistrationData, router],
  );

  return {
    syncRegistrationData,
    syncAndNavigate,
  };
}
