import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only create the client if both values are present and valid
export const supabase =
  supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('https://')
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
