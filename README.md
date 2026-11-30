# الكنّاش (Kunnash): debt tracker

Version 1 = installable web app (PWA). Version 2 = the same code wrapped with Capacitor for Play Store / App Store.

## Files
- Repo root – the app itself (static files, no build step): `index.html`, `styles.css`, `app.js`, `config.js`, `sw.js`, `manifest.webmanifest`, `icons/`, `vendor/supabase.js` (supabase-js 2.45.4).
- `supabase/schema.sql` – database table `records` (one row per person/debt/setting, private per user) + private storage bucket `receipts`.



## How data stays safe
- Every change is saved on the phone right away (localStorage; receipt photos in IndexedDB).
- When signed in with Google, changes sync to Supabase (pull, then push, last edit wins per record). Deleting = soft delete, so other devices learn about it.
- App updates only replace the code files (service worker cache `VERSION` in `sw.js`); user data is never in that cache, so updates never erase it.

## Go-live checklist (needs Mouad's accounts)
1. **Supabase** (free): create a project → SQL Editor → run `supabase/schema.sql`.
2. **Google sign-in**: Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web). Authorized redirect URI = `https://<project>.supabase.co/auth/v1/callback`. Paste client ID + secret into Supabase → Authentication → Providers → Google.
3. **Hosting** (free): GitHub Pages, Netlify or Vercel, serving the `app/` folder over HTTPS.
4. Supabase → Authentication → URL Configuration: Site URL = the hosting URL; add it to Redirect URLs too.
5. Put the Supabase URL + anon key in `app/config.js`.
6. On every release: bump `VERSION` in `app/sw.js`.

## Version 2 (native, Capacitor)
Real scheduled notifications with a WhatsApp button, fingerprint / Face ID lock, home-screen widget, contact photos + contacts on iPhone, share link for the other person.
