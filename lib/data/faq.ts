// Sangam FAQ. Sources are listed in docs/CONTENT.md.
// Answers are plain text (optionally with bullet points) so components can render them
// without JSX in the data layer.

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  bullets?: string[];
  /** False when the answer contains placeholders awaiting confirmation. */
  confirmed: boolean;
}

export const faqs: FaqItem[] = [
  {
    id: "what-is-sangam",
    question: "What is SANGAM?",
    answer:
      "SANGAM is IIT Delhi's inclusive inter-college sports meet for students with disabilities, organised by the Office of Accessible Education (OAE) under the Office of Diversity & Inclusion.",
    confirmed: true,
  },
  {
    id: "who-can-participate",
    question: "Who can participate?",
    // TODO(confirm): exact eligibility rules (students only? UDID / disability certificate needed? alumni/staff?).
    answer:
      "SANGAM is open to students with disabilities enrolled in colleges and universities. Past editions welcomed athletes from IITs, the University of Delhi, JNU and colleges across the NCR.",
    bullets: [
      "A valid college/university student ID",
      "A disability certificate or UDID card (to confirm with the organisers)",
      "Nomination or confirmation from your institution (to confirm with the organisers)",
    ],
    confirmed: false,
  },
  {
    id: "categories",
    question: "How are athletes grouped into categories?",
    answer:
      "Athletes compete in classification categories so that competition is fair. SANGAM 2026 used categories for visual impairment (B1, B2, B3), hearing impairment, upper-limb impairment, lower-limb impairment and wheelchair users. Some events, like cricket, use mixed teams of athletes with diverse disabilities.",
    confirmed: true,
  },
  {
    id: "which-sports",
    question: "Which sports are included?",
    // TODO(confirm): final list for this edition.
    answer:
      "Sports include athletics, cricket, blind cricket, badminton, table tennis, chess, blind chess and basketball. The final list for this edition will be announced on the Events page.",
    confirmed: false,
  },
  {
    id: "mixed-teams",
    question: "Are teams mixed-gender?",
    answer:
      "Yes. At SANGAM 2026 the cricket teams were gender-inclusive, with all athletes competing together on the same squads.",
    confirmed: true,
  },
  {
    id: "dates-venue",
    question: "When and where is SANGAM held?",
    // TODO(confirm): dates and venue for this edition.
    answer:
      "SANGAM takes place on the IIT Delhi campus in Hauz Khas, New Delhi. SANGAM 2026 was held on 17–18 January 2026 at the Mittal Sports Complex. Dates for the next edition will be announced soon.",
    confirmed: false,
  },
  {
    id: "registration",
    question: "How do I register?",
    // TODO(confirm): registration process, deadline and fee (if any).
    answer:
      "Register through the Register page on this website. Registrations for the next edition will open once dates are announced.",
    confirmed: false,
  },
  {
    id: "escorts",
    question: "Can I bring an escort or support person?",
    // TODO(confirm): escort policy.
    answer:
      "Athletes who need a support person, guide or escort can add them during registration. Please tell us your needs early so we can plan.",
    confirmed: false,
  },
  {
    id: "accessibility",
    question: "What accessibility support is available on campus?",
    // TODO(confirm): specific arrangements (e-cart, help desk, accessible accommodation) for the fest.
    answer:
      "OAE follows IIT Delhi's accessible event guidelines: step-free routes, accessible restrooms, clear signage and an accessibility help desk. Let us know any specific requirement while registering, or contact OAE directly.",
    confirmed: false,
  },
  {
    id: "accommodation",
    question: "Is accommodation provided for outstation participants?",
    // TODO(confirm): accommodation policy and charges.
    answer:
      "Details on accommodation for participants travelling from outside Delhi will be shared with registered teams.",
    confirmed: false,
  },
  {
    id: "contact",
    question: "Whom do I contact with questions?",
    answer:
      "Write to the Office of Accessible Education at oae@admin.iitd.ac.in or call 011-2654 8597 (Mon–Fri, 9:00 am – 5:30 pm). The office is at LH 124, Ground Floor, Lecture Hall Complex, IIT Delhi.",
    confirmed: true,
  },
];
