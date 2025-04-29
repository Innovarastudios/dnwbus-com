'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getAuthClient } from '@/lib/auth/client';

export const LogoutButton = () => {
  const router = useRouter();

  const logout = useCallback(async () => {
    const authClient = await getAuthClient();
    await authClient.signOut();
    router.push('/');
  }, [router]);

  return (
    <button
      className="py-2 px-4 rounded-md no-underline bg-btn-background hover:bg-btn-background-hover"
      onClick={logout}
    >
      Logout
    </button>
  );
};
