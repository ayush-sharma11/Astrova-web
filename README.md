# Astrova Web

A space exploration web app: NASA's Astronomy Picture of the Day, a live ISS tracker
with visible-pass prediction, a 3D globe explorer with real satellite tracking, space
news with in-app reading, an upcoming launch schedule, and an interactive solar system
explorer. Next.js 16 (App Router) + TypeScript + Tailwind CSS. No database, no auth.

## Pages

| Route | What's there |
| --- | --- |
| `/` | NASA's Astronomy Picture of the Day, a "next launch" countdown, and an on-this-day-in-space-history card |
| `/iss` | Live ISS position (2D map / 3D globe), visible-pass prediction, and tonight's moon phase + meteor showers |
| `/explore` | A textured 3D globe of spaceflight sites and landmarks, with optional live ISS, Hubble, and Tiangong overlays |
| `/news` | Space news, with full articles readable in-app (not just a link out) |
| `/launches` | Upcoming rocket launches with live countdowns |
| `/solar` | Planets, moons, dwarf planets, the asteroid belt, comets & Kuiper Belt objects, a size/scale comparison, stats, an orbit map, and a mission timeline |
| `/saved` | Bookmarked APOD entries (`localStorage`, no account needed) |

Navigation is a fixed top bar (`components/NavBar.tsx`) — icon + label on wider
screens, icon-only with a horizontally scrollable row on narrow ones.

## Stack

- Next.js 16 App Router, TypeScript (strict), Tailwind CSS 4
- IBM Plex Sans / IBM Plex Mono (`next/font/google`) — mono is reserved for
  telemetry numbers (coordinates, stats, orbital data), not decoration
- Leaflet for the 2D ISS map, Three.js for both 3D globes — all loaded
  client-only via `next/dynamic`
- `satellite.js` for real SGP4 orbital propagation (visible passes, and live
  Hubble/Tiangong tracking)
- `@mozilla/readability` + `jsdom` + `isomorphic-dompurify` for server-side
  article extraction (the in-app news reader)
- `lucide-react` for icons
- No UI kit — all components are hand-built

## ISS Tracker: 2D map and 3D globe

The ISS Tracker (`/iss`) has two view modes, toggled top-right:

- **2D map** — a self-hosted vector map (continent outlines + lat/lon grid
  drawn from `public/earth-land.json`, no raster tile server). It used to use
  CartoDB's dark basemap tiles, but CartoDB's free tier now requires an API
  key and serves a watermarked placeholder without one — rather than take a
  dependency on a third-party tile CDN that can change terms again, the map
  draws its own outlines from bundled, static Natural Earth data.
- **3D globe** — a lightweight WebGL globe (plain `three`, no React renderer)
  with the ISS in real orbit and a day/night terminator driven by real
  sun-angle data from the ISS API. Minimal line-art styling to match the 2D
  map's look.

Regenerating `public/earth-land.json` (e.g. at a different resolution) is
documented in `scripts/convert-land.mjs`.

### Visible passes

The ISS Tracker also predicts when the ISS will next be visible overhead
from your location — the same thing apps like Heavens-Above and NASA's
"Spot the Station" do. With your permission (browser Geolocation API), it
fetches the ISS's current orbital elements (`/api/iss/tle`, proxying
`wheretheiss.at`) and runs real SGP4 propagation client-side via
[`satellite.js`](https://github.com/shashwatak/satellite-js) to scan the next
5 days for passes where all three real conditions line up: the ISS is above
your horizon, your sky is dark (civil twilight or later), and the station
itself is still sunlit. Logic lives in `lib/issPasses.ts`, with a
deterministic self-check at `scripts/check-iss-passes.mjs`
(`node scripts/check-iss-passes.mjs`).

Pinned to `satellite.js@6` deliberately — v7 restructured its exports around
a WASM build and that barrel import made Turbopack's production build hang
indefinitely. v6 is the older, pure-JS, widely-used version and has none of
that; the only API gap is `shadowFraction` (sunlit/eclipse check), which
`lib/issPasses.ts` replaces with a standard cylindrical Earth-shadow model.

### Tonight's Sky

Next to Visible Passes, a second card shows the current moon phase (computed
from a synodic-month formula, no API — `lib/moonPhase.ts`) and any meteor
shower that's currently active or coming up next (`lib/meteorShowers.ts`,
a static yearly-recurring calendar of the major showers). Both are cheap
enough to compute that neither needed a backend.

## Globe Explorer

