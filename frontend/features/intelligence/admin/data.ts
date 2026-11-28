import { TODAY, addDays } from "@/features/command/student/date";
import { rosters as professorRosters } from "@/features/professor/data";
import { academicLine, academicShort, creditSpecializations, departmentLabel, generalDepartments, laylaAcademic, programName, type Academic, type DeptCode, type SpecId } from "@/services/mock/academics";
import { daysLeft, isOpen, opportunities, type Opportunity } from "@/features/career/student/data";
import {
  completeness,
  computeMatch,
  initialAbout,
  initialEntries,
  initialInterests,
  initialResults,
  initialSkills,
  type Entry,
  type EntryKind,
  type Level,
  type Skill,
  type SkillCat,
  type Verify,
} from "@/features/intelligence/student/data";

export { TODAY, daysLeft, isOpen, opportunities };
export type { Entry, EntryKind, Level, Opportunity, Skill, SkillCat, Verify };

/* ---------- admin & authorization scope ---------- */

export const ssAdmin = {
  name: "Nadia Farouk",
  title: "Head of Student Services Operations",
  division: "Student Services Division",
};

/**
 * Student Services covers both of the college's programs. Records are limited to students in the
 * General Program (CS, IT, IS) and the Credit Program (AI, Cybersecurity).
 */
export const scopeSummary = "General Program (CS, IT, IS) and Credit Program (AI, Cybersecurity)";

/** Filter / compare groups. General Program Years 1–2 have no department yet, so they form their own group. */
export type GroupKey = "G12" | DeptCode | SpecId;
export const groups: { key: GroupKey; label: string; program: "general" | "credit" }[] = [
  { key: "G12", label: "General Program · Years 1–2", program: "general" },
  ...generalDepartments.map((d) => ({ key: d.code as GroupKey, label: `${d.code} — ${d.name}`, program: "general" as const })),
  ...creditSpecializations.map((x) => ({ key: x.id as GroupKey, label: x.name, program: "credit" as const })),
];
export const groupLabel = (k: GroupKey) => groups.find((g) => g.key === k)!.label;
export const groupOf = (s: { academic: Academic }): GroupKey =>
  s.academic.program === "credit" ? s.academic.spec : s.academic.dept && s.academic.year > 2 ? s.academic.dept : "G12";
export const yearOf = (s: { academic: Academic }) => (s.academic.program === "general" ? s.academic.year : undefined);

export const COMPLETE_AT = 70;

/* ---------- students ---------- */

type Meta = { submittedAt?: string; size?: string; note?: string; decidedAt?: string; decidedBy?: string };
export type ASkill = Skill & Meta;
export type AEntry = Entry & Meta;
export type AStudent = {
  id: string;
  name: string;
  /** General Program (year, department after Year 2) or Credit Program (specialization). */
  academic: Academic;
  gpa: number;
  about: string;
  interests: string[];
  skills: ASkill[];
  entries: AEntry[];
  results: Record<string, { pct: number; takenOn: string }>;
};

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Omar", "Sara", "Yousef", "Lina", "Ahmad", "Noor", "Khaled", "Rana", "Hamza", "Dana", "Tariq", "Maya", "Faris", "Hala", "Zaid", "Leen", "Basel", "Rawan", "Sami", "Jana", "Adam", "Tala", "Nadim", "Yara", "Karim", "Salma", "Majd", "Aya", "Fadi", "Reem", "Ibrahim", "Dima", "Hadi", "Lara", "Rami", "Joud"];
const LAST = ["Nasser", "Saleh", "Khoury", "Mansour", "Barakat", "Odeh", "Hijazi", "Darwish", "Qasem", "Azzam", "Shami", "Najjar", "Tamimi", "Sabbagh", "Farah", "Jaber", "Karam", "Hamdan", "Ayoub", "Masri", "Zoubi", "Bitar"];

