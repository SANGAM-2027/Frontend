# Sangam Website — Plan & Progress Tracker

Sangam: IIT Delhi's sports fest for persons with disabilities (PwD), organised with the Office of Accessible Education (OAE, https://oae.iitd.ac.in).
Base: design cloned from https://github.com/Sportech-2026/app (Next.js 16 + Tailwind 4), rebranded to Sangam.
Scope of the website: showcase + registration (the app handles live scoring, QR, and navigation).

Legend: [ ] todo · [~] in progress · [x] done · [!] blocked / needs input

## Phase 0 — Setup (lead)
- [x] Clone Sportech repo into this folder, `npm install`, `git init`
- [x] Write this plan

## Phase 1 — Parallel workstreams (one agent each, separate files only)

### A. Assets (agent: assets) — owns `public/sangam/**`, `docs/ASSETS.md`
- [x] Sangam logo for the landing page (hero) — PLACEHOLDER; official logo needed from OAE
- [x] General Sangam logo (navbar, favicon, marquee) — PLACEHOLDER
- [x] Man on wheelchair hero image (look at how the Sportech hero athlete is used)
- [x] Old Sangam photos for the gallery (oae.iitd.ac.in)
- [x] OAE / IITD logos
- [x] Write `docs/ASSETS.md` with the source URL for each file

### B. Content data (agent: content) — owns `lib/data/**`, `docs/CONTENT.md`
- [x] About Sangam / OAE text
- [x] Events (para-sports, categories, eligibility, venue, schedule)
- [x] Team data (OAE faculty, Sangam coordinators)
- [x] FAQ, contact details, dates
- [x] Record each source and mark anything unconfirmed `TODO(confirm)`

### C. Rebrand + accessibility (agent: rebrand) — owns `app/layout.tsx`, `app/page.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/globals.css`, `components/**` (except new files of D)
- [x] Replace Sportech → Sangam everywhere (metadata, SEO, copy, alt text, package name)
- [x] Accessibility toolbar: text size, high contrast, dyslexia-friendly font, reduce motion, underline links
- [x] Skip-to-content link, keyboard focus styles, ARIA labels on the navbar/hamburger, `prefers-reduced-motion`
- [x] Turn off the heavy loader/particles when reduced motion is on

### D. New pages (agent: pages) — owns `app/register/**`, `app/contact/**`, `components/register/**`, `components/contact/**`
- [x] Accessible registration form (participant / team / escort) with client-side validation; backend (NestJS) stub endpoint config
- [x] Contact page

## Phase 2 — Integration (lead)
- [x] Dev server runs locally on http://localhost:3000; all 7 routes return 200
- [x] Point `components/brand.ts` at the new logo, hero and favicon files
- [x] Register/contact pages: change their own `<main>` to `<div>` (the layout now provides `<main id="main-content">`)
- [x] Add basketball to the events (it was on the 2026 backdrop); set the 2024 first edition to 16 Mar 2024 (OAE About page)
- [x] Fix the `images.qualities` warning and set `turbopack.root` in next.config.ts
- [x] Wire `lib/data` into the About, Events, Team, and FAQ components
- [x] Wire `public/sangam` assets into the Hero, Navbar, Marquee, Gallery, and Footer
- [x] Add Register/Contact to the navbar (REGISTER currently links to the Sportech linktr.ee)
- [x] Point `components/register/events-fallback.ts` at `lib/data/events`; use `lib/data/site` contact info on the contact page
- [x] Make sure the skip link targets `#main-content` (used by /register and /contact)
- [x] Remove leftover Sportech assets (team photos, sportech logos)
- [x] `npm run build` + lint pass
- [x] Visual check in the browser (fixed a hydration error and navbar overflow at tablet widths and large text)
- [x] Events: details open over the card, equal card sizes, past events and past results removed
- [x] About merged into Team (`/about` redirects to `/team#about`); the About "Past editions" block removed
- [x] Landing page: new centre logo, standing figures removed, wheelchair javelin thrower, floating motion
- [x] OAE accessibility options and a screen reader access page
- [x] Commit and push to github.com/SANGAM-2027/Frontend (main, on top of its README). Gallery photos are git-ignored until OAE gives permission.

## Open items needing confirmation (from brainstorm)
- [x] Sangam logo: no file online, so the mark was redrawn as a vector from the 2026 stage backdrop (`public/sangam/logos/sangam_mark.svg`, `sangam_logo_{dark,light}.svg`). Replace it with the official vector when OAE shares one.
- [!] Permission/credit for reusing the OAE Sangam photos on the website
- [!] SANGAM 2025 photos (only thumbnails are online)
- [!] Fest dates and the 2026/27 event list
- [!] Sangam Gmail account (Monu sir confirmation)
- [!] Domain (GoDaddy) and hosting (Azure/AWS)
