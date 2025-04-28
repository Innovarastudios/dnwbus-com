import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { AuthService, User } from "./server/interface";
import { AuthServiceFactory } from "./server/interface";
import { createServerClient } from "@supabase/ssr";
import { SupabaseClient } from "@supabase/supabase-js";
import { jwtDecode, JwtPayload } from "jwt-decode";
import { clientFromServerContext } from "../supabase/server";

export class SupabaseAuthServiceFactory implements AuthServiceFactory {
  async fromRequest(request: NextRequest, setResponse: (response: NextResponse) => void): Promise<AuthService> {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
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
    const {
      data: { session },
    } = await this.supabase.auth.getSession();
  
    if (!session) {
      return false;
    }
    return !!session.user;
  }

  async isAdmin(): Promise<boolean> {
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
    const {
      data: { session },
    } = await this.supabase.auth.getSession();
    
    if (!session) {
      return undefined;
    }

    return {
      email: session.user.email,
    };
  }

  async signOut(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw error;
    }
  }

  async signUp(email: string, password: string): Promise<void> {
    const {error} = await this.supabase.auth.signUp({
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