const SKILL_POOL: [string, SkillCat][] = [
  ["Python", "languages"], ["Java", "languages"], ["JavaScript", "languages"], ["C++", "languages"], ["TypeScript", "languages"],
  ["SQL", "data"], ["Data Analysis", "data"], ["NumPy / pandas", "data"], ["Machine Learning", "data"], ["Statistics", "data"], ["Power BI", "data"],
  ["React", "web"], ["Node.js", "web"], ["UI Design", "web"], ["REST APIs", "web"],
  ["Git", "tools"], ["Docker", "tools"], ["Linux", "tools"], ["Cloud basics", "tools"],
  ["Public Speaking", "soft"], ["Teamwork", "soft"], ["Leadership", "soft"], ["Problem Solving", "soft"], ["Time Management", "soft"],
];
const INTEREST_POOL = ["Machine Learning", "Robotics", "Entrepreneurship", "Photography", "Data Engineering", "Cybersecurity", "Game Development", "Finance", "Open Source"];
const BY_GROUP: Record<GroupKey, string[]> = {
  G12: ["Python", "Problem Solving", "Teamwork", "Time Management"],
  CS: ["Python", "Java", "Git", "Problem Solving"],
  IT: ["Linux", "Cloud basics", "Docker", "Git"],
  IS: ["SQL", "Data Analysis", "Power BI", "Teamwork"],
  AI: ["Python", "Machine Learning", "Statistics", "NumPy / pandas"],
  Cybersecurity: ["Linux", "Python", "Docker", "Cloud basics"],
};

type Tpl = [EntryKind, string, string | undefined, string[]];
const TEMPLATES: Tpl[] = [
  ["project", "Student Portal Redesign", undefined, ["React", "Figma"]],
  ["project", "Expense Tracker App", undefined, ["Flutter", "Firebase"]],
  ["project", "Network Intrusion Detector", undefined, ["Python", "Scapy"]],
  ["project", "Weather Data Pipeline", undefined, ["Python", "Airflow"]],
  ["project", "Campus Event Finder", undefined, ["Node.js", "MongoDB"]],
  ["project", "Housing Price Model", undefined, ["Python", "scikit-learn"]],
  ["project", "Inventory REST API", undefined, ["Java", "Spring"]],
  ["certification", "Google Data Analytics Certificate", "Coursera", []],
  ["certification", "AWS Cloud Practitioner", "Amazon Web Services", []],
  ["certification", "Cisco CCNA Introduction", "Cisco Networking Academy", []],
  ["certification", "Meta Front-End Developer", "Coursera", []],
  ["certification", "Microsoft Azure Fundamentals", "Microsoft", []],
  ["certification", "CompTIA Security+", "CompTIA", []],
  ["activity", "Programming Club mentor", "Engineering Student Society", []],
  ["activity", "IEEE Student Branch", "IEEE", []],
  ["activity", "Women in Tech chapter", "UniBridge Student Activities", []],
  ["activity", "Code for Jordan volunteer", "Code for Jordan", []],
  ["award", "Dean’s List", "Registrar’s Office", []],
  ["award", "Hackathon finalist", "UniBridge Innovation Hub", []],
  ["award", "Academic Excellence Scholarship", "Registrar’s Office", []],
];
const slug = (s: string) => s.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "");
const DECIDERS = ["Nadia Farouk", "Nadia Farouk", "Maher Awad"];
const REASONS = [
  "The credential ID can’t be read in the uploaded image. Upload the PDF certificate.",
  "The document doesn’t name the student. Resubmit with a clear header.",
  "Evidence doesn’t match the achievement described.",
  "The link requires sign-in. Share a public link or upload a PDF.",
];

type Known = { id: string; name: string; academic: Academic; gpa?: number };

