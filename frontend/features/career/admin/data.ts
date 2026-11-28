import { Archive, CircleCheck, Lock, PencilLine, type LucideIcon } from "@/components/icons";
import {
  appStatusMeta,
  appStatusOrder,
  categories,
  categoryById,
  daysLeft,
  formatDay,
  formatLabel,
  opportunityById,
  type AppStatus,
  type Attachment,
  type Format,
  type OppCategory,
} from "@/features/career/student/data";

export {
  appStatusMeta,
  appStatusOrder,
  categories,
  categoryById,
  daysLeft,
  formatDay,
  formatLabel,
};
export type { AppStatus, Attachment, Format, OppCategory };

/* ---------- scope ---------- */

export type Unit =
  | "Career Services Office"
  | "Student Activities Office"
  | "CS Department"
  | "Entrepreneurship Center";

/** Units this administrator may manage. Anything else is invisible, not just read-only. */
export const scopeUnits: Unit[] = ["Career Services Office", "Student Activities Office"];
export const outOfScopeUnits: Unit[] = ["CS Department", "Entrepreneurship Center"];

/** Sample of an opportunity managed by another unit, used for the no-access state. */
export const outOfScopeOpp = {
  id: "CD-0987",
  title: "Undergraduate Research Assistant",
  unit: "CS Department" as Unit,
};

/* ---------- opportunities ---------- */

export type OppStatus = "draft" | "published" | "closed" | "archived";
export const oppStatusOrder: OppStatus[] = ["published", "draft", "closed", "archived"];

export const oppStatusMeta: Record<
  OppStatus,
  { label: string; icon: LucideIcon; pill: string; dot: string; blurb: string }
> = {
  published: {
    label: "Published",
    icon: CircleCheck,
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
    blurb: "Live. Students can see and apply.",
  },
  draft: {
    label: "Draft",
    icon: PencilLine,
    pill: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-400",
    blurb: "Not visible to students yet.",
  },
  closed: {
    label: "Closed",
    icon: Lock,
    pill: "bg-slate-200 text-slate-700 ring-slate-300",
    dot: "bg-slate-500",
    blurb: "Visible to students, applications are shut.",
  },
  archived: {
    label: "Archived",
    icon: Archive,
    pill: "bg-white text-slate-500 ring-slate-300",
    dot: "bg-slate-300",
    blurb: "Hidden from students. Kept for records.",
  },
};

export type AdminOpp = {
  id: string;
  title: string;
  org: string;
  category: OppCategory | "";
  unit: Unit;
  summary: string;
  details: string;
  /** One requirement per line. */
  eligibility: string;
  skills: string[];
  /** ISO date or empty for an incomplete draft. */
  deadline: string;
  format: Format;
  location: string;
  instructions: string;
  attachments: Attachment[];
  status: OppStatus;
  /** ISO dates. */
  createdOn: string;
  publishedOn?: string;
  closedOn?: string;
  closedHow?: string;
  archivedOn?: string;
  updatedOn: string;
};

const TODAY_ISO = "2025-11-24";
const isoDaysAgo = (n: number) => {
  const d = new Date(Date.UTC(2025, 10, 24 - n));
  return d.toISOString().slice(0, 10);
};

/** Builds an admin record from the student-facing sample so both sides stay consistent. */
function fromStudent(
  slug: string,
  id: string,
  unit: Unit,
  status: OppStatus,
  extra: Partial<AdminOpp> = {},
): AdminOpp {
  const o = opportunityById[slug];
  const published = isoDaysAgo(o.posted);
  return {
    id,
    title: o.title,
    org: o.org,
    category: o.category,
    unit,
    summary: o.summary,
    details: o.description.join("\n\n"),
    eligibility: o.eligibility.map((e) => e.text).join("\n"),
    skills: o.skills,
    deadline: o.deadline,
    format: o.format,
    location: o.location,
    instructions: o.howToApply.join("\n"),
    attachments: [],
    status,
    createdOn: isoDaysAgo(o.posted + 2),
    publishedOn: status === "draft" ? undefined : published,
    updatedOn: published,
    ...extra,
  };
}

