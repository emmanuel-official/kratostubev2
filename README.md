# KratosTube

A high-power YouTube analytics dashboard by **KratosTech** — dark glass UI, a
violet-to-cyan power gradient, and fluid motion throughout. Built with React
(Vite), Tailwind CSS, Recharts, and Framer Motion.

![stack](https://img.shields.io/badge/React-19-8B5CF6) ![stack](https://img.shields.io/badge/Tailwind-3-22D3EE) ![stack](https://img.shields.io/badge/Netlify-ready-F5B942)

## What's inside

- **Time-range selector** — 1D / 7D / 30D / 90D, with an animated sliding pill
- **Overview cards** — Total Views, Watch Time, Subscribers Gained, and an
  "Estimated Performance" power-core gauge, each with a period-over-period
  percent change
- **Trend charts** — tabbed Views / Watch Time / Subscribers charts (Recharts)
  that re-animate on tab and range changes
- **Top Videos** — ranked list pulled from the channel's real uploads
- **Traffic Sources** — breakdown panel
- **Connection page** (`/settings`) — shows whether real credentials are
  detected, with zero manual key entry in the UI

## Quick start (local)

```bash
npm install
cp .env.example .env      # then fill in your values (optional — see below)
npm run dev
```

The app opens with **no configuration required**: if the two environment
variables below aren't set, KratosTube automatically runs in demo mode with
realistic simulated data, clearly labeled in the UI.

## Connecting a real channel

KratosTube reads credentials from environment variables **at build time** —
there is no login form or key-entry field in the app itself, so metrics load
automatically on page mount with nothing typed in by the user.

| Variable | Where to get it |
|---|---|
| `VITE_YT_API_KEY` | Google Cloud Console → APIs & Services → Credentials → **Create credentials → API key**. Enable the **YouTube Data API v3** on that project. No OAuth consent screen needed. |
| `VITE_YT_CHANNEL_ID` | The channel's ID (starts with `UC…`), found via the channel's *Share channel* menu, or a lookup tool such as commentpicker.com/youtube-channel-id.php. |

**Local:** put both in `.env` (copied from `.env.example`), then restart
`npm run dev`.

**Netlify:** Site configuration → Environment variables → add both, then
trigger a redeploy. Because Vite inlines `VITE_*` variables at build time,
changing them always requires a rebuild — never just a refresh.

### What's genuinely live vs. modeled

Being upfront about scope, since it matters for a "production-ready" claim:

- **Live, via API key alone (no OAuth):** channel title, subscriber count,
  lifetime view count, video count, and the **Top Videos** list.
- **Live, via OAuth (optional, see below):** day-by-day trend data for the
  7D / 30D / 90D charts — real views, watch time, and subscribers gained,
  pulled straight from the YouTube Analytics API.
- **Always modeled:** the 1D (hourly) chart and the traffic-source
  breakdown. The public Analytics API's finest supported dimension is
  `day` — there's no supported hourly breakdown for third-party access, so
  1D intentionally stays a modeled estimate rather than pretending to be
  live. The chart panel's "Live analytics" / "Modeled trend" badge always
  tells you which one you're looking at.

## Deploying to Netlify

This repo is Netlify-ready out of the box via `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

The redirect rule is what makes client-side routes like `/settings` resolve
correctly on a hard refresh or direct link, instead of hitting a Netlify 404.

**Steps:**

1. Push this repo to GitHub/GitLab/Bitbucket (or drag-and-drop the folder
   into Netlify for a manual deploy).
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
   Build command and publish directory are already set via `netlify.toml`,
   so the defaults just work.
3. Add `VITE_YT_API_KEY` and `VITE_YT_CHANNEL_ID` under **Site configuration
   → Environment variables** (skip this to ship in demo mode). The three
   functions in `netlify/functions/` deploy automatically with the site —
   no extra config needed unless you're also setting up the optional
   real Analytics API below.
4. Deploy. Every subsequent push redeploys automatically.

## Real Analytics API (optional)

By default KratosTube models its trend charts from the real totals above.
To make the 7D/30D/90D charts pull true day-by-day data, connect the
YouTube Analytics API — this requires OAuth2 user consent, which the API
key alone can't provide. Three Netlify Functions in `netlify/functions/`
handle this so the OAuth client secret and refresh token never reach the
browser:

| Function | Purpose |
|---|---|
| `youtube-auth-start` | Redirects you to Google's consent screen |
| `youtube-auth-callback` | Exchanges the code for tokens, shows you the refresh token once |
| `youtube-analytics` | The endpoint the dashboard actually calls — mints a short-lived access token from your refresh token and queries the Analytics API |

**Setup:**

1. **Create an OAuth client.** In Google Cloud Console (same project as
   your API key is fine) → APIs & Services → Credentials → **Create
   credentials → OAuth client ID** → Application type **Web application**.
   Add an authorized redirect URI:
   `https://YOUR-SITE.netlify.app/.netlify/functions/youtube-auth-callback`
   Also enable the **YouTube Analytics API** on the project (separate from
   the Data API v3 used for the public stats).
2. **Add server-side env vars** in Netlify (Site configuration →
   Environment variables) — note these are *not* `VITE_`-prefixed on
   purpose, so they never end up in the client bundle:
   - `YT_CLIENT_ID`
   - `YT_CLIENT_SECRET`
   - `YT_OAUTH_STATE_SECRET` — any random string, used as CSRF protection
   Deploy (or redeploy) so the functions pick these up.
3. **Run the one-time consent flow.** Visit
   `https://YOUR-SITE.netlify.app/.netlify/functions/youtube-auth-start`,
   sign in with the account that owns the channel, and approve read-only
   analytics access. You'll land on a page showing a refresh token.
4. **Store the refresh token.** Copy it into `YT_REFRESH_TOKEN` in Netlify
   env vars and redeploy. That token is shown exactly once — if you lose
   it, revoke access at `myaccount.google.com/permissions` and repeat step 3.
5. **Verify.** Open `/settings` in the app — it shows "Real Analytics API
   connected" once the refresh token is working, with a live probe against
   the function. The dashboard's chart panel will now show a "Live
   analytics" badge instead of "Modeled trend" for 7D/30D/90D.

**Testing locally:** plain `vite dev` doesn't serve `/.netlify/functions/*`
— use the Netlify CLI instead:

```bash
npx netlify-cli dev
```

This proxies both the Vite dev server and the functions together, so the
full OAuth flow and analytics calls work locally too (once you've also
added the same env vars to a local `.env` — the Netlify CLI reads those).

**Revoking access:** remove the app from
`myaccount.google.com/permissions`, or just delete `YT_REFRESH_TOKEN` from
Netlify env vars and redeploy — the dashboard falls back to modeled trend
data immediately, with no other changes needed.

## Project structure

```
src/
  components/     UI building blocks (cards, nav, charts, banners)
  pages/          Dashboard, Settings, NotFound — routed in App.jsx
  services/       youtubeApi.js (public Data API), liveAnalytics.js (calls
                  the Netlify Functions), config.js (env var access)
  hooks/          useYoutubeAnalytics.js — data loading, live/modeled fallback
  lib/            format.js, rng.js — formatting & seeded mock data helpers
netlify/
  functions/      youtube-auth-start.js, youtube-auth-callback.js,
                  youtube-analytics.js — the OAuth-backed Analytics API layer
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint the codebase |

## Notes

- All animation respects `prefers-reduced-motion`.
- No secrets are ever stored in `localStorage` or committed — only read from
  build-time environment variables.
- Brand: **KratosTech** (top navigation) · **KratosTube** (dashboard title).
