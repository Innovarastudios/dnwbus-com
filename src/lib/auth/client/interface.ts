import { SignUpData } from '../shared';

export interface AuthClient {
  isUserAuthenticated: () => Promise<boolean>;
  isAdmin: () => Promise<boolean>;
  getUser: () => Promise<User | undefined>;
  signOut: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, data: SignUpData) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
}

export interface User {
  email?: string;
  name?: string;
}