export const initialOpps: AdminOpp[] = [
  fromStudent("northwind-data-intern", "CD-1001", "Career Services Office", "published", {
    attachments: [{ name: "northwind_internship_brief.pdf", kind: "pdf", size: "412 KB" }],
  }),
  fromStudent("orbit-backend-intern", "CD-1002", "Career Services Office", "published"),
  fromStudent("levant-junior-data-engineer", "CD-1003", "Career Services Office", "published"),
  fromStudent("docker-cicd-workshop", "CD-1004", "Student Activities Office", "published"),
  fromStudent("cv-linkedin-clinic", "CD-1005", "Career Services Office", "published"),
  fromStudent("inter-uni-basketball", "CD-1006", "Student Activities Office", "published"),
  fromStudent("ai-data-summit", "CD-1007", "Career Services Office", "published"),
  fromStudent("sustainable-cities-case", "CD-1008", "Career Services Office", "published"),
  fromStudent("fintech-jordan-hackathon", "CD-1009", "Career Services Office", "closed", {
    closedOn: "2025-11-20",
    closedHow: "Closed automatically at the deadline",
  }),
  {
    id: "CD-1010",
    title: "Campus Cybersecurity CTF",
    org: "Student Activities Office",
    category: "competition",
    unit: "Student Activities Office",
    summary: "A 24-hour capture-the-flag contest for beginner and intermediate teams.",
    details:
      "Teams of up to four solve web, crypto and forensics challenges. A beginner track runs alongside the main contest.\n\nRegistration closed on 10 November and the event ran on 15 November.",
    eligibility: "Currently enrolled UniBridge student\nTeams of 1–4 members",
    skills: ["Linux basics", "Web security", "Teamwork"],
    deadline: "2025-11-10",
    format: "hybrid",
    location: "Building E · Lab E-101 and online",
    instructions: "Register as an individual or a team.\nChallenge access is emailed on the day.",
    attachments: [],
    status: "closed",
    createdOn: "2025-10-18",
    publishedOn: "2025-10-20",
    closedOn: "2025-11-12",
    closedHow: "Closed early by Nadia Farouk",
    updatedOn: "2025-11-12",
  },
  fromStudent("chess-open", "CD-1011", "Student Activities Office", "archived", {
    closedOn: "2025-11-18",
    closedHow: "Closed automatically at the deadline",
    archivedOn: "2025-11-21",
  }),
  {
    id: "CD-1012",
    title: "Spring Career Fair 2026",
    org: "Career Services Office",
    category: "conference",
    unit: "Career Services Office",
    summary:
      "Meet 40 employers hiring interns and graduates across engineering, business and health.",
    details:
      "The annual career fair brings employers on campus for a full day of stands, short talks and on-the-spot interviews.\n\nStudents can pre-register to receive their entry pass and book interview slots.",
    eligibility: "Open to all UniBridge students\nBring printed copies of your CV",
    skills: ["Updated CV", "Professional attire"],
    deadline: "2026-02-10",
    format: "onsite",
    location: "Building A · Main Hall",
    instructions:
      "Pre-register with the form.\nYour entry pass is emailed one week before the fair.",
    attachments: [{ name: "career_fair_floorplan.png", kind: "image", size: "820 KB" }],
    status: "draft",
    createdOn: "2025-11-22",
    updatedOn: "2025-11-23",
  },
  {
    id: "CD-1013",
    title: "Frontend Developer Intern",
    org: "Pixel Studio",
    category: "internship",
    unit: "Career Services Office",
    summary: "Build interface components for client web apps in a small design-led studio.",
    details: "",
    eligibility: "",
    skills: ["React", "CSS"],
    deadline: "",
    format: "hybrid",
    location: "Amman",
    instructions: "",
    attachments: [],
    status: "draft",
    createdOn: "2025-11-24",
    updatedOn: "2025-11-24",
  },
];

export const oppById = (list: AdminOpp[], id: string) => list.find((o) => o.id === id);

export const missingFields = (o: Pick<AdminOpp, keyof AdminOpp>): string[] => {
  const m: string[] = [];
  if (!o.title.trim()) m.push("title");
  if (!o.org.trim()) m.push("organization");
  if (!o.category) m.push("category");
  if (!o.summary.trim()) m.push("short description");
  if (!o.details.trim()) m.push("full details");
  if (!o.eligibility.trim()) m.push("eligibility");
  if (!o.skills.length) m.push("skills");
  if (!o.deadline) m.push("deadline");
  if (!o.location.trim()) m.push("location");
  if (!o.instructions.trim()) m.push("instructions");
  return m;
};

