import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// The publishable key is designed to be public: Row Level Security in the database
// decides what each visitor can read or write. Never put the secret/service key here.
const DIRECT = import.meta.env.VITE_SUPABASE_URL ?? 'https://rimsuaeqnxntgfmbicyb.supabase.co';
// On the live site (and Cloudflare previews), talk to Supabase through margdisha.com/sb (functions/sb), because
// some Indian ISPs block *.supabase.co. Local development and prerendering use Supabase directly.
const URL =
  typeof window !== 'undefined' && !/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)
    ? `${window.location.origin}/sb`
    : DIRECT;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_DsgrdpIRi7RHuOwtqi6RWw_vC7uRw91';

export const supabase: SupabaseClient | null = (() => {
  try {
    return createClient(URL, KEY, {
      // Same storage key as before the proxy, so people who are already logged in stay logged in.
      auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'sb-rimsuaeqnxntgfmbicyb-auth-token' },
    });
  } catch {
    return null; // e.g. storage blocked in a sandboxed preview
  }
})();
