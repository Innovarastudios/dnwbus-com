import { useEffect, useState } from 'react';
import { getAuthClient } from '@/lib/auth/client';
import { AuthClient } from '@/lib/auth/client/interface';

declare global {
  interface Window {
    __STORYBOOK_AUTH_CLIENT_MOCK__?: AuthClient;
  }
}

export function useAuthClient() {
  const [authClient, setAuthClient] = useState<AuthClient | null>(null);

  useEffect(() => {
    // Check for Storybook mock
    if (
      typeof window !== 'undefined' &&
      window.__STORYBOOK_AUTH_CLIENT_MOCK__
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthClient(window.__STORYBOOK_AUTH_CLIENT_MOCK__);
      return;
    }

    getAuthClient().then((client) => {
      setAuthClient(client);
    });
  }, []);

  return authClient;
}