/** Students who also appear in other parts of the app keep the same ID and placement here. */
const KNOWN: Known[] = [
  { id: "20234418", name: "Omar Saleh", academic: { program: "general", year: 3, dept: "CS" }, gpa: 3.41 },
  { id: "20240388", name: "Noor Barakat", academic: { program: "credit", spec: "AI" }, gpa: 3.88 },
  { id: "20231874", name: "Dana Hijazi", academic: { program: "general", year: 3, dept: "IT" }, gpa: 3.55 },
  { id: "20220541", name: "Rami Azzam", academic: { program: "general", year: 4, dept: "CS" }, gpa: 3.2 },
  { id: "20230119", name: "Lina Darwish", academic: { program: "general", year: 2 }, gpa: 3.64 },
  { id: "20221766", name: "Tariq Mansour", academic: { program: "credit", spec: "Cybersecurity" }, gpa: 3.05 },
  { id: "20230931", name: "Hiba Sweis", academic: { program: "general", year: 2 }, gpa: 3.79 },
  { id: "20231207", name: "Salma Rizk", academic: { program: "general", year: 2 }, gpa: 3.52 },
  { id: "20222845", name: "Mahmoud Qasem", academic: { program: "credit", spec: "AI" }, gpa: 3.28 },
  { id: "20240566", name: "Ibrahim Nimer", academic: { program: "general", year: 1 }, gpa: 3.1 },
  { id: "20221102", name: "Aya Hammouri", academic: { program: "general", year: 4, dept: "IS" }, gpa: 3.91 },
  { id: "20231688", name: "Karam Taha", academic: { program: "general", year: 3, dept: "IT" }, gpa: 3.36 },
  { id: "20232210", name: "Yousef Nasser", academic: { program: "general", year: 3, dept: "CS" }, gpa: 3.47 },
  { id: "20230756", name: "Hamza Odeh", academic: { program: "credit", spec: "Cybersecurity" }, gpa: 3.15 },
  { id: "20230667", name: "Adam Hamdan", academic: { program: "general", year: 2 }, gpa: 3.4 },
  { id: "20240477", name: "Faris Karam", academic: { program: "general", year: 1 }, gpa: 3.22 },
  { id: "20240912", name: "Rawan Khoury", academic: { program: "general", year: 1 } },
  { id: "20231520", name: "Maya Qasem", academic: { program: "general", year: 3, dept: "IS" } },
  { id: "20240235", name: "Leen Shami", academic: { program: "general", year: 1 } },
  { id: "20230402", name: "Yara Sabbagh", academic: { program: "general", year: 3, dept: "IS" } },
  { id: "20222078", name: "Karim Ayoub", academic: { program: "general", year: 4, dept: "IT" } },
  { id: "20221349", name: "Zaid Farah", academic: { program: "general", year: 4, dept: "IS" } },
  { id: "20230981", name: "Tala Masri", academic: { program: "credit", spec: "AI" } },
  { id: "20221093", name: "Sara Khoury", academic: { program: "general", year: 4, dept: "CS" } },
];
const takenNames = new Set<string>([
  "Layla Haddad",
  ...KNOWN.map((k) => k.name),
  ...Object.values(professorRosters).flatMap((list) => list.map((x) => x.name)),
]);

