import { JwtPayload, User as SupabaseUser } from '@supabase/supabase-js';
import { jwtDecode } from 'jwt-decode';
import { AuthClient, User } from '@/lib/auth/client/interface';
import { SignUpData } from '@/lib/auth/shared';
import { getOrCreateClient } from '@/lib/supabase/client';

export class SupabaseAuthClient implements AuthClient {
  private supabase = getOrCreateClient();

  isUserAuthenticated = async () => {
    const { data, error } = await this.supabase.auth.getUser();
    if (error) {
      // Don't log error to avoid serialization issues
      return false;
    }
    return !!data.user;
  };

  isAdmin = async () => {
    const { data } = await this.supabase.auth.getSession();
    const { session } = data;

    if (session) {
      const jwt: JwtPayload & {
        user_role?: 'admin';
      } = jwtDecode(session.access_token);

      return jwt.user_role === 'admin';
    }

    return false;
  };

  async getUser(): Promise<(SupabaseUser & User) | undefined> {
    const { data, error } = await this.supabase.auth.getUser();
    if (error) {
      // Don't log error to avoid serialization issues
      return undefined;
    }
    if (data.user) {
      return {
        ...data.user,
        name: data.user.email,
      };
    }
    return undefined;
  }

  signOut = async () => {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      throw error;
    }
  };

  signIn = async (email: string, password: string) => {
    const { error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      throw error;
    }
  };

  signUp = async (email: string, password: string, data: SignUpData) => {
    const { error } = await this.supabase.auth.signUp({
      email,
      password,
      options: {
        data,
      },
    });

    if (error) {
      throw error;
    }
  };

  forgotPassword = async (email: string) => {
    const { error } = await this.supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    });

    if (error) {
      throw error;
    }
  };

  updatePassword = async (password: string) => {
    const { error } = await this.supabase.auth.updateUser({ password });
    if (error) {
      throw error;
    }
  };
}
