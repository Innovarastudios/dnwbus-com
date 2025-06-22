import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { SupabaseClient } from '@supabase/supabase-js';
import { jwtDecode, JwtPayload } from 'jwt-decode';
import {
  AuthService,
  AuthServiceFactory,
  User,
} from '@/lib/auth/server/interface';
import { config } from '@/lib/config';
import { clientFromServerContext } from '@/lib/supabase/server';

export class SupabaseAuthServiceFactory implements AuthServiceFactory {
  async fromRequest(
    request: NextRequest,
    setResponse: (response: NextResponse) => void,
  ): Promise<AuthService> {
    const supabase = createServerClient(
      config.supabase.url,
      config.supabase.anonKey,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value),
            );
            // override pending response
            const newResponse = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              newResponse.cookies.set(name, value, options),
            );
            setResponse(newResponse);
          },
        },
      },
    );

    return new SupabaseAuthService(supabase);
  }

  async fromServerContext(): Promise<AuthService> {
    const supabase = await clientFromServerContext();
    return new SupabaseAuthService(supabase);
  }
}

class SupabaseAuthService implements AuthService {
  constructor(private supabase: SupabaseClient) {}

  async isUserAuthenticated(): Promise<boolean> {
    const { data, error } = await this.supabase.auth.getUser();
    if (error) {
      throw error;
    }
    return !!data.user;
  }

  async isAdmin(): Promise<boolean> {
    const { data: userData, error } = await this.supabase.auth.getUser();
    if (error || !userData.user) {
      return false;
    }

    const {
      data: { session },
    } = await this.supabase.auth.getSession();

    if (!session) {
      return false;
    }

    const jwt: JwtPayload & {
      user_role?: 'admin';
    } = jwtDecode(session.access_token);

    return jwt.user_role === 'admin';
  }

  async getUser(): Promise<User | undefined> {
    const { data, error } = await this.supabase.auth.getUser();
    if (error) {
      throw error;
    }

    if (!data.user) {
      return undefined;
    }

    return {
      email: data.user.email,
      id: data.user.id,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw error;
    }
  }

  async signUp(email: string, password: string): Promise<void> {
    const { error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${process.env.NEXT_PUBLIC_URL}/auth/callback`,
      },
    });
    if (error) {
      throw error;
    }
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      throw error;
    }
  }
}
