import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService, type AuthUser } from '../services';

interface AuthState {
  user: AuthUser | null;
  login: (username: string, password: string) => Promise<AuthUser | null>;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: async (username, password) => {
        const user = await authService.login(username, password);
        if (user) set({ user });
        return user;
      },
      logout: () => set({ user: null }),
    }),
    // v1 added roles: sessions saved before that must sign in again
    { name: 'royal-hr-auth', version: 1, migrate: () => ({ user: null }) as unknown as AuthState },
  ),
);
