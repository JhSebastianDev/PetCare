import { createContext, useContext } from 'react';
import type { RegisterInput } from '../data/authService';
import type { User } from '../types';

export interface AuthContextValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
  updateProfile: (data: Pick<User, 'name' | 'phone' | 'address'>) => Promise<User>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/** Acceso a la sesión desde cualquier componente. */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  return ctx;
}
