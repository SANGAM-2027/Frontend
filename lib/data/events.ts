// Sangam events (para-sports). Sources are listed in docs/CONTENT.md.
// SANGAM 27 event list, in display order. The ids are the backend event keys
// (Backend src/editions/event-catalog.ts and migration 0006); keep the two in step.
// TODO(confirm): categories and formats for the upcoming edition.

/** Disability classes used for fair competition at SANGAM 2026. */
export type DisabilityClass =
  | "visual-b1"
  | "visual-b2"
  | "visual-b3"
  | "visual"
  | "hearing"
  | "upper-limb"
  | "lower-limb"
  | "wheelchair"
  | "diverse"
  | "open";

export const disabilityClassLabels: Record<DisabilityClass, string> = {
  "visual-b1": "Visual impairment – B1 (totally blind)",
  "visual-b2": "Visual impairment – B2 (partially sighted)",
  "visual-b3": "Visual impairment – B3 (partially sighted)",
  visual: "Visual impairment (B1–B3)",
  hearing: "Hearing impairment",
  "upper-limb": "Upper-limb impairment",
  "lower-limb": "Lower-limb impairment",
  wheelchair: "Wheelchair users",
  diverse: "Diverse disabilities (mixed)",
  open: "Open to all students with disabilities",
};

export type EventCategory = "athletics" | "team" | "racquet" | "mind" | "indoor";

/** Keys map to files in public/icons/sports/. `null` means no icon exists yet. */
export type SportIconKey =
  | "athletics"
  | "cricket"
  | "badminton"
  | "chess"
  | "table-tennis"
  | "basketball";

export const sportIcons: Record<SportIconKey, string> = {
  athletics: "/icons/sports/athletics_icon.png",
  cricket: "/icons/sports/cricket_icon.png",
  badminton: "/icons/sports/badminton_icon.png",
  chess: "/icons/sports/chess_icon.png",
  "table-tennis": "/icons/sports/tt_icon.png",
  basketball: "/icons/sports/basketball_icon.png",
};

/**
 * "current": on the latest (2026) event list and expected for the next edition.
 * "past": played at an earlier edition only; not (yet) confirmed for the next one.
 */
export type EventStatus = "current" | "past";

export interface SangamEvent {
  id: string;
  /** Display name (same role as `title` in components/Events.tsx). */
  name: string;
  category: EventCategory;
  /** Disability classes this event is run for. */
  classes: DisabilityClass[];
  /** Plain-language eligibility note. */
  eligibility: string;
  format: string;
  venue: string;
  description: string;
  icon: SportIconKey | null;
  /** Resolved icon path, or null (same role as `image` in components/Events.tsx). */
  image: string | null;
  teamEvent: boolean;
  /** Editions this event has appeared in (from press coverage). */
  pastEditions: number[];
  status: EventStatus;
}

const icon = (key: SportIconKey | null) => (key ? sportIcons[key] : null);

const VENUE_TBA = "IIT Delhi (venue TBA)";

