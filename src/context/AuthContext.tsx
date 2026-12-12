import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import * as auth from '../data/authService';
import type { User } from '../types';
import { AuthContext } from './authContextValue';

/** Mantiene la sesión del usuario disponible en toda la app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => auth.getCurrentUser());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    auth.ensureSeedUsers().finally(() => setReady(true));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const u = await auth.login(email, password);
    setUser(u);
    return u;
  }, []);

  const register = useCallback(async (input: auth.RegisterInput) => {
    const u = await auth.register(input);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    auth.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (data: Pick<User, 'name' | 'phone' | 'address'>) => {
      if (!user) throw new auth.AuthError('No hay sesión activa.');
      const u = await auth.updateProfile(user.id, data);
      setUser(u);
      return u;
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, ready, login, register, logout, updateProfile }),
    [user, ready, login, register, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
