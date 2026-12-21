import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthUser {
  name: string;
  email: string;
}

interface AuthState {
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

/**
 * Mock authentication — the app has a single role, so there is no permission model.
 * TODO(api): replace with the real login endpoint and token handling.
 */
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: async (email, password) => {
        await new Promise((r) => setTimeout(r, 600));
        if (!email || !password) return false;
        set({ user: { name: 'HR Admin', email } });
        return true;
      },
      logout: () => set({ user: null }),
    }),
    { name: 'royal-hr-auth' },
  ),
);