function buildStudent(i: number, known?: Known): AStudent {
  const r = rng(77 + i * 31);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const credit0 = r() < 0.3;
  const genYear0 = (1 + Math.floor(r() * 4)) as 1 | 2 | 3 | 4;
  const generated: Academic = credit0
    ? { program: "credit", spec: pick(creditSpecializations).id }
    : genYear0 > 2
      ? { program: "general", year: genYear0, dept: pick(generalDepartments).code }
      : { program: "general", year: genYear0 };
  const academic: Academic = known?.academic ?? generated;
  const credit = academic.program === "credit";
  const genYear = (academic.program === "general" ? academic.year : 3) as 1 | 2 | 3 | 4;
  const group = groupOf({ academic });
  // The Credit Program has no defined year, so progress there is judged on activity rather than year.
  const year = (credit ? 3 : genYear) as 1 | 2 | 3 | 4;
  const prefix = credit ? pick(["2022", "2023", "2024", "2025"]) : { 1: "2025", 2: "2024", 3: "2023", 4: "2022" }[genYear];
  let nameIdx = i;
  const pickName = () => `${FIRST[(nameIdx * 7) % FIRST.length]} ${LAST[(nameIdx * 5 + 3) % LAST.length]}`;
  while (!known && takenNames.has(pickName())) nameIdx += 36;
  const name = known?.name ?? pickName();
  if (!known) takenNames.add(name);
  const generatedId = `${prefix}${String(1000 + Math.floor(r() * 8999))}`;
  const id = known?.id ?? generatedId;
  const ev = (title: string) => `${slug(title)}.pdf`;
  const when = (days: number) => addDays(TODAY, -days);

  // skills: department-typical first, then random extras
  const names = new Set<string>(BY_GROUP[group].slice(0, 3 + Math.floor(r() * 2)));
  const extra = 3 + Math.floor(r() * 3) + (year > 2 ? 1 : 0);
  for (let k = 0; k < extra; k++) names.add(pick(SKILL_POOL)[0]);
  const skills: ASkill[] = [...names].map((n, k) => {
    const cat = SKILL_POOL.find((p) => p[0] === n)![1];
    const roll = r();
    const status: Verify = roll < 0.4 ? "verified" : roll < 0.46 ? "pending" : roll < 0.48 ? "rejected" : "unverified";
    const evidenced = status === "pending" || status === "rejected";
    return {
      id: `${id}-k${k}`, name: n, cat, level: (1 + Math.floor(r() * 4)) as Level, status,
      source: status === "verified" ? pick(["Assessment · score above 70%", "Course grade A−", "Certification verified"]) : status === "pending" ? "Evidence under review" : status === "rejected" ? "Evidence rejected" : "Self-reported",
      evidence: evidenced ? ev(`${n}_evidence`) : undefined,
      size: evidenced ? `${300 + Math.floor(r() * 900)} KB` : undefined,
      submittedAt: evidenced ? when(1 + Math.floor(r() * 12)) : undefined,
      ...(status === "rejected" ? { reason: pick(REASONS), decidedAt: when(12 + Math.floor(r() * 10)), decidedBy: pick(DECIDERS), note: undefined } : {}),
    };
  });

  // entries
  const entries: AEntry[] = [];
  const count = 2 + Math.floor(r() * (year + 1));
  const used = new Set<number>();
  for (let k = 0; k < count; k++) {
    let t = Math.floor(r() * TEMPLATES.length);
    while (used.has(t)) t = (t + 1) % TEMPLATES.length;
    used.add(t);
    const [kind, title, org, tech] = TEMPLATES[t];
    const needsEvidence = kind !== "award" || r() < 0.4;
    const roll = r();
    const status: Verify = roll < 0.5 ? "verified" : roll < 0.62 ? "pending" : roll < 0.65 ? "rejected" : "unverified";
    const evidenced = needsEvidence && status !== "unverified";
    const e: AEntry = {
      id: `${id}-e${k}`, kind, title, org, period: pick(["Spring 2025", "Fall 2024", "Jun – Aug 2025", "Sep – Nov 2025", "2025"]),
      description: kind === "project" ? `A ${year > 2 ? "capstone-level" : "course"} project built with ${tech.join(" and ")}. Documented in a short report.` : `${title}${org ? ` through ${org}` : ""}.`,
      tech, links: kind === "project" && r() < 0.6 ? [`github.com/${slug(name).toLowerCase()}/${slug(title).toLowerCase()}`] : [],
      projectStatus: kind === "project" ? (r() < 0.7 ? "completed" : "ongoing") : undefined,
      role: kind === "activity" ? pick(["Member", "Mentor", "Volunteer", "Coordinator"]) : undefined,
      status: evidenced || status === "unverified" ? status : "verified",
      evidence: evidenced ? ev(title) : undefined,
      size: evidenced ? `${200 + Math.floor(r() * 1800)} KB` : undefined,
    };
    if (e.status === "pending") e.submittedAt = when(1 + Math.floor(r() * 13));
    if (e.status === "rejected") Object.assign(e, { reason: pick(REASONS), submittedAt: when(14 + Math.floor(r() * 6)), decidedAt: when(8 + Math.floor(r() * 10)), decidedBy: pick(DECIDERS) });
    if (e.status === "verified") {
      if (e.evidence) Object.assign(e, { submittedAt: when(20 + Math.floor(r() * 25)), decidedAt: when(12 + Math.floor(r() * 18)), decidedBy: pick(DECIDERS), verifiedBy: ssAdmin.division });
      else e.verifiedBy = org ?? "Registrar’s Office";
    }
    entries.push(e);
  }

  const results: AStudent["results"] = {};
  const ids = ["python", "sql", "dsa", "react", "ml"];
  const taken = Math.floor(r() * 5);
  for (let k = 0; k < taken; k++) results[ids[(k + i) % ids.length]] = { pct: 42 + Math.floor(r() * 56), takenOn: pick(["3 Oct", "15 Oct", "29 Oct", "12 Nov", "20 Nov"]) };

  const yearFloor = { 1: 2.5, 2: 2.4, 3: 2.3, 4: 2.3 }[year];
  return {
    id, name, academic,
    gpa: known?.gpa ?? Math.round((yearFloor + r() * (3.98 - yearFloor)) * 100) / 100,
    about: r() < 0.9 ? `${academicLine(academic)} student interested in ${pick(INTEREST_POOL).toLowerCase()} and building practical projects.` : "",
    interests: r() < 0.95 ? [...new Set([pick(INTEREST_POOL), pick(INTEREST_POOL), pick(INTEREST_POOL)])].slice(0, 1 + Math.floor(r() * 3)) : [],
    skills, entries, results,
  };
}

