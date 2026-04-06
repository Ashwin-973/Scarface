import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// Detect if Supabase is configured
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const IS_CONFIGURED = !!(SUPABASE_URL && SUPABASE_KEY && SUPABASE_URL.startsWith('https://'));

// Dynamically import supabase only if env vars are present
let supabasePromise = null;
if (IS_CONFIGURED) {
  supabasePromise = import('../services/supabaseClient').then(m => m.supabase);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If Supabase isn't configured, resolve immediately (demo mode)
    if (!IS_CONFIGURED) {
      setLoading(false);
      return;
    }

    supabasePromise.then((sb) => {
      sb.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
        setLoading(false);
      });

      const { data: { subscription } } = sb.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });

      return () => subscription.unsubscribe();
    });
  }, []);

  const signUp = async (email, password, username) => {
    if (!IS_CONFIGURED) return { data: null, error: { message: 'Supabase not configured.' } };
    const sb = await supabasePromise;
    return sb.auth.signUp({ email, password, options: { data: { username } } });
  };

  const signIn = async (email, password) => {
    if (!IS_CONFIGURED) return { data: null, error: { message: 'Supabase not configured.' } };
    const sb = await supabasePromise;
    return sb.auth.signInWithPassword({ email, password });
  };

  const signOut = async () => {
    if (!IS_CONFIGURED) return;
    const sb = await supabasePromise;
    await sb.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUp, signIn, signOut, isConfigured: IS_CONFIGURED }}>
      {children}
    </AuthContext.Provider>
  );
}

export { AuthContext };
