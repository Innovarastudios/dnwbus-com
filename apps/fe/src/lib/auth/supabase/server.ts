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
    const response = await this.supabase.auth.getUser();
    return !response.error && !!response.data?.user;
  }

  async isAdmin(): Promise<boolean> {
    const userResponse = await this.supabase.auth.getUser();
    if (userResponse.error || !userResponse.data?.user) {
      return false;
    }

    const sessionResponse = await this.supabase.auth.getSession();
    if (sessionResponse.error || !sessionResponse.data?.session) {
      return false;
    }

    try {
      const jwt: JwtPayload & {
        user_role?: 'admin';
      } = jwtDecode(sessionResponse.data.session.access_token);

      return jwt.user_role === 'admin';
    } catch {
      return false;
    }
  }

  async getUser(): Promise<User | undefined> {
    const response = await this.supabase.auth.getUser();
    
    // Check if there's an error or no user data
    if (!response.data?.user) {
      return undefined;
    }

    return {
      email: response.data.user.email,
      id: response.data.user.id,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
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
      throw new Error(error.message);
    }
  }

  async signIn(email: string, password: string): Promise<void> {
    const { error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
  }
}