/** Layla Haddad is the same student as in the student app, so both sides tell one story. */
function laylaStudent(): AStudent {
  const meta: Record<string, Meta> = {
    k8: { submittedAt: "2025-11-20", size: "1.4 MB" },
    k12: { submittedAt: "2025-11-12", size: "320 KB", decidedAt: "2025-11-14", decidedBy: "Maher Awad", note: "Screenshot didn’t show a running container." },
    e2: { submittedAt: "2025-11-18", size: "2.1 MB" },
    e5: { submittedAt: "2025-08-24", size: "480 KB", decidedAt: "2025-08-30", decidedBy: "Nadia Farouk" },
    e6: { submittedAt: "2025-11-10", size: "860 KB" },
    e7: { submittedAt: "2025-11-09", size: "212 KB", decidedAt: "2025-11-12", decidedBy: "Nadia Farouk" },
    e9: { submittedAt: "2025-11-21", size: "310 KB" },
  };
  return {
    id: "20231457", name: "Layla Haddad", academic: laylaAcademic, gpa: 3.72,
    about: initialAbout, interests: initialInterests,
    skills: initialSkills.map((s) => ({ ...s, ...meta[s.id] })),
    entries: initialEntries.map((e) => ({ ...e, ...meta[e.id] })),
    results: Object.fromEntries(Object.values(initialResults).map((x) => [x.assessmentId, { pct: x.pct, takenOn: x.takenOn }])),
  };
}

export const initialStudents: AStudent[] = [
  laylaStudent(),
  ...KNOWN.map((k, i) => buildStudent(200 + i, k)),
  ...Array.from({ length: 35 }, (_, i) => buildStudent(i + 1)),
];

export const completionOf = (s: AStudent) =>
  completeness({
    about: s.about,
    interests: s.interests,
    skills: s.skills,
    entries: s.entries,
    results: Object.fromEntries(Object.entries(s.results).map(([k, v]) => [k, { assessmentId: k, pct: v.pct, correct: 0, total: 0, takenOn: v.takenOn, seconds: 0, topics: [] }])),
  });

/* ---------- review items ---------- */

export type ItemType = "skill" | EntryKind;
export type ReviewItem = {
  ref: string;
  studentId: string;
  type: ItemType;
  title: string;
  sub: string;
  description?: string;
  status: Verify;
  evidence?: string;
  size?: string;
  submittedAt?: string;
  note?: string;
  reason?: string;
  decidedAt?: string;
  decidedBy?: string;
  tech?: string[];
  links?: string[];
  period?: string;
  level?: Level;
};

export const typeLabel: Record<ItemType, string> = { skill: "Skill", project: "Project", certification: "Certification", activity: "Activity", award: "Award" };

