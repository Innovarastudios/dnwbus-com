import { NextRequest, NextResponse } from 'next/server';
import { SignUpData } from '../shared';

export interface AuthServiceFactory {
  fromRequest: (
    request: NextRequest,
    setResponse: (response: NextResponse) => void,
  ) => Promise<AuthService>;
  fromServerContext: () => Promise<AuthService>;
}

export interface AuthService {
  isUserAuthenticated: () => Promise<boolean>;
  isAdmin: () => Promise<boolean>;
  getUser: () => Promise<User | undefined>;
  signOut: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, data: SignUpData) => Promise<void>;
}

export interface User {
  id: string;
  email?: string;
}
