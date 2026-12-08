# Hello Cyber Run

Evening community run signup for **Thursday 17 December 2026**. Meet at UOB Plaza · Fat Bird, 6:30–8:30pm SGT, 5 km. Come for the run, stay for the drinks.

Hosts: Juliana & Amanda. Auth: Auth0 with **Google** or email/password. No LinkedIn / Microsoft for v1.

## Your 3-hour checklist

1. Create a Regular Web Application (done).
2. Enable **Google** + Database (email/password) only.
3. Allowed Callback URLs: `http://localhost:3040/auth/callback`
4. Allowed Logout URLs: `http://localhost:3040`
5. Fill `.env.local` (created locally; gitignored — not in GitHub). Paste Client ID, Secret, Issuer. `AUTH0_SECRET` is already generated there.
6. Set `ADMIN_EMAILS` in `.env.local` to Juliana and Amanda’s login emails (already supported in code). This is the reliable admin gate for v1.
7. Optional but recommended: Post Login Action that copies roles into `https://sgcyberrun/roles`, plus Auth0 role `admin` on those users. Log out/in after changes.

```bash
npm install
npm run dev
```

Open http://localhost:3040.

Edit event copy in `src/lib/event.ts` (drinks venue, host emails, times).

## Vercel (after local works)

1. Push to your Git host and import in Vercel.
2. Add Neon → set `POSTGRES_URL`.
3. Set Auth0 env vars + `APP_BASE_URL=https://YOUR_DOMAIN`.
4. Add production callback/logout URLs in Auth0.
5. Optional: Resend → `RESEND_API_KEY` + `REMINDER_FROM_EMAIL` so Approve sends the reminder email.

Domain picks that were available when checked: `sgcyberrun.com`, `hellocyberrun.com`, `hellocyber.run`.

## Later (not this sprint)

Strava, social wall, playlists, photos.
