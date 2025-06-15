import { useEffect, useState } from 'react';
import { getAuthClient } from '@/lib/auth/client';
import { AuthClient } from '@/lib/auth/client/interface';

export function useAuthClient() {
  const [authClient, setAuthClient] = useState<AuthClient | null>(null);

  useEffect(() => {
    getAuthClient().then((client) => {
      setAuthClient(client);
    });
  }, []);

  return authClient;
}
