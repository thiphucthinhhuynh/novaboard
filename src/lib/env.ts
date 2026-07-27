import { z } from 'zod';

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;

export type EnvResult = { success: true; data: Env } | { success: false; message: string };

/**
 * Validates Vite's env object against the schema instead of asserting types,
 * so a misconfigured .env produces a readable in-app error state instead of
 * a runtime crash deep inside the Supabase client.
 */
export function validateEnv(source: Record<string, unknown> = import.meta.env): EnvResult {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    return {
      success: false,
      message:
        'Missing or invalid Supabase environment variables. Copy .env.example to .env and fill in your project values.',
    };
  }
  return { success: true, data: result.data };
}
