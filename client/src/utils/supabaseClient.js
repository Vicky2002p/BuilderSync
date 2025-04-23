import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: localStorage,
  },
});

// Restore session on init
supabase.auth.getSession().then(({ data, error }) => {
  if (error) console.error("Session restore error:", error);
  else if (data.session) console.log("Session restored:", data.session.user);
});