export const events: SangamEvent[] = [
  {
    id: "sprint",
    name: "Sprint",
    category: "athletics",
    // TODO(confirm): only B1–B3 visual classes are confirmed by press; other classes are assumed.
    classes: ["visual-b1", "visual-b2", "visual-b3", "lower-limb", "upper-limb", "hearing"],
    eligibility:
      "Students with disabilities, grouped by classification. Visually impaired athletes compete in B1, B2 and B3 classes.",
    // TODO(confirm): distances (2026 had 100 m sprints).
    format: "100 m sprint, by category",
    // TODO(confirm): venue (likely the IIT Delhi athletics ground).
    venue: VENUE_TBA,
    description: "Track sprints with separate classes for visual impairment (B1–B3) and other disabilities.",
    icon: "athletics",
    image: icon("athletics"),
    teamEvent: false,
    pastEditions: [2024, 2025, 2026],
    status: "current",
  },
  {
    id: "blind-cricket",
    name: "Blind Cricket",
    category: "team",
    classes: ["visual-b1", "visual-b2", "visual-b3"],
    eligibility: "Students with visual impairment (B1–B3).",
    // TODO(confirm): format and rules (e.g. audible ball, B1/B2/B3 squad mix).
    format: "Inter-college team matches with an audible ball",
    venue: VENUE_TBA,
    description:
      "A crowd favourite at SANGAM, played with an audible ball.",
    icon: "cricket",
    image: icon("cricket"),
    teamEvent: true,
    pastEditions: [2024, 2025, 2026],
    status: "current",
  },
  {
    id: "blind-chess",
    name: "Blind Chess",
    category: "mind",
    classes: ["visual-b1", "visual-b2", "visual-b3"],
    eligibility: "Students with visual impairment.",
    // TODO(confirm): format and time control.
    format: "Individual tournament on tactile chess boards",
    // TODO(confirm): venue.
    venue: "Mittal Sports Complex",
    description:
      "Chess for players with visual impairment, played on tactile boards.",
    icon: "chess",
    image: icon("chess"),
    teamEvent: false,
    pastEditions: [2025, 2026],
    status: "current",
  },
  {
    id: "cricket",
    name: "Cricket",
    category: "team",
    classes: ["diverse"],
    eligibility:
      "Mixed teams of students with diverse disabilities; mixed-gender squads where everyone plays together.",
    // TODO(confirm): squad size, overs and rules.
    format: "Inter-college team tournament with mixed-gender squads",
    // TODO(confirm): venue (likely the IIT Delhi cricket ground).
    venue: VENUE_TBA,
    description:
      "An inclusive cricket tournament where athletes with different disabilities and genders share the same squads.",
    icon: "cricket",
    image: icon("cricket"),
    teamEvent: true,
    pastEditions: [2026],
    status: "current",
  },
  {
    id: "chess",
    name: "Chess",
    category: "mind",
    classes: ["open"],
    eligibility: "Students with disabilities.",
    // TODO(confirm): format (Swiss/knockout) and time control.
    format: "Individual tournament",
    // TODO(confirm): venue.
    venue: "Mittal Sports Complex",
    description: "Individual chess, open to students with disabilities.",
    icon: "chess",
    image: icon("chess"),
    teamEvent: false,
    pastEditions: [2024, 2026],
    status: "current",
  },
  {
    id: "badminton",
    name: "Badminton",
    category: "racquet",
    classes: ["upper-limb", "lower-limb", "hearing", "wheelchair"],
    eligibility:
      "Students with upper-limb, lower-limb or hearing impairments, and wheelchair users, in separate divisions.",
    // TODO(confirm): singles/doubles and scoring format.
    format: "Singles, in separate divisions by classification",
    // TODO(confirm): venue (Mittal Sports Complex hosts badminton on campus).
    venue: "Mittal Sports Complex",
    description:
      "Divisions for upper-limb, lower-limb, hearing-impaired and wheelchair athletes.",
    icon: "badminton",
    image: icon("badminton"),
    teamEvent: false,
    pastEditions: [2025, 2026],
    status: "current",
  },
  {
    id: "table-tennis",
    name: "Table Tennis",
    category: "racquet",
    classes: ["open"],
    eligibility: "Students with disabilities; categories to be announced.",
    // TODO(confirm): categories and format.
    format: "Singles knockout",
    // TODO(confirm): venue.
    venue: "Mittal Sports Complex",
    description: "Fast-paced table tennis with gold and silver for the top finishers.",
    icon: "table-tennis",
    image: icon("table-tennis"),
    teamEvent: false,
    pastEditions: [2025, 2026],
    status: "current",
  },
  {
    id: "javelin-throw",
    name: "Javelin Throw",
    category: "athletics",
    // TODO(confirm): classes.
    classes: ["visual-b1", "visual-b2", "visual-b3", "lower-limb", "upper-limb", "hearing", "wheelchair"],
    eligibility: "Students with disabilities, grouped by classification, including seated throwers.",
    // TODO(confirm): format and number of attempts.
    format: "Individual field event, by category",
    // TODO(confirm): venue (likely the IIT Delhi athletics ground).
    venue: VENUE_TBA,
    description: "A field event with standing and seated classes, so wheelchair users can compete too.",
    icon: "athletics",
    image: icon("athletics"),
    teamEvent: false,
    pastEditions: [],
    status: "current",
  },
  {
    id: "long-jump",
    name: "Long Jump",
    category: "athletics",
    // TODO(confirm): classes.
    classes: ["visual-b1", "visual-b2", "visual-b3", "lower-limb", "upper-limb", "hearing"],
    eligibility: "Students with disabilities, grouped by classification.",
    // TODO(confirm): format and number of attempts.
    format: "Individual field event, by category",
    // TODO(confirm): venue (likely the IIT Delhi athletics ground).
    venue: VENUE_TBA,
    description: "A field event with separate classes for visual impairment and other disabilities.",
    icon: "athletics",
    image: icon("athletics"),
    teamEvent: false,
    pastEditions: [],
    status: "current",
  },
  {
    id: "shotput",
    name: "Shotput",
    category: "athletics",
    // TODO(confirm): classes.
    classes: ["visual-b1", "visual-b2", "visual-b3", "lower-limb", "upper-limb", "hearing", "wheelchair"],
    eligibility: "Students with disabilities, grouped by classification, including seated throwers.",
    // TODO(confirm): format and number of attempts.
    format: "Individual field event, by category",
    // TODO(confirm): venue (likely the IIT Delhi athletics ground).
    venue: VENUE_TBA,
    description: "A field event with standing and seated classes, so wheelchair users can compete too.",
    icon: "athletics",
    image: icon("athletics"),
    teamEvent: false,
    pastEditions: [],
    status: "current",
  },
];

export const currentEvents = events.filter((e) => e.status === "current");
export const pastEvents = events.filter((e) => e.status === "past");

/** Short, plain-language summary of an event's disability classes. */
export function classesSummary(e: SangamEvent): string {
  const visual = e.classes.filter((c) => c.startsWith("visual-"));
  const parts: string[] = [];
  if (visual.length === 3) parts.push(disabilityClassLabels.visual);
  else visual.forEach((c) => parts.push(disabilityClassLabels[c]));
  e.classes
    .filter((c) => !c.startsWith("visual-"))
    .forEach((c) => parts.push(disabilityClassLabels[c]));
  return parts.join("; ");
}

export const getEventById = (id: string): SangamEvent | undefined =>
  events.find((e) => e.id === id);
