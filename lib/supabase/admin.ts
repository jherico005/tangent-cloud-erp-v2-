import { createClient as createSupabaseClient } from '@supabase/supabase-js';

// SERVICE ROLE client — bypasses RLS entirely. Only import this inside
// Route Handlers / Server Actions that never render to the client bundle.
// Typical use: the signup trigger fallback, admin user management, batch jobs.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY on the server.');
  }

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
