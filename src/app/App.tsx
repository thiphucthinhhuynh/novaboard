import { AuthGate } from '@/features/auth/AuthGate';
import { AuthProvider } from '@/features/auth/AuthContext';
import { Board } from '@/features/board/Board';

export function App() {
  return (
    <AuthProvider>
      <AuthGate>
        <Board />
      </AuthGate>
    </AuthProvider>
  );
}
