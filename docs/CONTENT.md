# Sangam content: sources and open items

Data lives in `lib/data/` (`site.ts`, `about.ts`, `events.ts`, `team.ts`, `faq.ts`, re-exported from `index.ts`).
Anything unconfirmed is marked `// TODO(confirm): ...` in code and listed at the end of this file.
Researched 27 Nov 2026.

**What the site shows now:** past results and the "Past editions" block have been removed from the pages, and
past-only events are not listed. The SANGAM 27 event list in `events.ts` is Sprint, Blind Cricket, Blind Chess,
Cricket, Chess, Badminton, Table Tennis, Javelin Throw, Long Jump and Shotput. The edition facts below are kept as a
research record, and edition history is still in `about.ts`. The About summary, headline stats and gallery captions still mention earlier
editions. About now appears on the Team page.

## Sources

| ID | Source |
|----|--------|
| S1 | OAE home: https://oae.iitd.ac.in |
| S2 | OAE About: https://oae.iitd.ac.in/about |
| S3 | OAE Team: https://oae.iitd.ac.in/Teams |
| S4 | OAE Contact Us: https://oae.iitd.ac.in/contactUs |
| S5 | OAE Accessible Event Guidelines: https://oae.iitd.ac.in/events-OAE-IITD |
| S6 | OAE gallery (Sangam '24 / '25 / '26): https://oae.iitd.ac.in/gallery8, /gallery9, /gallery11 |
| S7 | Careers360, 24 Apr 2024, "IIT Delhi implements several initiatives to empower students with disabilities": https://news.careers360.com/iit-delhi-implements-several-initiatives-empower-students-disabilities |
| S8 | Careers360, 5 Mar 2025, "IIT Delhi hosts SANGAM 2025": https://news.careers360.com/iit-delhi-hosts-sangam-2025-intercollege-sports-event-for-students-with-disabilities-110-participants-from-25-colleges |
| S9 | Skill Outlook, 5 Mar 2025: https://skilloutlook.com/education/sangam-an-inclusive-intercollege-sports-event-for-students-with-disabilities-held-at-iit-delhi |
| S10 | The Tribune, 21 Jan 2026, "Two-day meet brings together athletes from IITs, colleges": https://www.tribuneindia.com/news/delhi/two-day-meet-brings-together-athletes-from-iits-colleges/ |
| S11 | Millennium Post, 22 Jan 2026, "300 students compete at IIT Delhi's inclusive sports meet": https://www.millenniumpost.in/k-reers/300-students-compete-at-iit-delhis-inclusive-sports-meet-645071 |
| S12 | IIT Kanpur, "National Para Sports Fest SANGAM 2026": https://www.iitk.ac.in/national-para-sports-fest-sangam-2026 |
| S13 | EduAdvice, 20 Jan 2026: https://eduadvice.in/educational-news-details/300-students-with-disabilitie/9450 |
| S14 | IIT Delhi Newsletter, Jan 2026 (scanned PDF; not machine-readable, so cited only through search snippets): https://home.iitd.ac.in/uploads/Newsletter-Jan-26-Issue.pdf |

## Facts and their sources

### Sangam (general)
- SANGAM is an inter-college sports event for students with disabilities, introduced to boost their involvement in extracurricular activities and kickstart inclusivity in sports at IIT Delhi. Sources: S7, S8.
- It is organised by the OAE under the Office of Diversity & Inclusion. Sources: S8, S9, S10, S13, S14.
- It is described as "IIT Delhi's flagship inclusive inter-college sports meet". Source: S11.
- IIT Delhi plans to grow SANGAM into a pan-India inclusive sports platform. Sources: S10, S13.
- Known editions are 2024, 2025 and 2026. The OAE gallery has "Sangam '24", "Sangam '25" and "SANGAM 2026" entries. Sources: S1, S6, S7.

### Editions
- **2024**: a one-day event with blind cricket, chess and athletics. Teams included JNU, Kirori Mal College (DU) and Ashoka University. The exact date is unknown. Source: S7.
- **2025**: held on 1 March 2025.
  - 110 students from 25 Delhi-NCR colleges took part. Sources: S8, S9.
  - Breakdown: 63 students with visual impairment and 77 students with locomotor, hearing or invisible disabilities or low vision. These numbers add up to 140, not 110; the press reports do not explain the gap. Source: S9.
  - Events: 100 m race, 400 m relay, carrom, table tennis, badminton, blind chess (on tactile boards) and blind cricket. Sources: S8, S9.
  - Kirori Mal College won the blind cricket. Sources: S8, S9.
  - Trophies went to 13 institutions, which are listed in `about.pastInstitutions`. Source: S8.
- **2026**: held on 17–18 January 2026 at IIT Delhi. Source: S12.
  - The venue was the Mittal Sports Complex. This comes from a search-result event listing only. Source: S14 (via search snippet).
  - About 300 participants; S12 says over 350. Sources: S10, S11, S13.
  - Institutions: IIT Delhi, Gandhinagar, Madras, Kanpur, Roorkee, Kharagpur and Hyderabad; DU; JNU; IGNOU; and NCR colleges. Sources: S10, S12, S13.
  - Prof. Rangan Banerjee, Director of IIT Delhi, inaugurated the event. Sources: S10, S13.
  - Chief guest at the closing ceremony: Sharad Kumar, para high jumper, Paris 2024 Paralympics silver medallist and Arjuna Awardee. Sources: S10, S11, S12.
  - Results:
    - Cricket (diverse disabilities): IIT Kanpur won and IIT Delhi was runner-up.
    - Blind cricket: Ramjas College won and JNU came second.
    - Chess: IIT Delhi won, beating Hansraj College in the final.
    - Blind chess: Kirori Mal College, Ramjas College and Hindu College took the top three places.
    - Sources: S10, S13.
  - Prof. Deepak Kumar's quote about collaboration. Source: S10.

### Events and categories (`events.ts`)
- The 2026 sports were athletics, cricket, badminton, chess, blind chess and table tennis. Sources: S13, S14.
- Blind cricket was also held in 2026. Source: S10.
- Athletics had 100 m sprints and field events for the visual impairment classes B1, B2 and B3. Sources: S10, S11.
- Badminton had divisions for upper-limb, lower-limb, hearing-impaired and wheelchair athletes. Source: S10.
- The classification categories were visual, hearing, upper limb, lower limb and wheelchair. Source: S13.
- Cricket teams were mixed-gender, with all athletes playing on the same squads. Sources: S10, S11.
- Carrom was played in 2025. Sources: S8, S9.
- On-campus locations (Mittal Sports Complex for badminton, TT and chess) are inferred from the existing `components/MapSection.tsx`, not from a Sangam source.

### OAE (`about.ts`, `site.ts`)
- OAE's mission: "aims to empower students with disabilities", with academic accommodations and inclusive support for holistic growth. Source: S2.
- OAE's services: disability support, guidelines and policies, examination and interview guidelines, scholarships, accessible events, sensitisation and grievance redressal. Source: S1.
- NISHAAN is OAE's annual inclusive cultural event. Source: S2.
- Address: LH 124, Ground Floor, LHC, IIT Delhi, Hauz Khas, New Delhi 110016. Sources: S1, S4.
- Phone: 011-2654 8597 / +91-11-26548597. Sources: S1, S4.
- Email: oae@admin.iitd.ac.in (S1, S4) and oae@iitd.ac.in (S4).
- Office hours: 9:00 am – 5:30 pm, closed on Saturdays, Sundays and Government holidays. Source: S4.
- The accessible event guidelines (step-free routes, accessible restrooms, help desk, signage) are used in the FAQ. Source: S5.

### Team (`team.ts`)
All names come from S3, oae.iitd.ac.in/Teams. That page lists no individual emails or phone numbers.
- Prof. Deepak Kumar: Dean, Diversity & Inclusion
- Prof. Sujin Babu: Faculty Advisor
- Prof. Gourab Kar: Faculty Advisor
- Anoushka Augustine: Consultant, OAE
- Monu Kumar: Sr. Office Assistant
- Sashank Sekhar Sabat: Student Representative – SAC (PwD)

Photos are hosted on S3 (DigitalOcean CDN links). `image` is `null` until the assets workstream supplies local copies.

### Stats (`about.stats`)
- 250+ athletes (set by the Sangam team; press reports said about 300), 7 IITs and 6+ sports come from SANGAM 2026 (S10–S13).
- 3 editions: 2024, 2025 and 2026 (S6, S7).

## Needs confirmation from the Sangam team

1. **Next edition**: name/year (assumed "SANGAM 2027", edition #4), exact dates (placeholder 16–17 Jan 2027) and registration deadline.
2. **2024 participation numbers** (the first edition is recorded as 16 March 2024, from the OAE About page, S2).
3. **Venue(s)** for this edition, and the venue for each event (athletics ground, cricket ground, Mittal Sports Complex).
4. **Event list** for this edition. Does carrom return? Are any new sports added?
5. **Per-event details**: format, rules, team sizes, categories for athletics, table tennis, chess and carrom, and whether athletics includes non-visual classes.
6. **Eligibility**: students only? Is a disability certificate or UDID needed? Is a nomination from the institution needed? Is there an age limit?
7. **Registration**: process, fee (if any), escort/guide policy, and accommodation and travel support for outstation teams.
8. **Accessibility arrangements** at the fest: help desk, e-cart, accessible accommodation, sign-language interpretation.
9. **Student coordinators**: names, roles, photos and emails. These are currently placeholders such as "Overall Coordinator (TBA)".
10. **Consent** from the OAE faculty and staff to be listed on the site, plus their preferred contact details and photos.
11. **Public points of contact** for the About page contact cards.
12. **Dedicated Sangam email** (the Gmail account pending with Monu sir), plus any Sangam social media handles. None were found.
13. **Domain**: still a placeholder, and the code has two different values: `sangam.iitd.ac.in` (`lib/data/site.ts`) and `sangam-iitd.com` (`components/brand.ts`).
14. **Tagline**: the site uses "Where inclusion takes the field", from the SANGAM 2026 stage backdrop. Confirm it carries over to the next edition.
15. **2025 participant count discrepancy**: 110 vs 63 + 77 = 140, and 2026 is reported as ~300 vs 350+. The site uses "250+", as set by the Sangam team.
