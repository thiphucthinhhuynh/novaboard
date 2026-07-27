import type { ReactNode } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

import { useAuth } from '@/features/auth/AuthContext';

/**
 * Blocks rendering of its children until a guest session is ready,
 * showing a loading or retryable error state in the meantime.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const auth = useAuth();

  if (auth.status === 'loading') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface-muted">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <Loader2 className="size-6 animate-spin text-accent" aria-hidden="true" />
          <p className="text-sm">Setting up your guest session…</p>
        </div>
      </div>
    );
  }

  if (auth.status === 'error') {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface-muted px-4">
        <div className="w-full max-w-sm rounded-xl border border-border-subtle bg-surface p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto size-6 text-red-500" aria-hidden="true" />
          <h1 className="mt-3 text-base font-semibold text-slate-900">Couldn't start your session</h1>
          <p className="mt-1 text-sm text-slate-500">{auth.message}</p>
          <button
            type="button"
            onClick={auth.retry}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
