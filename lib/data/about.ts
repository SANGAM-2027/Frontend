// About Sangam / OAE. Sources are listed in docs/CONTENT.md.

/** Icon keys map to lucide-react icons in the UI (e.g. Users, School, Trophy, Calendar). */
export type StatIcon = "users" | "school" | "trophy" | "calendar" | "medal";

export interface Stat {
  /** Display value, e.g. "250+". */
  number: string;
  label: string;
  icon: StatIcon;
  /** Which edition the figure comes from. */
  note?: string;
}

export interface Edition {
  year: number;
  label: string;
  /** Human-readable date. */
  date: string;
  participants: string | null;
  institutions: string | null;
  highlights: string[];
  chiefGuest?: string;
}

export interface AboutContent {
  sangam: {
    heading: string;
    paragraphs: string[];
  };
  oae: {
    heading: string;
    paragraphs: string[];
    url: string;
  };
  mission: {
    heading: string;
    points: string[];
  };
  stats: Stat[];
  history: Edition[];
  pastInstitutions: string[];
}

export const about: AboutContent = {
  sangam: {
    heading: "The Spirit of Sangam",
    paragraphs: [
      "SANGAM is IIT Delhi's inclusive inter-college sports meet for students with disabilities. It was introduced to boost the involvement of students with disabilities in extracurricular activities and to kickstart inclusivity in sports at IIT Delhi. The first edition was held on 16 March 2024.",
      "Organised by the Office of Accessible Education (OAE) under the Office of Diversity & Inclusion, SANGAM brings together athletes with disabilities from IITs, central universities and colleges across the NCR to compete in athletics, cricket, blind cricket, badminton, chess, blind chess, table tennis and more, with classification categories so that competition is fair.",
      "SANGAM 2026 drew more than 250 student athletes from seven IITs, the University of Delhi, JNU and colleges across the NCR. IIT Delhi aims to grow SANGAM into a pan-India inclusive sports platform and invites more institutions to join.",
    ],
  },
  oae: {
    heading: "About the Office of Accessible Education",
    paragraphs: [
      "The Office of Accessible Education (OAE) at IIT Delhi aims to empower students with disabilities, offering academic accommodations and inclusive support so that they can grow holistically.",
      "OAE works under the Office of Diversity & Inclusion. Its work includes disability support services, inclusive guidelines and policies, examination and interview guidelines for students with disabilities, scholarships, accessible event guidelines, sensitisation activities and a grievance redressal channel. It also organises SANGAM and NISHAAN, an annual inclusive cultural event.",
    ],
    url: "https://oae.iitd.ac.in",
  },
  mission: {
    heading: "Our Mission",
    points: [
      "Give students with disabilities a competitive, welcoming stage to play sport.",
      "Build inclusive, mixed-gender teams where everyone competes together.",
      "Use fair classification categories so every athlete competes on an equal footing.",
      "Grow SANGAM into a pan-India inclusive sports platform.",
    ],
  },
  stats: [
    { number: "250+", label: "Athletes", icon: "users", note: "SANGAM 2026" },
    { number: "7", label: "IITs", icon: "school", note: "SANGAM 2026" },
    { number: "6+", label: "Sports", icon: "trophy", note: "SANGAM 2026" },
    { number: "3", label: "Editions", icon: "calendar", note: "2024, 2025, 2026" },
  ],
  history: [
    {
      // Source: OAE About page, https://oae.iitd.ac.in/about (milestones: "16th Mar 2024: SANGAM, the first
      // sports event for persons with disabilities"; SANGAM 2024 tab: "IIT Delhi hosted its inaugural inclusive
      // inter-college sports event 'SANGAM' welcoming students with disabilities from universities across Delhi/NCR").
      year: 2024,
      label: "SANGAM 2024",
      date: "16 March 2024",
      participants: null,
      institutions: "JNU, Kirori Mal College (DU), Ashoka University and other Delhi/NCR institutions",
      highlights: [
        "The first edition: IIT Delhi's inaugural inclusive inter-college sports event, welcoming students with disabilities from universities across Delhi/NCR",
        "Relay, table tennis, carrom, blind chess and blind cricket",
        "Students from Jawaharlal Nehru University, Kirori Mal College (Delhi University) and Ashoka University took part",
      ],
      chiefGuest: "Prof. Rangan Banerjee, Director, IIT Delhi",
    },
    {
      year: 2025,
      label: "SANGAM 2025",
      date: "1 March 2025",
      participants: "110",
      institutions: "25",
      highlights: [
        "100 m race, 400 m relay, carrom, table tennis, badminton and blind chess on tactile boards",
        "Blind cricket match won by Kirori Mal College",
        "Students with visual, locomotor, hearing and invisible disabilities and low vision took part",
      ],
    },
    {
      year: 2026,
      label: "SANGAM 2026",
      date: "17–18 January 2026",
      participants: "250+",
      institutions: "7 IITs, DU, JNU and NCR colleges",
      highlights: [
        "Inaugurated by Prof. Rangan Banerjee, Director, IIT Delhi",
        "Cricket (diverse disabilities): IIT Kanpur champions, IIT Delhi runners-up",
        "Blind cricket: Ramjas College (DU) champions, JNU second",
        "Chess: IIT Delhi top honours; Blind chess: Kirori Mal, Ramjas and Hindu Colleges swept the podium",
      ],
      chiefGuest:
        "Sharad Kumar, para high jumper, Arjuna Awardee and silver medallist at the Paris 2024 Paralympics",
    },
  ],
  pastInstitutions: [
    "IIT Delhi",
    "IIT Kanpur",
    "IIT Madras",
    "IIT Kharagpur",
    "IIT Roorkee",
    "IIT Hyderabad",
    "IIT Gandhinagar",
    "University of Delhi",
    "Jawaharlal Nehru University",
    "IGNOU",
    "Ashoka University",
    "Amity University",
    "Kirori Mal College",
    "Ramjas College",
    "Hindu College",
    "Hansraj College",
    "Lady Shri Ram College",
    "Miranda House",
    "Indraprastha College for Women",
    "Janki Devi Memorial College",
    "Satyawati College",
    "Khalsa College",
    "Shivaji College",
  ],
};
