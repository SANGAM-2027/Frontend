# Sangam Website — Status & Remaining Tasks

Sangam: IIT Delhi's sports fest for persons with disabilities (PwD), organised with the Office of Accessible Education (OAE, https://oae.iitd.ac.in).
Base: design adapted from https://github.com/Sportech-2026/app (Next.js 16 + Tailwind 4).
Scope of this website so far: showcase + registration. The app is meant to handle live scoring, QR and navigation.

Legend: [ ] todo · [x] done · [!] blocked, needs input from OAE / the Sangam team

_Last updated: 27 Nov 2026_

## Current status

- The code is on `main` at https://github.com/SANGAM-2027/Frontend.
- Runs in local development at http://localhost:3000. **Not deployed anywhere yet.**
- Lint, type check and production build passed on the last code change.
- **Not ready for public launch:** the registration and contact forms do not send anything yet.

## Done

### Site
- [x] Pages: Home, Gallery, Events, Team (includes About), Contact, Register, Screen reader access
- [x] Rebrand from Sportech to Sangam; content in `lib/data/` with sources in `docs/CONTENT.md`
- [x] Navbar: three links on each side, logo centred; hamburger menu on small screens and with large text
- [x] `/about` redirects to `/team#about`
- [x] Registration form (client-side validation) and contact form, with mock responses until the backend exists

### Landing page
- [x] New centre logo in the Sportech hero style, centred over the underline
- [x] Standing figures removed; wheelchair javelin thrower sits above the banner and floats with the ribbon

### Events
- [x] "Event details" opens over the card; all cards are the same size
- [x] Past events and past results removed (also the "Past editions" block in About)

### Accessibility
- [x] Toolbar: text size, letter spacing, line height, high contrast, light background, negative contrast, grayscale, readable font, underline links, big cursor, reading mask, reading guide, reduce motion
- [x] Skip link, focus styles, ARIA labels, reduced-motion support
- [x] Screen reader access page

### Fixes
- [x] Hydration error in the accessibility toolbar
- [x] Navbar overflow at tablet widths and with large text
- [x] Next.js dev badge covering the accessibility button

## Remaining

### Needed before launch
- [ ] Connect the backend: set `NEXT_PUBLIC_API_URL` and provide `POST /registrations` and `POST /contact` (payloads in `lib/api.ts`). Until then, submissions are **not sent or saved**, so do not open registration to the public.
- [ ] Agree how personal and disability data from registrations is stored, who can see it and how long it is kept; publish a privacy notice.
- [!] Fest dates and registration deadline. `lib/data/site.ts` has placeholder dates of 16–17 Jan 2027.
- [!] Final event list, venues, formats, categories and eligibility rules (`TODO(confirm)` in `lib/data/`)
- [!] OAE permission and credit for the gallery photos. They are git-ignored, so **a deploy from GitHub has no gallery photos**.
- [!] OAE approval for the centre logo and athlete artwork (drawn for this site, not official), and the official Sangam logo files
- [!] Domain (GoDaddy) and hosting (Azure/AWS)
- [ ] After choosing the domain, make both settings match: `SITE_URL` in `components/brand.ts` (`sangam-iitd.com`) and `site.url` in `lib/data/site.ts` (`sangam.iitd.ac.in`) currently differ.
- [ ] If not hosting on Vercel, remove or replace `@vercel/analytics` and `@vercel/speed-insights`.
- [!] Sangam Gmail account (waiting for Monu sir's confirmation)
- [!] Student coordinator names and photos (five are "TBA"); consent from everyone listed on the Team page; staff photos
- [!] SANGAM 2025 photos (only thumbnails are online)

### Testing
- [ ] Recheck phone layouts after the latest changes
- [ ] Test with screen readers (VoiceOver, NVDA) and keyboard only
- [ ] Check every accessibility option on every page, including combinations. Light background was only checked visually on the Team page.
- [ ] Full WCAG 2.1 AA audit (it is the target; it has not been verified)
- [ ] Submit both forms end to end once the backend is live

### Later features (not built)
- [ ] Schedules, leaderboards and organiser dashboards (listed in the repo description)

### Cleanup (optional)
- [ ] Delete unused images in `public/sangam/` (listed in `docs/ASSETS.md`)
- [ ] Compress the large images in `public/backgrounds/` and `public/icons/sports/`
- [ ] Check whether these notes in the local, uncommitted `todo.txt` still apply (they appear to come from Sportech): hamburger animation from the left (the menu slides from the right), hover effect on menu options, "update sportech logo"
