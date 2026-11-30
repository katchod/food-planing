# Słoikowy Plan

Wegetariański plan dań do słoików na cały tydzień: jedno gotowanie, cały tydzień jedzenia.
Built from the "Słoikowy Plan – makiety apki" design canvas.

- **No AI at runtime.** The weekly plan is picked in the browser from 15 built-in vegetarian
  recipes plus recipe links the user adds. Ratings (4–5 ★ come back more often, 1–2 ★ stop
  being proposed), favourites and the "Czego unikać?" list steer the choice.
- **Supabase** handles e-mail/password login and stores each user's data (one row per user,
  protected by row-level security).
- **Vercel** hosts the static site.

Default recipe sites: Jadłonomia, Rozkoszny, Kwestia Smaku, Kukbuk. They are bookmarks; the app
does not download recipes from them. Paste a link to a specific recipe in "Moje strony" to add it
to the weekly draw.

## Screens

Plan tygodnia · Szczegóły dania · Gotowanie i wekowanie · Ulubione i oceny · Moje strony i
ustawienia · Logowanie i rejestracja.

## 1. Supabase setup (once)

1. Create a project at https://supabase.com (free tier is enough).
2. **SQL Editor** → paste and run `supabase/migrations/0001_user_data.sql`.
3. **Authentication → URL Configuration**: set *Site URL* to your Vercel URL (and add
   `http://localhost:5173` to *Redirect URLs* for local work). This is where the
   e-mail confirmation link sends people.
4. **Project Settings → API**: copy the *Project URL* and the *anon public* key.

## 2. Run locally

```bash
cp .env.example .env.local   # paste the URL and anon key
npm install
npm run dev                  # http://localhost:5173
```

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo and import it in Vercel (framework: **Vite**; build
   `npm run build`, output `dist` are detected automatically).
2. In Vercel → *Settings → Environment Variables* add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`, then redeploy.

Or with the CLI: `npx vercel` then `npx vercel --prod`.

The anon key is meant to be public; the row-level security policies are what keep each user's
data private.

## Code map

| Path | What it does |
| --- | --- |
| `src/data/recipes.ts` | Built-in vegetarian recipes (8 portions, scaled in the app) |
| `src/lib/plan.ts` | Picking dishes, swapping, jar counts, cooking timeline |
| `src/lib/store.tsx` | Loads/saves user data to Supabase, rolls over to a new week |
| `src/lib/types.ts` | Data shape and defaults (incl. the four default sites) |
| `src/screens/*` | One file per screen |
| `supabase/migrations/` | Database table + security policies |