export function nextOppId(list: AdminOpp[]) {
  const max = list.reduce((n, o) => Math.max(n, Number(o.id.replace("CD-", "")) || 0), 1013);
  return `CD-${max + 1}`;
}

export function dateLabel(iso?: string) {
  if (!iso) return "—";
  return iso === TODAY_ISO ? "Today" : formatDay(iso);
}

/** Days until the deadline; negative once passed. */
export const deadlineDays = (o: AdminOpp) => (o.deadline ? daysLeft(o.deadline) : undefined);

export const todayIso = TODAY_ISO;

/* ---------- applications ---------- */

export type Applicant = {
  name: string;
  studentId: string;
  program: string;
  year: string;
  gpa: number;
};

const applicants = {
  layla: {
    name: "Layla Haddad",
    studentId: "20231457",
    program: "General Program · CS",
    year: "Year 3",
    gpa: 3.72,
  },
  omar: {
    name: "Omar Saleh",
    studentId: "20234418",
    program: "General Program · CS",
    year: "Year 3",
    gpa: 3.41,
  },
  noor: {
    name: "Noor Barakat",
    studentId: "20240388",
    program: "Credit Program · Artificial Intelligence",
    year: "",
    gpa: 3.88,
  },
  dana: {
    name: "Dana Hijazi",
    studentId: "20231874",
    program: "General Program · IT",
    year: "Year 3",
    gpa: 3.55,
  },
  rami: {
    name: "Rami Azzam",
    studentId: "20220541",
    program: "General Program · CS",
    year: "Year 4",
    gpa: 3.2,
  },
  lina: {
    name: "Lina Darwish",
    studentId: "20230119",
    program: "General Program",
    year: "Year 2",
    gpa: 3.64,
  },
  tariq: {
    name: "Tariq Mansour",
    studentId: "20221766",
    program: "Credit Program · Cybersecurity",
    year: "",
    gpa: 3.05,
  },
  hiba: {
    name: "Hiba Sweis",
    studentId: "20230931",
    program: "General Program",
    year: "Year 2",
    gpa: 3.79,
  },
  salma: {
    name: "Salma Rizk",
    studentId: "20231207",
    program: "General Program",
    year: "Year 2",
    gpa: 3.52,
  },
  mahmoud: {
    name: "Mahmoud Qasem",
    studentId: "20222845",
    program: "Credit Program · Artificial Intelligence",
    year: "",
    gpa: 3.28,
  },
  ibrahim: {
    name: "Ibrahim Nimer",
    studentId: "20240566",
    program: "General Program",
    year: "Year 1",
    gpa: 3.1,
  },
  aya: {
    name: "Aya Hammouri",
    studentId: "20221102",
    program: "General Program · IS",
    year: "Year 4",
    gpa: 3.91,
  },
  karam: {
    name: "Karam Taha",
    studentId: "20231688",
    program: "General Program · IT",
    year: "Year 3",
    gpa: 3.36,
  },
  yousef: {
    name: "Yousef Nasser",
    studentId: "20232210",
    program: "General Program · CS",
    year: "Year 3",
    gpa: 3.47,
  },
  hamza: {
    name: "Hamza Odeh",
    studentId: "20230756",
    program: "Credit Program · Cybersecurity",
    year: "",
    gpa: 3.15,
  },
  adam: {
    name: "Adam Hamdan",
    studentId: "20230667",
    program: "General Program",
    year: "Year 2",
    gpa: 3.4,
  },
  faris: {
    name: "Faris Karam",
    studentId: "20240477",
    program: "General Program",
    year: "Year 1",
    gpa: 3.22,
  },
} satisfies Record<string, Applicant>;

export type ReviewEvent = { id: string; at: string; title: string; body?: string; by: string };

export type AdminApplication = {
  id: string;
  oppId: string;
  applicant: Applicant;
  email: string;
  phone: string;
  /** e.g. "Fri 21 Nov · 4:30 PM" */
  submitted: string;
  submittedShort: string;
  age: number;
  status: AppStatus;
  availability?: string;
  participation?: string;
  statement?: string;
  needs?: string;
  documents: Attachment[];
  history: ReviewEvent[];
  reviewNote?: string;
};

