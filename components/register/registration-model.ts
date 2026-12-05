import type {
    AccessibilityNeed,
    DisabilityCategory,
    FoodPreference,
    RegistrationPayload,
    RegistrationType,
} from "@/lib/api";
import type { SummaryError } from "./FormFields";
import { optionId } from "./FormFields";

export const REGISTRATION_TYPES: { value: RegistrationType; label: string; description: string }[] = [
    { value: "individual", label: "Individual participant", description: "Compete in one or more individual events." },
    { value: "team", label: "Team", description: "Register a team as captain and add your team members." },
    { value: "escort", label: "Escort / companion", description: "Accompany and support a participant during the fest." },
    { value: "official", label: "Official (referee)", description: "Help officiate or referee events." },
    { value: "volunteer", label: "Volunteer", description: "Help run Sangam on the ground." },
];

export const DISABILITY_CATEGORIES: { value: DisabilityCategory; label: string }[] = [
    { value: "locomotor", label: "Locomotor disability" },
    { value: "visual", label: "Visual impairment (blind / low vision)" },
    { value: "hearing-speech", label: "Hearing or speech impairment" },
    { value: "intellectual-developmental", label: "Intellectual or developmental disability" },
    { value: "multiple", label: "Multiple disabilities" },
    { value: "other", label: "Other" },
];

export const ACCESSIBILITY_NEEDS: { value: AccessibilityNeed; label: string }[] = [
    { value: "wheelchair-access", label: "Wheelchair access" },
    { value: "sign-language-interpreter", label: "Sign-language interpreter" },
    { value: "screen-reader-material", label: "Screen-reader friendly material" },
    { value: "accessible-accommodation", label: "Accessible accommodation" },
    { value: "escort-required", label: "Escort required" },
    { value: "dietary-needs", label: "Dietary needs" },
];

export const FOOD_PREFERENCES: { value: FoodPreference; label: string }[] = [
    { value: "veg", label: "Vegetarian" },
    { value: "non-veg", label: "Non-vegetarian" },
    { value: "jain", label: "Jain" },
    { value: "other", label: "Other" },
];

export const GENDERS = [
    { value: "female", label: "Female" },
    { value: "male", label: "Male" },
    { value: "non-binary", label: "Non-binary" },
    { value: "other", label: "Other" },
    { value: "prefer-not-to-say", label: "Prefer not to say" },
];

export interface MemberState {
    key: string;
    name: string;
    age: string;
    disabilityCategory: DisabilityCategory | "";
}

export interface FormState {
    registrationType: RegistrationType | "";
    fullName: string;
    email: string;
    phone: string;
    institution: string;
    city: string;
    gender: string;
    age: string;
    accompanying: string;
    disabilityCategory: DisabilityCategory | "";
    disabilityOther: string;
    udid: string;
    assistiveDevices: string;
    accessibilityNeeds: AccessibilityNeed[];
    accessibilityNotes: string;
    events: string[];
    teamName: string;
    members: MemberState[];
    emergencyName: string;
    emergencyRelation: string;
    emergencyPhone: string;
    food: FoodPreference | "";
    foodOther: string;
    consentAccurate: boolean;
    consentMedical: boolean;
    consentMedia: boolean;
    consentData: boolean;
}

let memberCounter = 0;
export function newMember(): MemberState {
    memberCounter += 1;
    return { key: `m${memberCounter}`, name: "", age: "", disabilityCategory: "" };
}

export const initialState: FormState = {
    registrationType: "",
    fullName: "",
    email: "",
    phone: "",
    institution: "",
    city: "",
    gender: "",
    age: "",
    accompanying: "",
    disabilityCategory: "",
    disabilityOther: "",
    udid: "",
    assistiveDevices: "",
    accessibilityNeeds: [],
    accessibilityNotes: "",
    events: [],
    teamName: "",
    members: [],
    emergencyName: "",
    emergencyRelation: "",
    emergencyPhone: "",
    food: "",
    foodOther: "",
    consentAccurate: false,
    consentMedical: false,
    consentMedia: false,
    consentData: false,
};

