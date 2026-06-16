import { createClient } from "@supabase/supabase-js";
import { showToast } from "./toast.js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // Surface config problems visibly — no console-only failures.
  showToast("Missing Supabase config. Check VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.", "error");
}

export const SUPABASE_URL = url;
export const SUPABASE_ANON_KEY = anonKey;

export const supabase = createClient(url ?? "", anonKey ?? "", {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    // No OAuth redirects — we use email OTP codes, so URL detection is off.
    detectSessionInUrl: false,
  },
});