const email = (a: Applicant) =>
  `${a.name.split(" ")[0][0].toLowerCase()}.${a.name.split(" ")[1].toLowerCase()}@unibridge.edu`;
const phone = (a: Applicant) => `+962 79 ${a.studentId.slice(-3)} ${a.studentId.slice(2, 6)}`;
const cv = (a: Applicant): Attachment => ({
  name: `${a.name.replace(" ", "_")}_CV.pdf`,
  kind: "pdf",
  size: "190 KB",
});
const transcript: Attachment = { name: "transcript_fall2025.pdf", kind: "pdf", size: "240 KB" };

const reviewer = "Nadia Farouk";

type Seed = {
  id: string;
  opp: string;
  who: keyof typeof applicants;
  status: AppStatus;
  at: string;
  short: string;
  age: number;
  statement?: string;
  availability?: string;
  participation?: string;
  docs?: "cv" | "cv+t" | "none";
  note?: string;
};

function build(s: Seed): AdminApplication {
  const a = applicants[s.who];
  const reviewed: ReviewEvent[] = [];
  const idx = appStatusOrder.indexOf(s.status);
  if (s.status !== "submitted")
    reviewed.push({
      id: "r1",
      at: s.short === "Today" ? "Today" : s.short,
      title: "Moved to Under review",
      by: reviewer,
    });
  if (s.status === "shortlisted" || s.status === "accepted")
    if (idx >= 2)
      reviewed.push({
        id: "r2",
        at: s.short,
        title: s.status === "accepted" ? "Accepted" : "Shortlisted",
        body: s.note,
        by: reviewer,
      });
  if (s.status === "not_selected")
    reviewed.push({ id: "r3", at: s.short, title: "Not selected", body: s.note, by: reviewer });
  return {
    id: s.id,
    oppId: s.opp,
    applicant: a,
    email: email(a),
    phone: phone(a),
    submitted: s.at,
    submittedShort: s.short,
    age: s.age,
    status: s.status,
    availability: s.availability,
    participation: s.participation,
    statement: s.statement,
    documents: s.docs === "none" ? [] : s.docs === "cv+t" ? [cv(a), transcript] : [cv(a)],
    history: [{ id: "h0", at: s.at, title: "Application submitted", by: a.name }, ...reviewed],
    reviewNote: s.note,
  };
}

