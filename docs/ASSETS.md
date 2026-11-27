# Sangam website assets

Everything lives under `public/sangam/`, so the paths in the site are `/sangam/...`.
Checked on 2026-11-27 against https://oae.iitd.ac.in (home page plus the gallery pages `/gallery8` = SANGAM 2024, `/gallery9` = SANGAM 2025, `/gallery11` = SANGAM 2026). The OAE site serves its images from a DigitalOcean Spaces bucket, so the source URLs below point at that bucket.

**PLACEHOLDER** = something we generated ourselves. Swap it for the official file before launch.

## Current artwork (2026-11-27)
Some tables below describe earlier placeholder files that are no longer in the repo. The site now uses:

| File | Source | Use |
|---|---|---|
| `logos/sangam_hero_logo.svg` | Drawn for this site, in the layout style of the Sportech 2026 hero logo. Not an official OAE logo. | Landing-page centre logo |
| `logos/sangam_mark.svg` | Redrawn from the SANGAM 2026 stage backdrop | Navbar, marquee, loader, footer |
| `hero/seated_thrower.svg` | Drawn for this site, on the same canvas as `/heroes/waves_only.png` | Landing-page wheelchair javelin thrower |
| `/heroes/waves_only.png`, `/backgrounds/hero_night.png` | Sportech backgrounds with the standing figures removed | Landing-page background |

## Logos (`public/sangam/logos/`)

| File | Source | Intended use | Dimensions | Size |
|---|---|---|---|---|
| `logos/sangam_logo_placeholder.svg` | **PLACEHOLDER**, generated | Landing-page/hero wordmark on dark backgrounds (white text) | 1400x400 viewBox | 4KB |
| `logos/sangam_logo_placeholder_light.svg` | **PLACEHOLDER**, generated | Wordmark on light backgrounds (navy text), for the footer, register page and so on | 1400x400 viewBox | 4KB |
| `logos/sangam_icon_placeholder.svg` | **PLACEHOLDER**, generated | Navbar/marquee icon (purple rounded square with a "confluence" mark) | 512x512 viewBox | 4KB |
| `logos/sangam_icon_placeholder_512.png` | **PLACEHOLDER**, raster of the icon above | PWA/apple-touch icon, OG fallback | 512x512 | 60KB |
| `logos/sangam_icon_placeholder_192.png` | **PLACEHOLDER**, raster of the icon above | PWA icon | 192x192 | 16KB |
| `logos/sangam_favicon_placeholder.ico` | **PLACEHOLDER**, raster of the icon above | favicon (copy it to `app/favicon.ico` or reference it from metadata) | 16/32/48/64 | 12KB |
| `logos/oae_logo.png` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/2397b97c-f0f6-4468-9b92-905fc83c181a (OAE site header/preview image; the same art is also at https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/e8ff8ae2-478a-4ae3-85c6-b4025f2cfeba). Cropped to content. | OAE logo on **light** backgrounds (its "Office of Accessible Education" text is black) | 734x715, transparent | 336KB |
| `logos/oae_logo_white.png` | Derived from `oae_logo.png`: dark pixels recoloured to white | OAE logo on **dark** backgrounds (footer, hero partner strip) | 734x715, transparent | 296KB |
| `logos/iitd_logo.png` | Resized copy of the repo's existing `public/logos/IITD_Logo.png` (official red IIT Delhi seal) | Navbar/footer partner logo | 800x796, transparent | 232KB |

### About the official Sangam logo
There **is** an official SANGAM 2026 logo: a purple, angular, slanted mark with a round "head" dot above the word "SANGAM 2026", and the tagline "Where inclusion takes the field". It shows on the stage screens and certificates in the 2026 photos (for example `gallery/sangam2026_16_medal_ceremony.jpg`), but **no downloadable logo file is published** on oae.iitd.ac.in, the IITD sites or the press coverage we found. The placeholders above follow its purple colour scheme but deliberately do **not** copy the mark. **Action:** ask the Sangam/OAE team for the vector files (SVG/AI/PDF: a wordmark plus an icon-only version) and drop them in under the same file names without `_placeholder`.

## Hero (`public/sangam/hero/`)

