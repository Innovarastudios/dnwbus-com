import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { config } from '@/lib/config';

export async function checkAuthInMiddleware(
  request: NextRequest,
  response: NextResponse,
): Promise<boolean> {
  const supabase = createServerClient(
    config.supabase.url,
    config.supabase.anonKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error) {
      console.error('Auth check error:', error.message);
      return false;
    }

    return !!user;
  } catch (error) {
    console.error('Unexpected auth check error:', error);
    return false;
  }
}