const seeds: Seed[] = [
  {
    id: "APP-1042",
    opp: "CD-1002",
    who: "layla",
    status: "under_review",
    at: "Fri 21 Nov · 4:30 PM",
    short: "21 Nov",
    age: 4300,
    availability: "From January 2026",
    docs: "cv+t",
    statement:
      "My database systems project is a REST API for course scheduling written in Node.js with PostgreSQL. I wrote the integration tests and the CI pipeline, and I want to work on real production systems.",
  },
  {
    id: "APP-1044",
    opp: "CD-1002",
    who: "omar",
    status: "shortlisted",
    at: "Thu 20 Nov · 10:15 AM",
    short: "20 Nov",
    age: 5600,
    availability: "Immediately",
    docs: "cv+t",
    note: "Strong Node.js portfolio. Coding exercise to be sent this week.",
    statement:
      "I built a peer-to-peer tutoring marketplace with Express and MongoDB, serving 300 students. I enjoy designing clean APIs and writing tests for them.",
  },
  {
    id: "APP-1047",
    opp: "CD-1002",
    who: "tariq",
    status: "submitted",
    at: "Sun 23 Nov · 9:40 PM",
    short: "23 Nov",
    age: 760,
    availability: "From June 2026 (after exams)",
    docs: "cv",
    statement:
      "Although I study mechanical engineering, I have been self-teaching backend development for a year and built an inventory API for my capstone.",
  },
  {
    id: "APP-1036",
    opp: "CD-1002",
    who: "rami",
    status: "not_selected",
    at: "Tue 18 Nov · 2:05 PM",
    short: "18 Nov",
    age: 8500,
    availability: "Immediately",
    docs: "cv",
    note: "Positions filled by candidates with prior API experience.",
    statement:
      "I have completed courses in databases and operating systems and I am eager to learn backend engineering in a real team.",
  },
  {
    id: "APP-1049",
    opp: "CD-1001",
    who: "noor",
    status: "submitted",
    at: "Today · 7:50 AM",
    short: "Today",
    age: 110,
    availability: "From June 2026 (after exams)",
    docs: "cv",
    statement:
      "I completed the Python for Data Analysis track with distinction and built a dashboard of Jordan transport data in Power BI. I would love to apply this to retail analytics.",
  },
  {
    id: "APP-1048",
    opp: "CD-1001",
    who: "dana",
    status: "under_review",
    at: "Sun 23 Nov · 6:12 PM",
    short: "23 Nov",
    age: 940,
    availability: "From June 2026 (after exams)",
    docs: "cv+t",
    statement:
      "My pharmacy research involved cleaning and analysing clinical trial data in R and Python. I want to move into health and retail analytics.",
  },
  {
    id: "APP-1046",
    opp: "CD-1001",
    who: "lina",
    status: "shortlisted",
    at: "Sun 23 Nov · 11:05 AM",
    short: "23 Nov",
    age: 1290,
    availability: "Immediately",
    docs: "cv+t",
    note: "Interesting survey analytics project. Interview in January.",
    statement:
      "In my psychology minor I analysed survey data with SPSS and pandas. I enjoy turning data into stories for decision makers.",
  },
  {
    id: "APP-1045",
    opp: "CD-1001",
    who: "hiba",
    status: "submitted",
    at: "Sat 22 Nov · 8:30 PM",
    short: "22 Nov",
    age: 1870,
    availability: "From June 2026 (after exams)",
    docs: "cv",
    statement:
      "As a translation student I have built bilingual corpora and want to learn how analytics can support localisation decisions.",
  },
  {
    id: "APP-1040",
    opp: "CD-1003",
    who: "rami",
    status: "under_review",
    at: "Fri 21 Nov · 12:20 PM",
    short: "21 Nov",
    age: 4650,
    availability: "From June 2026 (after exams)",
    docs: "cv+t",
    statement:
      "I am graduating in 2026 and have built ETL scripts in Python for my capstone data warehouse. I am excited about large-scale pipelines.",
  },
  {
    id: "APP-1043",
    opp: "CD-1003",
    who: "yousef",
    status: "submitted",
    at: "Fri 21 Nov · 6:45 PM",
    short: "21 Nov",
    age: 4270,
    availability: "From June 2026 (after exams)",
    docs: "cv",
    statement:
      "I enjoy data modelling and led the schema design for our database course project. I'd like to grow into data engineering.",
  },
  {
    id: "APP-1038",
    opp: "CD-1004",
    who: "layla",
    status: "accepted",
    at: "Wed 19 Nov · 11:05 AM",
    short: "19 Nov",
    age: 7300,
    docs: "none",
    note: "Seat confirmed for Saturday 29 November.",
    statement: "I want to automate deployments for my capstone project.",
  },
  {
    id: "APP-1039",
    opp: "CD-1004",
    who: "yousef",
    status: "accepted",
    at: "Wed 19 Nov · 1:30 PM",
    short: "19 Nov",
    age: 7150,
    docs: "none",
    note: "Seat confirmed for Saturday 29 November.",
    statement: "I'd like to learn container workflows for our team project.",
  },
  {
    id: "APP-1051",
    opp: "CD-1004",
    who: "noor",
    status: "submitted",
    at: "Mon 24 Nov · 8:05 AM",
    short: "Today",
    age: 95,
    docs: "none",
    statement: "Docker looks intimidating and I want to learn it properly in a guided session.",
  },
  {
    id: "APP-1035",
    opp: "CD-1005",
    who: "adam",
    status: "accepted",
    at: "Mon 17 Nov · 3:20 PM",
    short: "17 Nov",
    age: 9500,
    docs: "cv",
    note: "Slot booked: Fri 28 Nov, 2:20 PM.",
    statement: "Targeting economics analyst roles.",
  },
  {
    id: "APP-1037",
    opp: "CD-1005",
    who: "salma",
    status: "submitted",
    at: "Sun 23 Nov · 9:00 AM",
    short: "23 Nov",
    age: 1480,
    docs: "cv",
    statement: "Looking for healthcare administration internships.",
  },
  {
    id: "APP-1031",
    opp: "CD-1009",
    who: "layla",
    status: "shortlisted",
    at: "Mon 17 Nov · 7:20 PM",
    short: "17 Nov",
    age: 9900,
    docs: "none",
    participation: "Team · Null Pointers",
    note: "Invited to the on-site final. Check-in opens at 9:00 AM on Fri 28 Nov.",
    statement: "We want to build a budgeting tool for students using open banking APIs.",
  },
  {
    id: "APP-1030",
    opp: "CD-1009",
    who: "mahmoud",
    status: "accepted",
    at: "Sun 16 Nov · 10:00 AM",
    short: "16 Nov",
    age: 11000,
    docs: "none",
    participation: "Team · Civil Coders",
    note: "Finalist team confirmed.",
    statement: "Our idea is a bill-splitting app for shared student housing.",
  },
  {
    id: "APP-1029",
    opp: "CD-1009",
    who: "hamza",
    status: "not_selected",
    at: "Sat 15 Nov · 5:00 PM",
    short: "15 Nov",
    age: 12400,
    docs: "none",
    participation: "Individual",
    note: "Limited places this edition. Please apply next time.",
    statement: "I would like to practise building a prototype quickly.",
  },
  {
    id: "APP-1041",
    opp: "CD-1006",
    who: "ibrahim",
    status: "under_review",
    at: "Fri 21 Nov · 2:00 PM",
    short: "21 Nov",
    age: 4540,
    docs: "none",
    statement: "I played point guard for three years in school leagues and train twice a week.",
  },
  {
    id: "APP-1034",
    opp: "CD-1006",
    who: "karam",
    status: "submitted",
    at: "Sat 22 Nov · 4:15 PM",
    short: "22 Nov",
    age: 1940,
    docs: "none",
    statement: "Centre with two seasons of university league experience at my previous campus.",
  },
  {
    id: "APP-1033",
    opp: "CD-1007",
    who: "aya",
    status: "accepted",
    at: "Thu 20 Nov · 9:30 AM",
    short: "20 Nov",
    age: 5700,
    docs: "cv",
    note: "Student pass approved. Details by email.",
    statement: "I design data visualisations and want to learn how teams present AI results.",
  },
  {
    id: "APP-1032",
    opp: "CD-1007",
    who: "salma",
    status: "under_review",
    at: "Fri 21 Nov · 8:50 AM",
    short: "21 Nov",
    age: 4730,
    docs: "cv",
    statement: "Interested in AI applications in healthcare diagnostics.",
  },
  {
    id: "APP-1052",
    opp: "CD-1008",
    who: "hiba",
    status: "submitted",
    at: "Sun 23 Nov · 1:10 PM",
    short: "23 Nov",
    age: 1230,
    docs: "none",
    participation: "Individual",
    statement:
      "Strong in research and presenting. I'd like to be matched with an analytics-minded team.",
  },
  {
    id: "APP-1053",
    opp: "CD-1008",
    who: "dana",
    status: "submitted",
    at: "Mon 24 Nov · 6:40 AM",
    short: "Today",
    age: 190,
    docs: "none",
    participation: "Team · Green Loop",
    statement: "Our team has researched waste sorting in Amman neighbourhoods.",
  },
  {
    id: "APP-1028",
    opp: "CD-1010",
    who: "karam",
    status: "accepted",
    at: "Mon 3 Nov · 5:30 PM",
    short: "3 Nov",
    age: 30000,
    docs: "none",
    participation: "Team · Bit Flippers",
    note: "Registered.",
    statement: "We competed in last year's CTF and want to place higher.",
  },
  {
    id: "APP-1027",
    opp: "CD-1011",
    who: "faris",
    status: "accepted",
    at: "Sat 8 Nov · 12:00 PM",
    short: "8 Nov",
    age: 22000,
    docs: "none",
    note: "Registered for round one.",
    statement: "Casual club player.",
  },
];

export const initialApplications: AdminApplication[] = seeds.map(build);

export const applicationById = (list: AdminApplication[], id: string) =>
  list.find((a) => a.id === id);

/** Statuses an admin may set. Shortlisting does not apply to workshops and conferences. */
export function applicableStatuses(category: OppCategory | ""): AppStatus[] {
  return category === "workshop" || category === "conference"
    ? ["submitted", "under_review", "accepted", "not_selected"]
    : appStatusOrder;
}

export { categoryById as categoryMeta };
export { reviewer };