export function reviewItems(s: AStudent): ReviewItem[] {
  const skills: ReviewItem[] = s.skills
    .filter((k) => k.evidence)
    .map((k) => ({
      ref: `${s.id}|skill|${k.id}`, studentId: s.id, type: "skill", title: k.name, sub: `Skill · ${["Beginner", "Intermediate", "Advanced", "Expert"][k.level - 1]} (claimed)`,
      description: `Claims ${["beginner", "intermediate", "advanced", "expert"][k.level - 1]} level in ${k.name}.`, status: k.status, evidence: k.evidence, size: k.size,
      submittedAt: k.submittedAt, note: k.note, reason: k.reason, decidedAt: k.decidedAt, decidedBy: k.decidedBy, level: k.level,
    }));
  const entries: ReviewItem[] = s.entries
    .filter((e) => e.evidence)
    .map((e) => ({
      ref: `${s.id}|entry|${e.id}`, studentId: s.id, type: e.kind, title: e.title, sub: [e.org, e.role].filter(Boolean).join(" · ") || e.tech.slice(0, 3).join(" · "),
      description: e.description, status: e.status, evidence: e.evidence, size: e.size, submittedAt: e.submittedAt, note: e.note, reason: e.reason,
      decidedAt: e.decidedAt, decidedBy: e.decidedBy, tech: e.tech, links: e.links, period: e.period,
    }));
  return [...skills, ...entries];
}

export const allReviewItems = (students: AStudent[]) => students.flatMap(reviewItems);

export type HistoryEntry = { id: string; ref: string; studentId: string; title: string; action: "verified" | "rejected" | "submitted"; note?: string; by?: string; at: string };

/** Decisions already on record for items in scope, newest first. */
export function seedHistory(students: AStudent[]): HistoryEntry[] {
  return allReviewItems(students)
    .filter((i) => i.decidedAt && (i.status === "verified" || i.status === "rejected"))
    .map((i) => ({
      id: `h-${i.ref}`, ref: i.ref, studentId: i.studentId, title: i.title,
      action: i.status as "verified" | "rejected", note: i.reason ?? i.note, by: i.decidedBy, at: i.decidedAt!,
    }))
    .sort((a, b) => b.at.localeCompare(a.at));
}

/* ---------- participation ---------- */

export const PASS_PCT = 70;
export function participation(students: AStudent[], assessmentId: string) {
  const rows = students.filter((s) => s.results[assessmentId]).map((s) => ({ s, ...s.results[assessmentId] }));
  const n = rows.length;
  return {
    rows: rows.sort((a, b) => b.pct - a.pct),
    n,
    avg: n ? Math.round(rows.reduce((t, x) => t + x.pct, 0) / n) : 0,
    pass: n ? Math.round((rows.filter((x) => x.pct >= PASS_PCT).length / n) * 100) : 0,
    buckets: [0, 1, 2, 3, 4].map((b) => rows.filter((x) => Math.min(4, Math.floor(x.pct / 20)) === b).length),
  };
}

/* ---------- matching (admin view) ---------- */

export const MATCH_WEIGHTS = { skills: 45, interests: 15, academic: 20, achievements: 20 } as const;

/** Checks a requirement like "General Program student in CS or IT" against the student's placement. */
function programBlocker(text: string, a: Academic): string | undefined {
  const depts = (["CS", "IT", "IS"] as const).filter((d) => new RegExp(`\\b${d}\\b`).test(text));
  const specs = [/\bAI\b/.test(text) ? "AI" : null, /Cybersecurity/.test(text) ? "Cybersecurity" : null].filter(Boolean) as string[];
  if (!depts.length && !specs.length) return undefined;
  if (a.program === "credit") {
    if (specs.includes(a.spec) || /Credit Program/.test(text) && !specs.length) return undefined;
    return depts.length && !specs.length ? "Open to General Program students only" : `Not open to the ${a.spec === "AI" ? "AI" : "Cybersecurity"} specialization`;
  }
  if (!depts.length) return "Open to Credit Program students only";
  if (!a.dept || a.year <= 2) return "No department selected yet (chosen after Year 2)";
  return depts.includes(a.dept) ? undefined : `${a.dept} isn’t in the eligible departments`;
}

export type AdminMatch = {
  student: AStudent;
  opp: Opportunity;
  score: number;
  eligible: boolean;
  blockers: string[];
  factors: { key: keyof typeof MATCH_WEIGHTS; label: string; pct: number; weight: number; points: number; note: string }[];
  matched: { name: string; verified: boolean }[];
  missing: string[];
  interests: string[];
};

