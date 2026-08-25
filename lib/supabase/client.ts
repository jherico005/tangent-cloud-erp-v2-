import { createBrowserClient } from '@supabase/ssr';

// Used inside client components ("use client"). Reads NEXT_PUBLIC_ vars,
// which is the one env var mistake that breaks everything silently on
// Vercel if the prefix is missing — so we fail loudly here instead.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Missing NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY. ' +
        'Set them in Vercel → Project Settings → Environment Variables, then redeploy.'
    );
  }

  return createBrowserClient(url, anonKey);
}
