import { CalendarClock, FileCheck2, GraduationCap, BookOpen } from "@/components/icons";
import type { AppNotification, NotificationConfig } from "@/components/NotificationsScreen";

/* ---------- deterministic sample generator ---------- */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  "Omar",
  "Sara",
  "Yousef",
  "Lina",
  "Ahmad",
  "Noor",
  "Khaled",
  "Rana",
  "Hamza",
  "Dana",
  "Tariq",
  "Maya",
  "Faris",
  "Hala",
  "Zaid",
  "Leen",
  "Basel",
  "Rawan",
  "Sami",
  "Jana",
  "Adam",
  "Tala",
  "Nadim",
  "Yara",
  "Karim",
  "Salma",
  "Majd",
  "Aya",
  "Fadi",
  "Reem",
  "Ibrahim",
  "Dima",
  "Hadi",
  "Lara",
  "Rami",
  "Joud",
];
const LAST = [
  "Nasser",
  "Saleh",
  "Khoury",
  "Mansour",
  "Barakat",
  "Odeh",
  "Hijazi",
  "Darwish",
  "Qasem",
  "Azzam",
  "Shami",
  "Najjar",
  "Tamimi",
  "Sabbagh",
  "Farah",
  "Jaber",
  "Karam",
  "Hamdan",
  "Ayoub",
  "Masri",
  "Zoubi",
  "Bitar",
];

/* ---------- professor ---------- */

export const professor = {
  title: "Dr.",
  name: "Rania Khalil",
  fullName: "Dr. Rania Khalil",
  lastName: "Khalil",
  rank: "Associate Professor",
  staffId: "10045821",
  email: "r.khalil@unibridge.edu",
  /** Teaches in the General Program, in the CS department. */
  program: "General Program",
  departmentCode: "CS",
  department: "CS — Computer Science",
  specialization: "Database Systems & Data Engineering",
  degree: "Ph.D. Computer Science",
  joined: "Since 2016",
  office: "Building C, Room 214",
};

export type ProfessorProfile = {
  phone: string;
  officeHours: string;
  about: string;
  research: string[];
};

export const initialProfessorProfile: ProfessorProfile = {
  phone: "+962 6 535 4127",
  officeHours: "Sun & Tue, 11:00 AM – 12:00 PM",
  about:
    "I teach database systems and lead the Data Engineering Lab. Students are welcome during office hours or by appointment.",
  research: ["Query Optimization", "Distributed Databases", "Data Quality", "Learning Analytics"],
};

/* ---------- courses & rosters ---------- */

export type RosterStudent = { id: string; name: string; attendance: number };

export type Course = {
  id: string;
  code: string;
  name: string;
  section: string;
  schedule: string;
  room: string;
  enrolled: number;
  accent: string;
  tint: string;
  /** Session today (Mon 24 Nov) if any. */
  todaySession?: string;
  nextSession: string;
};

export const courses: Course[] = [
  {
    id: "cs341",
    code: "CS 341",
    name: "Database Systems",
    section: "Section 01",
    schedule: "Sun · Tue  9:00–10:15 AM",
    room: "C-105",
    enrolled: 42,
    accent: "bg-brand-600",
    tint: "bg-brand-50 text-brand-700",
    nextSession: "Tue 25 Nov · 9:00 AM",
  },
  {
    id: "cs205",
    code: "CS 205",
    name: "Data Structures",
    section: "Section 02",
    schedule: "Mon · Wed  9:00–10:15 AM",
    room: "C-118",
    enrolled: 56,
    accent: "bg-teal-600",
    tint: "bg-teal-50 text-teal-700",
    todaySession: "Today · 9:00–10:15 AM",
    nextSession: "Today · 9:00 AM",
  },
  {
    id: "cs441",
    code: "CS 441",
    name: "Advanced Databases",
    section: "Section 01",
    schedule: "Mon · Wed  12:30–1:45 PM",
    room: "C-210",
    enrolled: 28,
    accent: "bg-violet-600",
    tint: "bg-violet-50 text-violet-700",
    todaySession: "Today · 12:30–1:45 PM",
    nextSession: "Today · 12:30 PM",
  },
  {
    id: "cs499",
    code: "CS 499",
    name: "Senior Project",
    section: "Supervision group B",
    schedule: "Thu  2:00–4:00 PM",
    room: "Data Lab C-301",
    enrolled: 12,
    accent: "bg-amber-500",
    tint: "bg-amber-50 text-amber-800",
    nextSession: "Thu 27 Nov · 2:00 PM",
  },
];

export const courseById = Object.fromEntries(courses.map((c) => [c.id, c])) as Record<
  string,
  Course
>;