export const STEPS = [
    { id: "type", title: "Registration type" },
    { id: "personal", title: "Your details" },
    { id: "accessibility", title: "Disability & access needs" },
    { id: "events", title: "Events" },
    { id: "final", title: "Emergency contact & consent" },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

/** Athletes (individual or team) must give disability info and pick events. */
export function isAthlete(t: FormState["registrationType"]) {
    return t === "individual" || t === "team";
}

/** Escorts and volunteers do not register for events. */
export function choosesEvents(t: FormState["registrationType"]) {
    return t === "individual" || t === "team" || t === "official";
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validPhone(v: string) {
    const digits = v.replace(/[\s\-()]/g, "");
    return /^\+?\d{10,15}$/.test(digits);
}

function validAge(v: string, min: number, max: number) {
    if (!/^\d{1,3}$/.test(v.trim())) return false;
    const n = Number(v);
    return n >= min && n <= max;
}

export const FIELD_IDS = {
    registrationType: "reg-type",
    fullName: "reg-full-name",
    email: "reg-email",
    phone: "reg-phone",
    institution: "reg-institution",
    city: "reg-city",
    gender: "reg-gender",
    age: "reg-age",
    accompanying: "reg-accompanying",
    disabilityCategory: "reg-disability-category",
    disabilityOther: "reg-disability-other",
    udid: "reg-udid",
    assistiveDevices: "reg-assistive-devices",
    accessibilityNeeds: "reg-access-needs",
    accessibilityNotes: "reg-access-notes",
    events: "reg-events",
    teamName: "reg-team-name",
    members: "reg-team-members",
    emergencyName: "reg-emergency-name",
    emergencyRelation: "reg-emergency-relation",
    emergencyPhone: "reg-emergency-phone",
    food: "reg-food",
    foodOther: "reg-food-other",
    consentAccurate: "reg-consent-accurate",
    consentMedical: "reg-consent-medical",
    consentMedia: "reg-consent-media",
    consentData: "reg-consent-data",
} as const;

export function memberFieldId(key: string, field: "name" | "age" | "disability") {
    return `reg-member-${key}-${field}`;
}

/** Errors keyed by field id, in display order. */
export type Errors = Record<string, string>;

export function validateStep(step: StepId, s: FormState): Errors {
    const e: Errors = {};
    const F = FIELD_IDS;
    switch (step) {
        case "type":
            if (!s.registrationType) e[F.registrationType] = "Choose a registration type.";
            break;
        case "personal":
            if (!s.fullName.trim()) e[F.fullName] = "Enter your full name.";
            if (!s.email.trim()) e[F.email] = "Enter your email address.";
            else if (!EMAIL_RE.test(s.email.trim()))
                e[F.email] = "Enter an email address in the format name@example.com.";
            if (!s.phone.trim()) e[F.phone] = "Enter your phone number.";
            else if (!validPhone(s.phone))
                e[F.phone] = "Enter a phone number with 10 to 15 digits, for example 98765 43210.";
            if (!s.institution.trim()) e[F.institution] = "Enter your institution or organisation.";
            if (!s.city.trim()) e[F.city] = "Enter your city.";
            if (!s.age.trim()) e[F.age] = "Enter your age.";
            else if (!validAge(s.age, 8, 100)) e[F.age] = "Enter an age between 8 and 100, in years.";
            if (s.registrationType === "escort" && !s.accompanying.trim())
                e[F.accompanying] = "Enter the name of the participant you will accompany.";
            break;
        case "accessibility":
            if (isAthlete(s.registrationType) && !s.disabilityCategory)
                e[F.disabilityCategory] = "Choose a disability category.";
            if (s.disabilityCategory === "other" && !s.disabilityOther.trim())
                e[F.disabilityOther] = "Describe your disability category.";
            if (s.udid.trim() && !/^[A-Za-z0-9\-/ ]{4,40}$/.test(s.udid.trim()))
                e[F.udid] = "The UDID or certificate number can only contain letters, numbers, spaces, - and /.";
            break;
        case "events":
            if (isAthlete(s.registrationType) && s.events.length === 0)
                e[F.events] = "Choose at least one event.";
            if (s.registrationType === "team") {
                if (!s.teamName.trim()) e[F.teamName] = "Enter a team name.";
                if (s.members.length === 0)
                    e[F.members] = "Add at least one team member besides yourself.";
                s.members.forEach((m, i) => {
                    if (!m.name.trim())
                        e[memberFieldId(m.key, "name")] = `Enter the name of team member ${i + 1}.`;
                    if (m.age.trim() && !validAge(m.age, 8, 100))
                        e[memberFieldId(m.key, "age")] = `Enter an age between 8 and 100 for team member ${i + 1}.`;
                });
            }
            break;
        case "final":
            if (!s.emergencyName.trim()) e[F.emergencyName] = "Enter the name of your emergency contact.";
            if (!s.emergencyRelation.trim())
                e[F.emergencyRelation] = "Enter how your emergency contact is related to you.";
            if (!s.emergencyPhone.trim()) e[F.emergencyPhone] = "Enter your emergency contact's phone number.";
            else if (!validPhone(s.emergencyPhone))
                e[F.emergencyPhone] = "Enter an emergency phone number with 10 to 15 digits.";
            if (!s.food) e[F.food] = "Choose a food preference.";
            if (s.food === "other" && !s.foodOther.trim()) e[F.foodOther] = "Describe your food preference.";
            if (!s.consentAccurate) e[F.consentAccurate] = "Confirm that the information you gave is accurate.";
            if (isAthlete(s.registrationType) && !s.consentMedical)
                e[F.consentMedical] = "Confirm that you are medically fit to take part.";
            if (!s.consentData) e[F.consentData] = "Agree to the use of your data for organising Sangam.";
            break;
    }
    return e;
}

/** Turn an Errors map into summary entries; radio/checkbox groups link to their first option. */
export function toSummary(errors: Errors, s: FormState, eventIds: string[]): SummaryError[] {
    return Object.entries(errors).map(([id, message]) => {
        let targetId = id;
        if (id === FIELD_IDS.registrationType)
            targetId = optionId(id, s.registrationType || REGISTRATION_TYPES[0].value);
        else if (id === FIELD_IDS.food) targetId = optionId(id, s.food || FOOD_PREFERENCES[0].value);
        else if (id === FIELD_IDS.events && eventIds[0]) targetId = optionId(id, eventIds[0]);
        else if (id === FIELD_IDS.members) targetId = "reg-add-member";
        return { targetId, message };
    });
}

function optionalStr(v: string) {
    const t = v.trim();
    return t ? t : undefined;
}

export function toPayload(s: FormState): RegistrationPayload {
    if (!s.registrationType || !s.food) throw new Error("Form is incomplete");
    const type = s.registrationType;
    return {
        registrationType: type,
        personal: {
            fullName: s.fullName.trim(),
            email: s.email.trim(),
            phone: s.phone.trim(),
            institution: s.institution.trim(),
            city: s.city.trim(),
            gender: optionalStr(s.gender),
            age: Number(s.age),
        },
        disability: s.disabilityCategory
            ? {
                  category: s.disabilityCategory,
                  categoryOther: s.disabilityCategory === "other" ? optionalStr(s.disabilityOther) : undefined,
                  udidNumber: optionalStr(s.udid),
                  assistiveDevices: optionalStr(s.assistiveDevices),
              }
            : undefined,
        accessibility: {
            needs: s.accessibilityNeeds,
            notes: optionalStr(s.accessibilityNotes),
        },
        events: choosesEvents(type) ? s.events : [],
        team:
            type === "team"
                ? {
                      name: s.teamName.trim(),
                      members: s.members.map((m) => ({
                          name: m.name.trim(),
                          age: m.age.trim() ? Number(m.age) : null,
                          disabilityCategory: m.disabilityCategory,
                      })),
                  }
                : undefined,
        accompanying: type === "escort" ? s.accompanying.trim() : undefined,
        emergencyContact: {
            name: s.emergencyName.trim(),
            relation: s.emergencyRelation.trim(),
            phone: s.emergencyPhone.trim(),
        },
        food: { preference: s.food, other: s.food === "other" ? optionalStr(s.foodOther) : undefined },
        consent: {
            informationAccurate: s.consentAccurate,
            medicalFitness: s.consentMedical,
            mediaConsent: s.consentMedia,
            dataProcessing: s.consentData,
        },
    };
}
