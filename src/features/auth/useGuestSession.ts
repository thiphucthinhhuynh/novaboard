import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase/client';

export type GuestSessionState =
  | { status: 'loading' }
  | { status: 'ready'; session: Session }
  | { status: 'error'; message: string };

export type GuestSession = GuestSessionState & { retry: () => void };

function toErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Failed to start a guest session.';
}

/**
 * Restores an existing guest session or creates a new anonymous one.
 * Anonymous sign-in must be enabled in the Supabase project's Auth
 * settings for signInAnonymously() to succeed.
 */
export function useGuestSession(): GuestSession {
  const [state, setState] = useState<GuestSessionState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const supabase = getSupabaseClient();
        const { data: existing, error: getSessionError } = await supabase.auth.getSession();
        if (getSessionError) {
          throw getSessionError;
        }

        if (existing.session) {
          if (!cancelled) setState({ status: 'ready', session: existing.session });
          return;
        }

        const { data: signedIn, error: signInError } = await supabase.auth.signInAnonymously();
        if (signInError) {
          throw signInError;
        }
        if (!signedIn.session) {
          throw new Error('No session was returned from anonymous sign-in.');
        }

        if (!cancelled) setState({ status: 'ready', session: signedIn.session });
      } catch (error) {
        if (!cancelled) setState({ status: 'error', message: toErrorMessage(error) });
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    let supabase;
    try {
      supabase = getSupabaseClient();
    } catch {
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setState({ status: 'ready', session });
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  return { ...state, retry };
}
