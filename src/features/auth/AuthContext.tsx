import { createContext, useContext, type ReactNode } from 'react';

import { useGuestSession, type GuestSession } from '@/features/auth/useGuestSession';

const AuthContext = createContext<GuestSession | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useGuestSession();
  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components -- context + accessor hook live together intentionally
export function useAuth(): GuestSession {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