function buildRoster(course: Course, seed: number): RosterStudent[] {
  const r = rng(seed);
  const used = new Set<string>();
  const list: RosterStudent[] = [];
  if (course.id === "cs341") {
    list.push({ id: "20231457", name: "Layla Haddad", attendance: 96 });
    used.add("Layla Haddad");
  }
  const yearPrefix = course.id === "cs499" ? "2022" : course.id === "cs205" ? "2024" : "2023";
  while (list.length < course.enrolled) {
    const name = `${FIRST[Math.floor(r() * FIRST.length)]} ${LAST[Math.floor(r() * LAST.length)]}`;
    if (used.has(name)) continue;
    used.add(name);
    const roll = r();
    const attendance = roll < 0.1 ? 58 + Math.floor(r() * 16) : 78 + Math.floor(r() * 23);
    list.push({
      id: `${yearPrefix}${String(1000 + Math.floor(r() * 8999)).padStart(4, "0")}`,
      name,
      attendance: Math.min(attendance, 100),
    });
  }
  return list.sort((a, b) => a.name.localeCompare(b.name));
}

export const rosters: Record<string, RosterStudent[]> = Object.fromEntries(
  courses.map((c, i) => [c.id, buildRoster(c, 41 + i * 97)]),
);

export const totalStudents = courses.reduce((n, c) => n + c.enrolled, 0);

/* ---------- materials ---------- */

export type Material = {
  id: string;
  title: string;
  kind: "pdf" | "slides" | "link" | "video";
  meta: string;
};

export const materials: Record<string, Material[]> = {
  cs341: [
    {
      id: "m1",
      title: "Week 12 · Functional Dependencies & Normal Forms",
      kind: "slides",
      meta: "Slides · 4.2 MB · 23 Nov",
    },
    {
      id: "m2",
      title: "Normalization worked examples",
      kind: "pdf",
      meta: "PDF · 1.1 MB · 23 Nov",
    },
    {
      id: "m3",
      title: "Lecture recording · 18 Nov",
      kind: "video",
      meta: "Video · 74 min · 18 Nov",
    },
    {
      id: "m4",
      title: "Week 11 · Transactions & Concurrency",
      kind: "slides",
      meta: "Slides · 3.8 MB · 16 Nov",
    },
    {
      id: "m5",
      title: "PostgreSQL lab environment guide",
      kind: "link",
      meta: "Link · Updated 2 Nov",
    },
    { id: "m6", title: "Course syllabus · Fall 2025", kind: "pdf", meta: "PDF · 320 KB · 1 Sep" },
  ],
  cs205: [
    {
      id: "m7",
      title: "Week 12 · Binary Search Trees",
      kind: "slides",
      meta: "Slides · 5.0 MB · 22 Nov",
    },
    { id: "m8", title: "Lab 7 starter code", kind: "link", meta: "Link · 22 Nov" },
    { id: "m9", title: "Big-O cheat sheet", kind: "pdf", meta: "PDF · 210 KB · 10 Sep" },
  ],
  cs441: [
    {
      id: "m10",
      title: "Query optimization: cost models",
      kind: "slides",
      meta: "Slides · 2.9 MB · 19 Nov",
    },
    {
      id: "m11",
      title: "Reading: The Design of Postgres (1986)",
      kind: "pdf",
      meta: "PDF · 2.4 MB · 12 Nov",
    },
  ],
  cs499: [],
};

/* ---------- assignments & submissions ---------- */

export type Submission = {
  studentId: string;
  submittedAt: string;
  late: boolean;
  file: string;
  note?: string;
  grade?: number;
  feedback?: string;
};

export type Assignment = {
  id: string;
  courseId: string;
  title: string;
  type: string;
  description: string;
  due: string;
  status: "open" | "closed";
  points: number;
  submissions: Submission[];
};

type Seed = Omit<Assignment, "submissions"> & {
  submitted: number;
  graded: number;
  exclude?: string[];
};

const seeds: Seed[] = [
  {
    id: "a1",
    courseId: "cs341",
    title: "Schema Normalization",
    type: "Assignment 3",
    description:
      "Normalize the provided university library schema to 3NF and BCNF. Show all functional dependencies, decomposition steps, and justify each lossless-join decomposition.",
    due: "Tue 25 Nov · 11:59 PM",
    status: "open",
    points: 100,
    submitted: 31,
    graded: 12,
    exclude: ["20231457"],
  },
  {
    id: "a2",
    courseId: "cs441",
    title: "Research Project Proposal",
    type: "Project",
    description:
      "Submit a 3-page proposal for your semester research project, including motivation, related work, and an evaluation plan.",
    due: "Thu 20 Nov · 11:59 PM",
    status: "closed",
    points: 50,
    submitted: 26,
    graded: 9,
  },
  {
    id: "a3",
    courseId: "cs205",
    title: "Binary Search Trees",
    type: "Lab 7",
    description:
      "Implement insert, delete, and in-order traversal for a BST in Java. Include unit tests for edge cases.",
    due: "Thu 27 Nov · 11:59 PM",
    status: "open",
    points: 20,
    submitted: 18,
    graded: 0,
  },
  {
    id: "a4",
    courseId: "cs499",
    title: "Progress Report 2",
    type: "Report",
    description:
      "Summarize progress since the first milestone, updated timeline, risks, and a demo plan for the final presentation.",
    due: "Mon 1 Dec · 5:00 PM",
    status: "open",
    points: 30,
    submitted: 4,
    graded: 0,
  },
  {
    id: "a5",
    courseId: "cs341",
    title: "ER Modeling",
    type: "Assignment 2",
    description:
      "Design an ER diagram for a campus housing system and map it to a relational schema.",
    due: "Sun 2 Nov · 11:59 PM",
    status: "closed",
    points: 100,
    submitted: 40,
    graded: 40,
  },
];

