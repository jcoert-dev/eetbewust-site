import { createClient } from "@supabase/supabase-js";

// Waardes komen uit .env (lokaal) of Netlify env-vars (productie).
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

export const supabase = createClient(url, key);
