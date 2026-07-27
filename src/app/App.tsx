import { AuthGate } from '@/features/auth/AuthGate';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';

function SessionSummary() {
  const auth = useAuth();
  if (auth.status !== 'ready') {
    return null;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface-muted">
      <header className="border-b border-border-subtle bg-surface px-6 py-4">
        <h1 className="text-lg font-semibold text-slate-900">NovaBoard</h1>
      </header>
      <main className="flex flex-1 items-center justify-center px-4">
        <div className="max-w-md text-center">
          <p className="text-sm text-slate-500">
            Signed in as guest{' '}
            <span className="font-mono text-slate-700">{auth.session.user.id.slice(0, 8)}</span>
          </p>
          <p className="mt-2 text-sm text-slate-400">The task board is coming in the next milestone.</p>
        </div>
      </main>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <SessionSummary />
      </AuthGate>
    </AuthProvider>
  );
}
