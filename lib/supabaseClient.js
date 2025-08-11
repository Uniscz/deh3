import { createClient } from '@supabase/supabase-js';

/** Lazy client to avoid SSR build errors */
let _client = null;

export function getSupabase() {
  if (typeof window === 'undefined') return null; // only in browser
  if (_client) return _client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  _client = createClient(url, key);
  return _client;
}
