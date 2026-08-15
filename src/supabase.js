import { createClient } from "@supabase/supabase-js";

// Waardes komen uit .env (lokaal) of Netlify env-vars (productie).
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_KEY;

// Belangrijk: als de env-vars ontbreken, NIET de hele site laten crashen.
// We exporteren dan null en het formulier toont een nette melding.
export const supabaseReady = Boolean(url && key);

if (!supabaseReady) {
  // Zichtbaar in de console voor de beheerder, maar breekt de pagina niet.
  console.warn(
    "Supabase env-vars ontbreken (VITE_SUPABASE_URL / VITE_SUPABASE_KEY). " +
    "Formulieren zijn tijdelijk uitgeschakeld tot deze zijn ingesteld."
  );
}

export const supabase = supabaseReady ? createClient(url, key) : null;
