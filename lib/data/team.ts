// Sangam / OAE team. Sources are listed in docs/CONTENT.md.
// Names are used only where oae.iitd.ac.in/Teams lists them. Student coordinators are placeholders.

export type TeamGroup = "leadership" | "faculty" | "oae-staff" | "student-coordinators";

export interface TeamMember {
  name: string;
  role: string;
  /** Academic department, shown as a line under the role. */
  department?: string;
  group: TeamGroup;
  /** Path under public/, or null until a photo is supplied. */
  image: string | null;
  email?: string;
  phone?: string;
  linkedin?: string;
  /** False for role placeholders that still need a real person. */
  confirmed: boolean;
}

export const teamGroupLabels: Record<TeamGroup, string> = {
  leadership: "Leadership",
  faculty: "Faculty Advisors",
  "oae-staff": "Office of Accessible Education",
  "student-coordinators": "Student Organising Team",
};

export const teamGroupOrder: TeamGroup[] = [
  "leadership",
  "faculty",
  "oae-staff",
  "student-coordinators",
];

export const team: TeamMember[] = [
  // From https://oae.iitd.ac.in/Teams (photos hosted there; assets workstream to supply local copies).
  // TODO(confirm): whether each person wants to be listed on the Sangam site, and their Sangam roles.
  {
    name: "Prof. Deepak Kumar",
    role: "Dean, Diversity & Inclusion",
    department: "Centre for Automotive Research and Tribology (CART)",
    group: "leadership",
    image: null,
    confirmed: true,
  },
  {
    name: "Prof. Sujin B. Babu",
    role: "Faculty Advisor, OAE",
    department: "Department of Physics",
    group: "faculty",
    image: null,
    confirmed: true,
  },
  {
    name: "Prof. Gourab Kar",
    role: "Faculty Advisor, OAE",
    department: "Department of Design",
    group: "faculty",
    image: null,
    confirmed: true,
  },
  {
    name: "Anoushka Augustine",
    role: "Consultant, OAE",
    group: "oae-staff",
    image: null,
    confirmed: true,
  },
  {
    name: "Monu Kumar",
    role: "Sr. Office Assistant, OAE",
    group: "oae-staff",
    image: null,
    confirmed: true,
  },
  {
    name: "Sashank Sekhar Sabat",
    role: "Student Representative – SAC (PwD)",
    group: "student-coordinators",
    image: null,
    confirmed: true,
  },
  // TODO(confirm): Sangam student coordinator names, photos and emails.
  { name: "Overall Coordinator (TBA)", role: "Overall Coordinator", group: "student-coordinators", image: null, confirmed: false },
  { name: "Events Coordinator (TBA)", role: "Events Coordinator", group: "student-coordinators", image: null, confirmed: false },
  { name: "Hospitality Coordinator (TBA)", role: "Hospitality & Accessibility Coordinator", group: "student-coordinators", image: null, confirmed: false },
  { name: "Media & Publicity Coordinator (TBA)", role: "Media & Publicity Coordinator", group: "student-coordinators", image: null, confirmed: false },
  { name: "Volunteers Coordinator (TBA)", role: "Volunteers Coordinator", group: "student-coordinators", image: null, confirmed: false },
];

export const teamByGroup = (group: TeamGroup): TeamMember[] =>
  team.filter((m) => m.group === group);

/** Primary contacts for the About page "Contact Us" cards. */
// TODO(confirm): who should be the public points of contact.
export const primaryContacts: TeamMember[] = team.filter(
  (m) => m.group === "faculty" || m.name === "Overall Coordinator (TBA)",
);
