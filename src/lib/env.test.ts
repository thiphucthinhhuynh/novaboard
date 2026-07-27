import { describe, expect, it } from 'vitest';

import { validateEnv } from '@/lib/env';

describe('validateEnv', () => {
  it('accepts a valid Supabase URL and anon key', () => {
    const result = validateEnv({
      VITE_SUPABASE_URL: 'https://example.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'anon-key',
    });

    expect(result).toEqual({
      success: true,
      data: {
        VITE_SUPABASE_URL: 'https://example.supabase.co',
        VITE_SUPABASE_ANON_KEY: 'anon-key',
      },
    });
  });

  it('rejects a missing anon key with a readable message', () => {
    const result = validateEnv({
      VITE_SUPABASE_URL: 'https://example.supabase.co',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toMatch(/\.env/);
    }
  });

  it('rejects a non-URL value for the Supabase URL', () => {
    const result = validateEnv({
      VITE_SUPABASE_URL: 'not-a-url',
      VITE_SUPABASE_ANON_KEY: 'anon-key',
    });

    expect(result.success).toBe(false);
  });
});