| File | Source | Intended use | Dimensions | Size |
|---|---|---|---|---|
| `hero/wheelchair_athlete.svg` | Generated: a line-art wheelchair racer (racing chair, athlete leaning forward and pushing the rim, speed lines). Stroke colour `rgb(150,220,255)`, the same light blue as `public/heroes/athlete_lightblue.svg` | Hero figure, the counterpart of `/heroes/athelete_wave_no_bg.png` | 900x640 viewBox, transparent | 8KB |
| `hero/wheelchair_athlete_white.svg` | Same art, white strokes | Counterpart of `/heroes/athelete_white.png` | 900x640 viewBox, transparent | 8KB |
| `hero/wheelchair_athlete.png` | Raster of the light-blue SVG | When a PNG is preferred (next/image, OG) | 1600x1138, transparent | 200KB |
| `hero/wheelchair_athlete_white.png` | Raster of the white SVG | Same, white | 1600x1138, transparent | 128KB |

The SVGs contain `<title>` text, but in the page treat them as decorative (`alt=""`) unless they carry meaning. They use `<mask>` elements with fixed IDs (`wa-*`, `waw-*`). That's fine through `<img>`/`next/image`. If you inline both variants on one page, the IDs are already distinct.

## Gallery (`public/sangam/gallery/`)
All gallery photos are official OAE photos, re-encoded as JPEG (quality ~80) and capped at 1600px on the long edge. Total size is about 8MB, so use `next/image` with `sizes`. The numbers in the file names give a suggested display order.