export function adminMatch(opp: Opportunity, student: AStudent): AdminMatch {
  const m = computeMatch(opp, student.skills, student.interests);
  const blockers: string[] = [];
  for (const e of opp.eligibility) {
    const t = e.text;
    const gpa = t.match(/GPA of (\d\.\d)/i);
    if (gpa && student.gpa < Number(gpa[1])) blockers.push(`GPA ${student.gpa.toFixed(2)} is below the required ${gpa[1]}`);
    const yr = yearOf(student);
    // Year-based rules only apply to the General Program, which is the only program with defined years.
    if (/Year 3 or above|junior or senior/i.test(t) && yr !== undefined && yr < 3) blockers.push("Requires Year 3 or above");
    if (/Graduating in 2026/i.test(t) && yr !== undefined && yr < 4) blockers.push("Requires graduating in 2026 or earlier");
    const why = programBlocker(t, student.academic);
    if (why) blockers.push(why);
  }
  const academic = Math.max(0, Math.min(100, Math.round(((student.gpa - 2) / 2) * 100)));
  const verifiedEntries = student.entries.filter((e) => e.status === "verified").length;
  const ach = Math.min(100, verifiedEntries * 34);
  const w = MATCH_WEIGHTS;
  const raw: Omit<AdminMatch["factors"][number], "points">[] = [
    { key: "skills", label: "Skills", pct: m.parts.skills, weight: w.skills, note: `${m.matched.length} of ${opp.skills.length} required skills (${m.matched.filter((x) => x.verified).length} verified)` },
    { key: "interests", label: "Interests", pct: m.parts.interests, weight: w.interests, note: m.interests.length ? m.interests.join(", ") : "No overlap with stated interests" },
    { key: "academic", label: "Academic performance", pct: academic, weight: w.academic, note: `GPA ${student.gpa.toFixed(2)} on a 2.0 to 4.0 scale` },
    { key: "achievements", label: "Verified achievements", pct: ach, weight: w.achievements, note: `${verifiedEntries} verified projects, certifications or awards` },
  ];
  const factors = raw.map((f) => ({ ...f, points: Math.round((f.pct * f.weight) / 100) }));
  const score = Math.min(96, factors.reduce((t, f) => t + f.points, 0));
  return { student, opp, score, eligible: blockers.length === 0, blockers: [...new Set(blockers)], factors, matched: m.matched, missing: m.missing, interests: m.interests };
}

export const MIN_RANKED = 40;
/** Scores at or above this are called strong matches in admin summaries. */
export const STRONG = 60;

export function rankStudents(opp: Opportunity, students: AStudent[]) {
  const all = students.map((s) => adminMatch(opp, s));
  return {
    ranked: all.filter((m) => m.eligible && m.score >= MIN_RANKED).sort((a, b) => b.score - a.score),
    ineligible: all.filter((m) => !m.eligible),
  };
}

export const openOpportunities = opportunities.filter(isOpen);

/* ---------- cohort helpers ---------- */

export type Filters = { group: "all" | GroupKey; year: string; completion: "all" | "complete" | "incomplete" };
export const noFilters: Filters = { group: "all", year: "all", completion: "all" };

export function applyFilters(list: AStudent[], f: Filters) {
  return list.filter((s) => {
    if (f.group !== "all" && groupOf(s) !== f.group) return false;
    // Years exist only in the General Program, so a year filter leaves Credit Program students out.
    if (f.year !== "all" && String(yearOf(s)) !== f.year) return false;
    if (f.completion !== "all") {
      const c = completionOf(s).pct >= COMPLETE_AT;
      if ((f.completion === "complete") !== c) return false;
    }
    return true;
  });
}

export const yearLabel = (y: number) => `Year ${y}`;
export { academicLine, academicShort, departmentLabel, programName };
export const verifiedCount = (s: AStudent) => [...s.skills, ...s.entries].filter((x) => x.status === "verified").length;
export const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
export const best = (s: AStudent) => Math.max(0, ...openOpportunities.map((o) => adminMatch(o, s)).filter((m) => m.eligible).map((m) => m.score));
