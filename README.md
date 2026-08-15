# eetbewust.nl — landingspagina

One-page landingspagina (React + Vite) in de eetbewust-huisstijl,
met werkende Supabase-koppeling voor de twee formulieren.

## Lokaal draaien
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # productiebuild in /dist
```

## Supabase (AL GEKOPPELD)
De formulieren slaan inschrijvingen op in het Supabase-project **eetbewust**.
- Project-URL en publishable key staan in `.env` (lokaal) en horen ook als
  Netlify env-vars te worden gezet: `VITE_SUPABASE_URL` en `VITE_SUPABASE_KEY`.
- Tabel `signups` met kolommen: id, email, type ('gratis-ebook' | 'wachtlijst'),
  source, created_at.
- Beveiliging: anon mag ALLEEN inserten (geen lezen/wijzigen/verwijderen).
  Je bekijkt de inschrijvingen in het Supabase-dashboard → Table editor → signups.
- Dubbele inschrijving op dezelfde lijst wordt netjes geweigerd (uniek per e-mail+type);
  de site toont dan "je bent al ingeschreven".

### Inschrijvingen bekijken / exporteren
Supabase-dashboard → jouw project **eetbewust** → Table Editor → `signups`.
Exporteren naar CSV kan daar met één klik.

## Deployen op Netlify
1. Zet deze map in een Git-repo (GitHub). `.env` wordt NIET meegecommit (staat in .gitignore).
2. Netlify → "Add new site" → "Import from Git" → kies de repo.
3. Netlify leest `netlify.toml` automatisch (build: `npm run build`, publish: `dist`).
4. Zet in Netlify → Site settings → Environment variables:
   - `VITE_SUPABASE_URL` = https://oeizfdsyfltaifarrjmo.supabase.co
   - `VITE_SUPABASE_KEY` = de publishable key (sb_publishable_...)
5. Koppel je domein eetbewust.nl in Netlify → Domain settings.

## Nog te doen (later)
- **Gratis ebook automatisch mailen:** koppel een e-mailtool (Mailerlite/Brevo/MailBlue)
  of bouw een Supabase Edge Function die na de insert een mail met de PDF-link stuurt.
- **Betaling voor het volledige boek:** koppel een betaalprovider (Mollie past goed voor NL).

## Kleuren (huisstijl)
cream #F5F0E8 · blue #5E7E96 · sage #7E9472 · terracotta #C0714F · ink #3A3A38
