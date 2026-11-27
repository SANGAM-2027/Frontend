// Site-wide facts for Sangam. Sources are listed in docs/CONTENT.md.

export interface ContactInfo {
  /** OAE office email (public, from oae.iitd.ac.in). */
  email: string;
  /** Alternate OAE email listed on the Contact Us page. */
  altEmail: string;
  /** Dedicated Sangam inbox, if/when one exists. */
  sangamEmail: string | null;
  phone: string;
  /** tel: href form of `phone`. */
  phoneHref: string;
  officeHours: string;
  address: {
    line1: string;
    line2: string;
    city: string;
    pincode: string;
    /** Single-line form, handy for footers. */
    full: string;
  };
}

export interface SocialLink {
  platform: "instagram" | "linkedin" | "facebook" | "youtube" | "x" | "website";
  label: string;
  href: string;
}

export interface Venue {
  name: string;
  campus: string;
  address: string;
  mapUrl: string;
}

export interface EditionDates {
  /** ISO date (YYYY-MM-DD). */
  start: string;
  /** ISO date (YYYY-MM-DD). */
  end: string;
  /** Human-readable form for display. */
  display: string;
  confirmed: boolean;
}

export interface SiteConfig {
  name: string;
  /** Name as styled in press/OAE material. */
  displayName: string;
  fullName: string;
  tagline: string;
  description: string;
  edition: {
    year: number;
    /** Ordinal edition number, counting the first edition (2024) as 1. */
    number: number;
    label: string;
  };
  dates: EditionDates;
  registrationDeadline: string | null;
  venue: Venue;
  organiser: {
    name: string;
    shortName: string;
    parent: string;
    institute: string;
    url: string;
    instituteUrl: string;
  };
  contact: ContactInfo;
  socials: SocialLink[];
  url: string;
}

export const site: SiteConfig = {
  name: "Sangam",
  displayName: "SANGAM",
  fullName: "SANGAM — Inclusive Inter-College Sports Meet, IIT Delhi",
  // From the SANGAM 2026 branding (stage backdrop). TODO(confirm): whether it carries over to 2027.
  tagline: "Where inclusion takes the field",
  description:
    "SANGAM is IIT Delhi's inclusive inter-college sports meet for students with disabilities, organised by the Office of Accessible Education (OAE) under the Office of Diversity & Inclusion.",
  edition: {
    // TODO(confirm): assumes the next edition is SANGAM 2027 (editions so far: 2024, Mar 2025, Jan 2026).
    year: 2027,
    number: 4,
    label: "SANGAM 2027",
  },
  dates: {
    // TODO(confirm): placeholder dates. SANGAM 2026 was held 17–18 Jan 2026; the 2027 dates are not announced.
    start: "2027-01-16",
    end: "2027-01-17",
    display: "January 2027 (dates to be announced)",
    confirmed: false,
  },
  // TODO(confirm): registration deadline not announced.
  registrationDeadline: null,
  venue: {
    // TODO(confirm): SANGAM 2026 used Mittal Sports Complex (per an event listing); confirm for this edition.
    name: "Mittal Sports Complex",
    campus: "IIT Delhi",
    address: "Indian Institute of Technology Delhi, Hauz Khas, New Delhi 110016",
    mapUrl: "https://maps.google.com/?q=Mittal+Sports+Complex+IIT+Delhi",
  },
  organiser: {
    name: "Office of Accessible Education",
    shortName: "OAE",
    parent: "Office of Diversity & Inclusion",
    institute: "Indian Institute of Technology Delhi",
    url: "https://oae.iitd.ac.in",
    instituteUrl: "https://home.iitd.ac.in",
  },
  contact: {
    email: "oae@admin.iitd.ac.in",
    altEmail: "oae@iitd.ac.in",
    // TODO(confirm): dedicated Sangam Gmail account pending (see PLAN.md open items).
    sangamEmail: null,
    phone: "+91-11-2654 8597",
    phoneHref: "tel:+911126548597",
    officeHours: "Mon–Fri, 9:00 am – 5:30 pm (closed on Saturdays, Sundays and Government holidays)",
    address: {
      line1: "Office of Accessible Education, LH 124, Ground Floor, LHC",
      line2: "Indian Institute of Technology Delhi, Hauz Khas",
      city: "New Delhi",
      pincode: "110016",
      full: "Office of Accessible Education, LH 124, Ground Floor, LHC, IIT Delhi, Hauz Khas, New Delhi 110016",
    },
  },
  // TODO(confirm): no official Sangam social handles found. Only the OAE website is confirmed.
  socials: [
    { platform: "website", label: "Office of Accessible Education", href: "https://oae.iitd.ac.in" },
  ],
  // TODO(confirm): domain not yet purchased (see PLAN.md open items).
  url: "https://sangam.iitd.ac.in",
};