A separate, more visual 3D atlas at `/explore` — same `three` setup, but with
a textured Earth (real NASA Blue Marble imagery, specular ocean map, and a
normal map for terrain relief, all self-hosted from `public/earth-*.jpg`,
sourced from three.js's own open example assets) and a Fresnel-shader
atmosphere glow. Glowing amber markers cover both real spaceflight sites and
famous landmarks (`lib/featuredLocations.ts`); clicking one animates the
camera to focus on it. A "Show ISS" toggle overlays the station's live
position and trail on top, reusing the same polling hook
(`lib/useIssPosition.ts`) as the ISS Tracker — the two pages share data but
not camera/view state, so you can explore freely without fighting
auto-follow.

Two more satellites can be toggled on alongside it — the Hubble Space
Telescope and the Tiangong space station (`lib/satellites.ts`). Unlike the
ISS (which has its own live-position API), these are propagated entirely
client-side: `app/api/satellites/tle` proxies Celestrak for current TLEs
(restricted to this small allowlist — it's not an open proxy for arbitrary
NORAD IDs), and `lib/useSatellitePosition.ts` runs the same `satellite.js`
SGP4 math as Visible Passes, just for position instead of pass prediction.

## Space News and in-app reading

`/news` lists recent articles from the Spaceflight News API. "Read article"
opens them inside Astrova (`/news/read`) instead of leaving the app —
`lib/articleReader.ts` fetches the source page server-side, extracts the
readable content with Mozilla's Readability, and sanitizes it with DOMPurify
(including an SSRF guard on the URL before fetching anything, and stripping
inline `style`/`width`/`height` from the source site so a broken image
doesn't reserve a blank layout box). Some publishers block the fetch
(confirmed independent of this app — e.g. nasaspaceflight.com 403s the same
request via plain `curl`); that's handled with a graceful "read on the
original site" fallback rather than a dead end.

## Launch Schedule

`/launches` lists upcoming rocket launches from The Space Devs' Launch
Library 2 API (`app/api/launches`), with a live countdown on the next
launch and a compact version of the same card on Home.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in NASA_API_KEY (optional)
npm run dev
```

Open http://localhost:3000.

### Scripts

- `npm run dev` — start the dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — run the production build
- `npm run lint` — ESLint

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NASA_API_KEY` | No | Your free key from https://api.nasa.gov. Falls back to the shared `DEMO_KEY` (30 requests/hour) if unset — fine for local dev, not recommended for production. |
| `NEXT_PUBLIC_SITE_URL` | No | Used for OpenGraph metadata. Defaults to `https://astrova.vercel.app`. |

The NASA key is read server-side only (in `app/api/*` route handlers) and never
reaches the browser.

## Architecture notes

- All external APIs (NASA APOD, wheretheiss.at, Nominatim, Spaceflight News,
  Launch Library 2, Celestrak) are proxied through Next.js Route Handlers
  under `app/api/*`, with server-side `fetch` caching (`next: { revalidate }`)
  tuned per endpoint.
- Client-side caching layers on top for instant repeat views: APOD entries and
  the saved list live in `localStorage` (`lib/storage.ts`), news has a 15-minute
  TTL cache.
- The ISS map (`components/iss/IssMapInner.tsx`) creates the Leaflet map once
  and updates the marker/trail imperatively through refs — it never remounts
  on state updates.
- Date math for APOD navigation is done entirely in UTC (`lib/dates.ts`) to
  avoid local-timezone off-by-one-day bugs.

## Deploying to Vercel

1. Push this repo to GitHub/GitLab/Bitbucket.
2. Import it in [Vercel](https://vercel.com/new).
3. Add the `NASA_API_KEY` environment variable (recommended — `DEMO_KEY` is
   rate-limited to 30 requests/hour and shared across everyone using it).
4. Deploy. No build configuration is required.

## Manual steps required

1. **NASA API key** — get a free one at https://api.nasa.gov and set
   `NASA_API_KEY` in Vercel (and in `.env.local` for dev) to avoid the shared
   `DEMO_KEY`'s 30 req/hour rate limit.
2. **OpenGraph preview image** — optionally add an `app/opengraph-image` file
   if you want a custom social-share card; none is included by default.

Planet images (`public/planets/*.jpg`) are already generated — see
`public/planets/README.md` for the source and how to regenerate them.

### Known external-service caveat, and the APOD fallback

NASA's `api.nasa.gov` APOD endpoint returned persistent 503s for most of this
build (confirmed independent of this app — curl against it directly, with a
real key, failed the same way). Since that outage showed no sign of
resolving, Home no longer just shows an error card when APOD is down: it
automatically falls back to a real image from NASA's **Image and Video
Library** (`images-api.nasa.gov` / `images-assets.nasa.gov`), a completely
separate host from the one that's down, with no API key requirement. The
fallback is clearly labeled in the UI, isn't cached (so the real APOD takes
over the moment NASA's service recovers), and still supports Share/Save.
Logic lives in `app/api/space-image/route.ts`.