const notes = [
  "I included an extra example for the BCNF section.",
  "Apologies for the delay. I had a medical appointment.",
  "Diagrams are on the last page.",
  undefined,
  undefined,
  undefined,
];

function buildSubmissions(seed: Seed, index: number): Submission[] {
  const r = rng(500 + index * 31);
  const roster = rosters[seed.courseId].filter((s) => !seed.exclude?.includes(s.id));
  const order = [...roster];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  order.length = Math.min(order.length, seed.submitted);
  return order.map((s, i) => {
    const late = seed.status === "closed" ? i >= seed.submitted - 2 : false;
    const hour = 8 + Math.floor(r() * 14);
    const graded = i < seed.graded;
    const grade = graded ? Math.round(seed.points * (0.62 + r() * 0.38)) : undefined;
    return {
      studentId: s.id,
      submittedAt:
        i < 3 && seed.status === "open"
          ? `Today, ${hour > 12 ? hour - 12 : hour}:${String(Math.floor(r() * 59)).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`
          : `${18 + Math.floor(r() * 5)} Nov, ${hour > 12 ? hour - 12 : hour}:${String(Math.floor(r() * 59)).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`,
      late,
      file: `${s.name.split(" ")[1].toLowerCase()}_${seed.type.toLowerCase().replace(/\s+/g, "")}.pdf`,
      note: notes[Math.floor(r() * notes.length)],
      grade,
      feedback: graded
        ? "Clear structure and correct reasoning. Review the BCNF decomposition step."
        : undefined,
    };
  });
}

export const initialAssignments: Assignment[] = seeds.map(
  ({ submitted: _s, graded: _g, exclude: _e, ...a }, i) => ({
    ...a,
    submissions: buildSubmissions(seeds[i], i),
  }),
);

export const pendingReview = (a: Assignment) =>
  a.submissions.filter((s) => s.grade === undefined).length;

export function findStudent(courseId: string, id: string) {
  return rosters[courseId].find((s) => s.id === id)!;
}

/* ---------- schedule & activity ---------- */

export type ScheduleItem = {
  id: string;
  time: string;
  end: string;
  title: string;
  detail: string;
  kind: "lecture" | "office" | "meeting" | "deadline";
  status?: "next" | "done";
};

export const todaySchedule: ScheduleItem[] = [
  {
    id: "s1",
    time: "9:00",
    end: "10:15 AM",
    title: "CS 205 · Data Structures",
    detail: "Lecture · Room C-118",
    kind: "lecture",
    status: "next",
  },
  {
    id: "s2",
    time: "11:00",
    end: "12:00 PM",
    title: "Office hours",
    detail: "Building C, Room 214",
    kind: "office",
  },
  {
    id: "s3",
    time: "12:30",
    end: "1:45 PM",
    title: "CS 441 · Advanced Databases",
    detail: "Lecture · Room C-210",
    kind: "lecture",
  },
  {
    id: "s4",
    time: "2:00",
    end: "3:00 PM",
    title: "Department council meeting",
    detail: "Faculty board room, Building A",
    kind: "meeting",
  },
];

export const upcoming: ScheduleItem[] = [
  {
    id: "u1",
    time: "Tue",
    end: "9:00 AM",
    title: "CS 341 · Database Systems",
    detail: "Lecture · Room C-105",
    kind: "lecture",
  },
  {
    id: "u2",
    time: "Tue",
    end: "11:59 PM",
    title: "Assignment 3 closes",
    detail: "CS 341 · 31 of 42 submitted",
    kind: "deadline",
  },
];

export type Activity = {
  id: string;
  who: string;
  text: string;
  time: string;
  kind: "submission" | "attendance" | "grades" | "material";
};

