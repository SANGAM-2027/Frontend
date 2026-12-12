# Sangam, IIT Delhi: frontend

The main website: homepage, sports information, schedules, registration UI, leaderboards and organizer dashboards.
(Showcase and registration are built so far; schedules, leaderboards and dashboards are not.)

Website for **Sangam**, IIT Delhi's sports fest for persons with disabilities (PwD), organised with the
[Office of Accessible Education (OAE)](https://oae.iitd.ac.in).

Built with Next.js 16 (App Router) and Tailwind CSS 4. The visual design is adapted from the Sportech 2026 site.

## Status (27 Nov 2026)

In local development; not deployed. **The registration and contact forms do not send or save anything until a
backend is connected.** The full list of finished and remaining work is in [PLAN.md](PLAN.md).

| Route | Page |
|---|---|
| `/` | Home: hero, campus map, FAQ |
| `/gallery` | Photo gallery (photos are not in the repo, see Assets) |
| `/events` | Events, with details that open over each card |
| `/team` | Team and About Sangam (`/about` redirects here) |
| `/contact` | Contact details and form |
| `/register` | Registration form |
| `/screen-reader` | Screen reader access |

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npx tsc --noEmit
npm test         # Vitest unit tests
npm run build
```

## Accessibility

The site aims for WCAG 2.1 AA.

- **Accessibility toolbar** (`components/AccessibilityToolbar.tsx`): the floating button at the bottom left
  offers the options found on the OAE website: text size, letter spacing, line height, high contrast, light
  background, negative contrast, grayscale, readable (dyslexia-friendly) font, underlined links, big cursor,
  reading mask and reading guide, plus reduced motion. Settings are saved in `localStorage` and applied as
  classes / data attributes on `<html>` (see `components/a11y/` and the end of `app/globals.css`).
  `/screen-reader` lists screen readers.
- **Reduced motion**: the OS `prefers-reduced-motion` setting and the toolbar toggle both turn off the intro
  loader, particles, shooting stars, WebGL effects and parallax. Use `useReduceMotion()` from
  `components/a11y/settings.ts` in new components, and add `data-motion-heavy` to heavy animated elements
  so CSS hides them before hydration.
- A "Skip to main content" link, visible focus outlines, landmarks (`header`, `nav`, `main#main-content`,
  `footer`) and alt text on every image. Mark purely decorative images with `alt=""` and their wrapper with
  the `a11y-decor` class (hidden in high-contrast mode).
- `<main id="main-content">` is rendered by `app/layout.tsx`, so pages should **not** render their own `<main>`.

## Backend

The website calls the NestJS API with `credentials: "include"` so the `sangam_session` cookie is sent.

Copy `.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_API_URL` (or `NEXT_PUBLIC_API_BASE_URL` / `VITE_API_BASE_URL`) to the API origin. Local default is `http://localhost:3001`, matching the backend `PORT`.
- `NEXT_PUBLIC_EDITION_ID` for the public schedule and leaderboard pages.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` when Google Sign-In is configured.

Registration posts to `POST /registrations` with an `Idempotency-Key`. A missing API or a failed request never returns mock success. Local development login is available on `/sign-in` when `NODE_ENV` is not `production`.

## Content

Text and event data live in `lib/data/`. Sources and unconfirmed items are in [docs/CONTENT.md](docs/CONTENT.md).

## Assets

Sangam images live under `public/sangam/`. Paths used by components are centralised in
`components/brand.ts`; `components/SafeImage.tsx` falls back gracefully if a file is missing.
The OAE gallery photos (`public/sangam/gallery/`) are git-ignored until OAE gives permission to reuse them.
Sources are listed in [docs/ASSETS.md](docs/ASSETS.md).
