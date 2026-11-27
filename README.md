# Sangam, IIT Delhi: frontend

The main website: homepage, sports information, schedules, registration UI, leaderboards and organizer dashboards.
(Showcase and registration are built so far; schedules, leaderboards and dashboards are not.)

Website for **Sangam**, IIT Delhi's sports fest for persons with disabilities (PwD), organised with the
[Office of Accessible Education (OAE)](https://oae.iitd.ac.in).

Built with Next.js 16 (App Router) and Tailwind CSS 4. The visual design is adapted from the Sportech 2026 site.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npx tsc --noEmit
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

## Assets

Sangam images live under `public/sangam/`. Paths used by components are centralised in
`components/brand.ts`; `components/SafeImage.tsx` falls back gracefully if a file is missing.