export const recentActivity: Activity[] = [
  {
    id: "r1",
    who: "Omar Saleh",
    text: "submitted Assignment 3 · CS 341",
    time: "12m ago",
    kind: "submission",
  },
  {
    id: "r2",
    who: "4 students",
    text: "submitted Lab 7 · CS 205",
    time: "1h ago",
    kind: "submission",
  },
  {
    id: "r3",
    who: "You",
    text: "uploaded Normalization worked examples · CS 341",
    time: "Yesterday",
    kind: "material",
  },
  {
    id: "r4",
    who: "You",
    text: "published grades for Assignment 2 · CS 341",
    time: "2 days ago",
    kind: "grades",
  },
];

/* ---------- attendance ---------- */

export type AttendanceStatus = "present" | "late" | "absent";

export type Session = { id: string; date: string; present: number; late: number; absent: number };

export function sessionHistory(courseId: string): Session[] {
  const c = courseById[courseId];
  const r = rng(c.enrolled * 13);
  const dates =
    courseId === "cs205" || courseId === "cs441"
      ? ["Wed 19 Nov", "Mon 17 Nov", "Wed 12 Nov", "Mon 10 Nov", "Wed 5 Nov", "Mon 3 Nov"]
      : courseId === "cs341"
        ? ["Sun 23 Nov", "Tue 18 Nov", "Sun 16 Nov", "Tue 11 Nov", "Sun 9 Nov", "Tue 4 Nov"]
        : ["Thu 20 Nov", "Thu 13 Nov", "Thu 6 Nov", "Thu 30 Oct"];
  return dates.map((date, i) => {
    const absent = Math.floor(r() * c.enrolled * 0.12);
    const late = Math.floor(r() * c.enrolled * 0.08);
    return { id: `${courseId}-s${i}`, date, absent, late, present: c.enrolled - absent - late };
  });
}

/* ---------- notifications ---------- */

export type ProfNotificationCategory = "submission" | "deadline" | "course" | "academic";

export const professorNotificationConfig: NotificationConfig<ProfNotificationCategory> = {
  categories: {
    submission: {
      icon: FileCheck2,
      tint: "bg-emerald-50 text-emerald-700",
      label: "New submission",
      filterLabel: "Submissions",
    },
    deadline: {
      icon: CalendarClock,
      tint: "bg-rose-50 text-rose-600",
      label: "Upcoming deadline",
      filterLabel: "Deadlines",
    },
    course: {
      icon: BookOpen,
      tint: "bg-violet-50 text-violet-700",
      label: "Course update",
      filterLabel: "Courses",
    },
    academic: {
      icon: GraduationCap,
      tint: "bg-brand-50 text-brand-700",
      label: "Academic",
      filterLabel: "Academic",
    },
  },
  sampleFilter: "submission",
  emptyText: "New submissions, deadlines, course updates, and academic notices will appear here.",
};

export const initialProfessorNotifications: AppNotification<ProfNotificationCategory>[] = [
  {
    id: "p1",
    category: "submission",
    title: "Omar Saleh submitted Assignment 3",
    body: "CS 341 · Schema Normalization. 19 submissions are waiting for review.",
    time: "12m ago",
    group: "Today",
    read: false,
  },
  {
    id: "p2",
    category: "deadline",
    title: "Assignment 3 closes tomorrow",
    body: "CS 341 · 11 registered students haven’t submitted yet.",
    time: "1h ago",
    group: "Today",
    read: false,
  },
  {
    id: "p3",
    category: "submission",
    title: "4 new Lab 7 submissions",
    body: "CS 205 · Binary Search Trees. 18 of 56 submitted so far.",
    time: "1h ago",
    group: "Today",
    read: false,
  },
  {
    id: "p4",
    category: "course",
    title: "Room change for CS 441 on Wednesday",
    body: "Wednesday’s lecture moves to Room C-204 due to maintenance.",
    time: "3h ago",
    group: "Today",
    read: true,
  },
  {
    id: "p5",
    category: "academic",
    title: "Midterm grades due 30 November",
    body: "The Registrar’s Office asks all faculty to submit midterm grades by Sunday.",
    time: "Yesterday, 4:10 PM",
    group: "Yesterday",
    read: false,
  },
  {
    id: "p6",
    category: "deadline",
    title: "Progress Report 2 due 1 December",
    body: "CS 499 · 4 of 12 students have submitted.",
    time: "Yesterday, 9:00 AM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "p7",
    category: "course",
    title: "Enrollment updated for CS 341",
    body: "1 student added after the late-registration period. Roster now 42.",
    time: "20 Nov",
    group: "Earlier",
    read: true,
  },
  {
    id: "p8",
    category: "academic",
    title: "Department council meeting agenda",
    body: "Monday 24 Nov, 2:00 PM. Agenda: Spring 2026 course offerings.",
    time: "19 Nov",
    group: "Earlier",
    read: true,
  },
];
