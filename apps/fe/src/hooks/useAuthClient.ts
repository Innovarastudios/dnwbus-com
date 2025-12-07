import { useEffect, useState } from 'react';
import { getAuthClient } from '@/lib/auth/client';
import { AuthClient } from '@/lib/auth/client/interface';

export function useAuthClient() {
  const [authClient, setAuthClient] = useState<AuthClient | null>(null);

  useEffect(() => {
    // Check for Storybook mock
    if (typeof window !== 'undefined' && (window as any).__STORYBOOK_AUTH_CLIENT_MOCK__) {
      setAuthClient((window as any).__STORYBOOK_AUTH_CLIENT_MOCK__);
      return;
    }

    getAuthClient().then((client) => {
      setAuthClient(client);
    });
  }, []);

  return authClient;
}
