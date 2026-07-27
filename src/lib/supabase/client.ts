import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { validateEnv } from '@/lib/env';

let cachedClient: SupabaseClient | null = null;

/**
 * Lazily creates a single Supabase client instance. Deferring env
 * validation to call time (instead of at module load) lets the auth
 * feature surface a friendly error state instead of a blank-screen crash
 * when .env is missing or misconfigured.
 */
export function getSupabaseClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const envResult = validateEnv();
  if (!envResult.success) {
    throw new Error(envResult.message);
  }

  cachedClient = createClient(envResult.data.VITE_SUPABASE_URL, envResult.data.VITE_SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  return cachedClient;
}