| File | Source | Intended use | Dimensions | Size |
|---|---|---|---|---|
| `gallery/sangam2024_01_venue_standees.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/0910a8ca-df8a-4ae3-88dc-2b59f3605d35 (from https://oae.iitd.ac.in/gallery8) | gallery; suggested alt: "Sangam standees at the venue entrance" | 1600x1066 | 436KB |
| `gallery/sangam2024_02_blind_cricket.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/132fb06f-8acc-4564-b3b7-ebeb9cfdfa8c (from https://oae.iitd.ac.in/gallery8) | gallery; suggested alt: "Blind cricket" | 1600x1066 | 496KB |
| `gallery/sangam2024_03_carrom_wheelchair.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/2e767519-5b4a-42dc-a43d-c17b4a90681c (from https://oae.iitd.ac.in/gallery8) | gallery; suggested alt: "Carrom match, players in wheelchairs" | 1600x1066 | 340KB |
| `gallery/sangam2024_04_table_tennis.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/502649d6-91c9-4d26-8e7d-327605a2beef (from https://oae.iitd.ac.in/gallery8) | gallery; suggested alt: "Table tennis" | 1600x1066 | 264KB |
| `gallery/sangam2024_05_trophy_winners.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/5a18832d-3f95-4d6e-afeb-13db75dcecf3 (from https://oae.iitd.ac.in/gallery8) | gallery; suggested alt: "Winners with trophy" | 1600x1066 | 376KB |
| `gallery/sangam2024_06_race.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/d7e71447-cc36-4fde-b365-880676ede6f7 (from https://oae.iitd.ac.in/gallery8) | gallery; suggested alt: "Track race on the field" | 1600x1066 | 536KB |
| `gallery/sangam2026_01_participants_group.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/3009fb19-b40e-4777-8fbd-bc75415aaafb (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Group picture of participants" | 1173x782 | 296KB |
| `gallery/sangam2026_02_cricket_team.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/4d28ea08-1407-46c5-a609-5c8e954e0079 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Cricket team group picture" | 1089x726 | 304KB |
| `gallery/sangam2026_03_teams_lineup.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/27788d33-2c1e-4edb-ab91-3a5d359c98d5 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Teams lined up on the field" | 1387x924 | 436KB |
| `gallery/sangam2026_04_100m_race.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/83ead54a-9d63-4593-9157-7e515e33774d (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "100 m race" | 1260x840 | 500KB |
| `gallery/sangam2026_05_100m_race_b1.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/8f814abb-e6f3-496e-8d76-0db8f604c080 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "100 m race, B1 category" | 1292x861 | 328KB |
| `gallery/sangam2026_06_100m_race_women_b3.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/9d06b6a5-8468-40f1-96e3-a450fcd63a0c (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Women's 100 m race, B3 category" | 1380x920 | 404KB |
| `gallery/sangam2026_07_blind_cricket.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/3b9b7f89-35e4-4f97-98f2-5c75cdc632be (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Blind cricket" | 1095x730 | 276KB |
| `gallery/sangam2026_08_blind_cricket_batting.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/6d99a385-37dc-4976-8ac7-a00c55d7f13f (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Blind cricket batting" | 1315x877 | 256KB |
| `gallery/sangam2026_09_cricket_iitd.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/9f4d3e64-407b-41ee-8f93-43b1a3b4271a (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "IIT Delhi student batting" | 1390x926 | 304KB |
| `gallery/sangam2026_10_blind_chess.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/33c4aa22-de49-4e21-a609-c6f6508bba84 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Two students playing blind chess" | 1232x822 | 244KB |
| `gallery/sangam2026_11_badminton.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/1f6fa3ea-0069-4496-9d8c-a26a166939cb (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Badminton" | 1125x750 | 260KB |
| `gallery/sangam2026_12_badminton_match.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/9dcc1077-fbab-4475-9688-9b09ddf2bbb7 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Badminton match" | 1430x953 | 260KB |
| `gallery/sangam2026_13_table_tennis.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/255e4a71-d258-4903-8e6f-df4f978ed587 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Table tennis competition" | 1416x944 | 312KB |
| `gallery/sangam2026_14_table_tennis_winners.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/c2f93fb2-8491-44fc-abd3-5a06e1033c7d (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Table tennis winners (gold and silver), wheelchair users" | 1430x953 | 296KB |
| `gallery/sangam2026_15_chief_guest.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/a7ef64a3-0dce-45cd-9deb-df0c84a6a458 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Dean, faculty advisor and chief guest (Paralympian)" | 1430x953 | 284KB |
| `gallery/sangam2026_16_medal_ceremony.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/b4a0367a-202a-47fe-b7ff-5a253e09f245 (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Certificate and medal distribution" | 1430x953 | 284KB |
| `gallery/sangam2026_17_winners_group.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/aff609f8-3c3a-410d-ab48-3e430813964a (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Group picture with winners" | 1430x953 | 312KB |
| `gallery/sangam2026_18_gold_trophy_winners.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/c6c56bb8-ed5b-4544-9b2f-cbbb28c3c2bb (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Gold trophy winners" | 1373x915 | 304KB |
| `gallery/sangam2026_19_organising_team.jpg` | https://rgs-bucket.sgp1.cdn.digitaloceanspaces.com/lmc/lms/9a83800e-bbe1-41b5-86aa-16a0df9838bd (from https://oae.iitd.ac.in/gallery11) | gallery; suggested alt: "Sangam organising team" | 1430x953 | 336KB |

## Not found / gaps
- **Official Sangam logo files**: none are published online (see above). Placeholders are in use. **Ask the Sangam team.**
- **SANGAM 2025 photos**: `/gallery9` on the OAE site only has six small thumbnails (about 280x200 px, plus a 143x158 cover), which are too small for the gallery, so none are included. A 1200x675 press photo of 2025 blind cricket exists at https://cache.careers360.mobi/media/article_images/2025/2/28/iit-delhi-hosts-sangam-2025-intercollege-sports-event-for-stude_lnILQwV.jpg, but it is third-party (Careers360) and was **not** downloaded. Get originals from OAE.
- **Real wheelchair-athlete cutout photo**: there's no suitable transparent or clean-background photo. The 2026 photos show wheelchair users only in group or award shots (for example `sangam2026_14_table_tennis_winners.jpg`), so the hero uses the generated line-art instead.
- **Photo consent/credit**: the photos come from OAE's public gallery. Confirm with OAE that they may be reused and how to credit them (no photographer is named on the site). Some show identifiable students with disabilities.
- **IITD social posts (Instagram/LinkedIn)**: not reachable without logging in, so they weren't checked. They may have the logo and higher-resolution 2025 photos.
- **Note for the content agent**: the OAE page `/gallery11` is titled "Open House 2024" but is linked from the home page as "SANGAM 2026". It mixes Sangam 2026 photos with Open House lecture-hall photos. Only the Sangam ones were used.
- Other sources: IIT Kanpur's press release has a 750x610 collage of the 2026 cricket teams (https://www.iitk.ac.in/data/media/press_release/sangam-2026.jpg). It was not used because it's a third-party collage.
