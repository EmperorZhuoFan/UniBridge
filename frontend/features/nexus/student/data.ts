import {
  TODAY,
  addDays,
  daysFromToday,
  minutes,
  weekday,
  withWeekday,
  time12,
} from "@/features/command/student/date";

export { TODAY };

/* ---------- courses ---------- */

export type Professor = {
  name: string;
  rank: string;
  email: string;
  office: string;
  hours: string;
};

export type Course = {
  id: string;
  code: string;
  name: string;
  credits: number;
  section: string;
  professor: Professor;
  /** 0 = Sunday. */
  days: number[];
  start: string;
  end: string;
  room: string;
  description: string;
  /** Share of the syllabus covered so far. */
  progress: number;
  /** Current standing from graded work. */
  standing: { pct: number; letter: string };
  accent: string;
  tint: string;
  bar: string;
};

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const scheduleText = (c: Course) =>
  `${c.days.map((d) => dayNames[d]).join(" · ")}  ${time12(c.start).replace(" AM", "").replace(" PM", "")}–${time12(c.end)}`;

export const courses: Course[] = [
  {
    id: "cs341",
    code: "CS 341",
    name: "Database Systems",
    credits: 3,
    section: "Section 01",
    professor: {
      name: "Dr. Rania Khalil",
      rank: "Associate Professor",
      email: "r.khalil@unibridge.edu",
      office: "Building C · Room 214",
      hours: "Sun & Tue, 11:00 AM – 12:00 PM",
    },
    days: [0, 2],
    start: "09:00",
    end: "10:15",
    room: "C-105",
    description:
      "Relational model, SQL, schema design and normalization, transactions, concurrency control and indexing. Labs use PostgreSQL.",
    progress: 78,
    standing: { pct: 91, letter: "A-" },
    accent: "bg-brand-600",
    tint: "bg-brand-50 text-brand-700",
    bar: "bg-brand-500",
  },
  {
    id: "math220",
    code: "MATH 220",
    name: "Linear Algebra",
    credits: 3,
    section: "Section 03",
    professor: {
      name: "Dr. Samir Haddadin",
      rank: "Professor",
      email: "s.haddadin@unibridge.edu",
      office: "Building A · Room 308",
      hours: "Mon & Wed, 1:00 – 2:00 PM",
    },
    days: [1, 3],
    start: "10:00",
    end: "11:15",
    room: "A-204",
    description:
      "Vector spaces, matrices, determinants, eigenvalues and diagonalization, with applications to data and graphics.",
    progress: 72,
    standing: { pct: 82, letter: "B" },
    accent: "bg-teal-600",
    tint: "bg-teal-50 text-teal-700",
    bar: "bg-teal-500",
  },
  {
    id: "cs365",
    code: "CS 365",
    name: "Software Engineering",
    credits: 3,
    section: "Section 02",
    professor: {
      name: "Dr. Majd Rimawi",
      rank: "Assistant Professor",
      email: "m.rimawi@unibridge.edu",
      office: "Building E · Room 120",
      hours: "Sun & Tue, 1:00 – 2:00 PM",
    },
    days: [0, 2],
    start: "10:30",
    end: "11:45",
    room: "E-201",
    description:
      "Agile practices, requirements, design patterns, testing and delivery, taught through a semester-long team project with graded sprints.",
    progress: 80,
    standing: { pct: 94, letter: "A" },
    accent: "bg-violet-600",
    tint: "bg-violet-50 text-violet-700",
    bar: "bg-violet-500",
  },
  {
    id: "cs352",
    code: "CS 352",
    name: "Operating Systems",
    credits: 3,
    section: "Section 01",
    professor: {
      name: "Dr. Fadi Abbadi",
      rank: "Associate Professor",
      email: "f.abbadi@unibridge.edu",
      office: "Building C · Room 305",
      hours: "Mon & Wed, 2:00 – 3:00 PM",
    },
    days: [1, 3],
    start: "12:30",
    end: "13:45",
    room: "C-112",
    description:
      "Processes and threads, scheduling, synchronization, memory management and file systems, with weekly C programming labs.",
    progress: 74,
    standing: { pct: 90, letter: "A-" },
    accent: "bg-amber-500",
    tint: "bg-amber-50 text-amber-800",
    bar: "bg-amber-500",
  },
  {
    id: "stat210",
    code: "STAT 210",
    name: "Probability & Statistics",
    credits: 3,
    section: "Section 04",
    professor: {
      name: "Dr. Nadine Qaddoumi",
      rank: "Lecturer",
      email: "n.qaddoumi@unibridge.edu",
      office: "Building A · Room 215",
      hours: "Thu, 12:00 – 2:00 PM",
    },
    days: [4],
    start: "09:00",
    end: "11:30",
    room: "A-101",
    description:
      "Probability, random variables, distributions, estimation and hypothesis testing with examples from engineering and data science.",
    progress: 70,
    standing: { pct: 86, letter: "B+" },
    accent: "bg-sky-600",
    tint: "bg-sky-50 text-sky-700",
    bar: "bg-sky-500",
  },
  {
    id: "ds301",
    code: "DS 301",
    name: "Introduction to Data Science",
    credits: 3,
    section: "Section 01",
    professor: {
      name: "Dr. Omar Nasser",
      rank: "Assistant Professor",
      email: "o.nasser@unibridge.edu",
      office: "Building E · AI Lab",
      hours: "Tue & Thu, 3:00 – 4:00 PM",
    },
    days: [1, 3],
    start: "14:00",
    end: "15:15",
    room: "C-301",
    description:
      "The data science workflow: collection, cleaning, exploration, modelling and communication, using Python notebooks.",
    progress: 76,
    standing: { pct: 93, letter: "A" },
    accent: "bg-rose-600",
    tint: "bg-rose-50 text-rose-700",
    bar: "bg-rose-500",
  },
];

export const courseById = Object.fromEntries(courses.map((c) => [c.id, c])) as Record<
  string,
  Course
>;

/** A course the student is not registered in. Used to show the no-access state. */
export const unregisteredCourse = {
  id: "cs441",
  code: "CS 441",
  name: "Advanced Databases",
  professor: "Dr. Rania Khalil",
};

export const semester = {
  name: "Fall 2025",
  week: 12,
  weeks: 15,
  start: "2025-09-07",
  end: "2025-12-19",
};

/* ---------- materials ---------- */

export type MaterialKind = "slides" | "pdf" | "video" | "doc" | "link" | "code";
export type Material = {
  id: string;
  courseId: string;
  topic: string;
  title: string;
  description: string;
  kind: MaterialKind;
  size: string;
  uploaded: string;
};

const mat = (
  id: string,
  courseId: string,
  topic: string,
  title: string,
  description: string,
  kind: MaterialKind,
  size: string,
  uploaded: string,
): Material => ({ id, courseId, topic, title, description, kind, size, uploaded });

export const materials: Material[] = [
  mat(
    "m1",
    "cs341",
    "Week 12 · Normal forms",
    "Functional dependencies & normal forms",
    "Lecture slides covering 1NF through BCNF with decomposition steps.",
    "slides",
    "4.2 MB",
    "2025-11-23",
  ),
  mat(
    "m2",
    "cs341",
    "Week 12 · Normal forms",
    "Normalization worked examples",
    "Four fully worked examples. Useful for Assignment 3.",
    "pdf",
    "1.1 MB",
    "2025-11-23",
  ),
  mat(
    "m3",
    "cs341",
    "Week 11 · Transactions",
    "Transactions & concurrency",
    "ACID properties, isolation levels and locking.",
    "slides",
    "3.8 MB",
    "2025-11-16",
  ),
  mat(
    "m4",
    "cs341",
    "Week 11 · Transactions",
    "Lecture recording · 18 Nov",
    "Full recording of the Tuesday lecture.",
    "video",
    "74 min",
    "2025-11-18",
  ),
  mat(
    "m5",
    "cs341",
    "Labs & setup",
    "PostgreSQL lab environment guide",
    "Install and configure the course database.",
    "link",
    "Link",
    "2025-11-02",
  ),
  mat(
    "m6",
    "cs341",
    "Course information",
    "Course syllabus · Fall 2025",
    "Grading policy, schedule and academic integrity.",
    "pdf",
    "320 KB",
    "2025-09-01",
  ),
  mat(
    "m7",
    "math220",
    "Week 12 · Eigenvalues",
    "Eigenvalues & eigenvectors",
    "Characteristic polynomial and diagonalization.",
    "slides",
    "2.6 MB",
    "2025-11-23",
  ),
  mat(
    "m8",
    "math220",
    "Week 12 · Eigenvalues",
    "Quiz 4 practice sheet",
    "Twelve practice problems with answers.",
    "pdf",
    "640 KB",
    "2025-11-22",
  ),
  mat(
    "m9",
    "math220",
    "Week 11 · Determinants",
    "Determinants & cofactor expansion",
    "Properties and computation strategies.",
    "slides",
    "2.1 MB",
    "2025-11-17",
  ),
  mat(
    "m10",
    "cs365",
    "Sprint 2",
    "Sprint 2 demo guidelines",
    "What to show, timing and the marking rubric.",
    "pdf",
    "280 KB",
    "2025-11-21",
  ),
  mat(
    "m11",
    "cs365",
    "Sprint 2",
    "Design patterns in practice",
    "Observer, Strategy and Factory examples.",
    "slides",
    "3.4 MB",
    "2025-11-18",
  ),
  mat(
    "m12",
    "cs365",
    "Course information",
    "Team project handbook",
    "Roles, ceremonies and the grading breakdown.",
    "pdf",
    "510 KB",
    "2025-09-08",
  ),
  mat(
    "m13",
    "cs352",
    "Week 12 · Memory",
    "Paging and virtual memory",
    "Page tables, TLBs and replacement policies.",
    "slides",
    "4.9 MB",
    "2025-11-23",
  ),
  mat(
    "m14",
    "cs352",
    "Labs",
    "Lab 6 starter code",
    "Skeleton for the page replacement simulator.",
    "code",
    "ZIP · 120 KB",
    "2025-11-20",
  ),
  mat(
    "m15",
    "cs352",
    "Labs",
    "Lab 6 specification",
    "Requirements and sample inputs.",
    "pdf",
    "190 KB",
    "2025-11-20",
  ),
  mat(
    "m16",
    "stat210",
    "Week 12 · Estimation",
    "Confidence intervals",
    "Interval estimation for means and proportions.",
    "slides",
    "2.2 MB",
    "2025-11-20",
  ),
  mat(
    "m17",
    "stat210",
    "Week 12 · Estimation",
    "Homework 5",
    "Problem set with a data file.",
    "doc",
    "DOCX · 96 KB",
    "2025-11-20",
  ),
  mat(
    "m18",
    "ds301",
    "Week 12 · Cleaning data",
    "Data cleaning with pandas",
    "Missing values, outliers and type fixes. Notebook included.",
    "code",
    "IPYNB · 340 KB",
    "2025-11-22",
  ),
  mat(
    "m19",
    "ds301",
    "Week 12 · Cleaning data",
    "Guest talk: data at Northwind",
    "Recording and slides from the industry session.",
    "video",
    "52 min",
    "2025-11-19",
  ),
];

/* ---------- assignments ---------- */

export type FileRef = { name: string; size: string; kind: "pdf" | "image" };

export type Submission = {
  id: string;
  at: string;
  files: FileRef[];
  comment?: string;
  late?: boolean;
};

export type Assignment = {
  id: string;
  courseId: string;
  title: string;
  type: string;
  description: string;
  requirements: string[];
  /** ISO date. */
  dueDate: string;
  dueTime: string;
  points: number;
  weight: string;
  brief?: FileRef;
  /** Last ISO date late work is accepted, if any. */
  lateUntil?: string;
  submissions: Submission[];
  grade?: { score: number; feedback: string; gradedOn: string };
};

export type AssignmentStatus = "pending" | "submitted" | "overdue" | "graded";

export function statusOf(a: Assignment): AssignmentStatus {
  if (a.grade) return "graded";
  if (a.submissions.length) return "submitted";
  return a.dueDate < TODAY ? "overdue" : "pending";
}

export const dueLabel = (a: Pick<Assignment, "dueDate" | "dueTime">) =>
  `${withWeekday(a.dueDate)} · ${time12(a.dueTime)}`;

const sub = (
  id: string,
  at: string,
  name: string,
  size: string,
  comment?: string,
  late?: boolean,
): Submission => ({ id, at, files: [{ name, size, kind: "pdf" }], comment, late });

export const initialAssignments: Assignment[] = [
  {
    id: "a1",
    courseId: "cs341",
    title: "Schema Normalization",
    type: "Assignment 3",
    description:
      "Normalize the provided university library schema to 3NF and BCNF. Show all functional dependencies, decomposition steps, and justify each lossless-join decomposition.",
    requirements: [
      "List every functional dependency",
      "Show each decomposition step",
      "Justify lossless-join for each split",
      "Submit one PDF, maximum 10 pages",
    ],
    dueDate: "2025-11-25",
    dueTime: "23:59",
    points: 100,
    weight: "8% of final grade",
    brief: { name: "assignment3_library_schema.pdf", size: "220 KB", kind: "pdf" },
    submissions: [],
  },
  {
    id: "a2",
    courseId: "cs341",
    title: "ER Modeling",
    type: "Assignment 2",
    description:
      "Design an ER diagram for a campus housing system and map it to a relational schema.",
    requirements: ["ER diagram with cardinalities", "Relational mapping", "Short design rationale"],
    dueDate: "2025-11-02",
    dueTime: "23:59",
    points: 100,
    weight: "8% of final grade",
    submissions: [
      sub(
        "s1",
        "Sun 2 Nov · 8:41 PM",
        "haddad_er_modeling.pdf",
        "1.4 MB",
        "Diagrams are on the last page.",
      ),
    ],
    grade: {
      score: 92,
      feedback: "Clear diagram and correct mapping. Add participation constraints next time.",
      gradedOn: "2025-11-09",
    },
  },
  {
    id: "a3",
    courseId: "cs341",
    title: "SQL Fundamentals",
    type: "Assignment 1",
    description: "Write queries against the sample university database.",
    requirements: ["Twenty queries", "Include result screenshots"],
    dueDate: "2025-10-05",
    dueTime: "23:59",
    points: 100,
    weight: "8% of final grade",
    submissions: [sub("s2", "Sat 4 Oct · 10:12 PM", "haddad_sql_fundamentals.pdf", "960 KB")],
    grade: {
      score: 96,
      feedback: "Excellent. Query 14 could use a join instead of a subquery.",
      gradedOn: "2025-10-12",
    },
  },
  {
    id: "a4",
    courseId: "math220",
    title: "Problem Set 6",
    type: "Problem set",
    description: "Eigenvalues, eigenvectors and diagonalization problems from sections 5.1 to 5.3.",
    requirements: ["Show every step", "Scanned handwriting is fine if legible"],
    dueDate: "2025-11-28",
    dueTime: "12:00",
    points: 20,
    weight: "5% of final grade",
    submissions: [],
  },
  {
    id: "a5",
    courseId: "math220",
    title: "Problem Set 5",
    type: "Problem set",
    description: "Determinants and cofactor expansion.",
    requirements: ["Show every step"],
    dueDate: "2025-11-21",
    dueTime: "12:00",
    points: 20,
    weight: "5% of final grade",
    submissions: [sub("s3", "Thu 20 Nov · 11:20 PM", "haddad_ps5.pdf", "2.1 MB")],
  },
  {
    id: "a6",
    courseId: "math220",
    title: "Problem Set 4",
    type: "Problem set",
    description: "Vector spaces and linear independence.",
    requirements: ["Show every step"],
    dueDate: "2025-11-07",
    dueTime: "12:00",
    points: 20,
    weight: "5% of final grade",
    submissions: [sub("s4", "Thu 6 Nov · 9:05 PM", "haddad_ps4.pdf", "1.8 MB")],
    grade: {
      score: 17,
      feedback: "Good reasoning. Problem 3 needs a justification for independence.",
      gradedOn: "2025-11-13",
    },
  },
  {
    id: "a7",
    courseId: "cs365",
    title: "Sprint 2 Demo & Report",
    type: "Project",
    description:
      "Demonstrate the Sprint 2 increment live and submit a two-page report with velocity and retrospective.",
    requirements: [
      "Live demo of the working increment",
      "Two-page report covering velocity and burn-down",
      "Link to the tagged release in the repository",
    ],
    dueDate: "2025-11-28",
    dueTime: "14:00",
    points: 50,
    weight: "12% of final grade",
    brief: { name: "sprint2_rubric.pdf", size: "280 KB", kind: "pdf" },
    submissions: [],
  },
  {
    id: "a8",
    courseId: "cs365",
    title: "Peer Feedback Form",
    type: "Team task",
    description: "Rate your teammates on collaboration, reliability and contribution for Sprint 1.",
    requirements: ["Complete for every teammate", "Short written comment for each"],
    dueDate: "2025-11-23",
    dueTime: "23:59",
    points: 10,
    weight: "2% of final grade",
    lateUntil: "2025-11-26",
    submissions: [],
  },
  {
    id: "a9",
    courseId: "cs365",
    title: "Sprint 1 Report",
    type: "Report",
    description: "Two-page report on Sprint 1 delivery.",
    requirements: ["Velocity chart", "Retrospective actions"],
    dueDate: "2025-11-07",
    dueTime: "14:00",
    points: 50,
    weight: "12% of final grade",
    submissions: [sub("s5", "Thu 6 Nov · 6:30 PM", "haddad_sprint1_report.pdf", "1.0 MB")],
    grade: {
      score: 45,
      feedback: "Great retrospective. Add the burn-down chart next sprint.",
      gradedOn: "2025-11-12",
    },
  },
  {
    id: "a10",
    courseId: "cs352",
    title: "Page Replacement Simulator",
    type: "Lab 6",
    description:
      "Implement FIFO, LRU and Clock page replacement and compare fault rates on the provided traces.",
    requirements: [
      "C implementation",
      "Results table for all three traces",
      "One-paragraph analysis",
    ],
    dueDate: "2025-11-27",
    dueTime: "23:59",
    points: 20,
    weight: "4% of final grade",
    brief: { name: "lab6_specification.pdf", size: "190 KB", kind: "pdf" },
    submissions: [],
  },
  {
    id: "a11",
    courseId: "cs352",
    title: "Process Scheduling",
    type: "Lab 5",
    description: "Simulate round robin and shortest job first scheduling.",
    requirements: ["C implementation", "Gantt chart output"],
    dueDate: "2025-11-13",
    dueTime: "23:59",
    points: 20,
    weight: "4% of final grade",
    submissions: [sub("s6", "Wed 12 Nov · 10:48 PM", "haddad_lab5.pdf", "760 KB")],
    grade: {
      score: 18,
      feedback: "Correct implementation and clear output. Discuss starvation in the analysis.",
      gradedOn: "2025-11-18",
    },
  },
  {
    id: "a12",
    courseId: "stat210",
    title: "Homework 5",
    type: "Homework",
    description: "Confidence intervals and sample size problems. Data file provided.",
    requirements: ["Show formulas used", "Include R or Python output where asked"],
    dueDate: "2025-12-04",
    dueTime: "23:59",
    points: 20,
    weight: "4% of final grade",
    submissions: [],
  },
  {
    id: "a13",
    courseId: "stat210",
    title: "Homework 4",
    type: "Homework",
    description: "Sampling distributions and the central limit theorem.",
    requirements: ["Show formulas used"],
    dueDate: "2025-11-20",
    dueTime: "23:59",
    points: 20,
    weight: "4% of final grade",
    lateUntil: "2025-11-22",
    submissions: [
      sub(
        "s7",
        "Fri 21 Nov · 7:15 AM",
        "haddad_hw4.pdf",
        "1.2 MB",
        "Sorry for the delay. I had a lab session overrun.",
        true,
      ),
    ],
    grade: {
      score: 16,
      feedback: "Solid work. Ten percent late penalty applied.",
      gradedOn: "2025-11-23",
    },
  },
  {
    id: "a14",
    courseId: "ds301",
    title: "Data Cleaning Notebook",
    type: "Notebook",
    description: "Clean the provided transport dataset and document every decision in a notebook.",
    requirements: [
      "Jupyter notebook exported as PDF",
      "Document missing-value handling",
      "Include a before and after summary",
    ],
    dueDate: "2025-11-26",
    dueTime: "23:59",
    points: 30,
    weight: "6% of final grade",
    brief: { name: "transport_dataset_brief.pdf", size: "150 KB", kind: "pdf" },
    submissions: [],
  },
  {
    id: "a15",
    courseId: "ds301",
    title: "Mini-project Proposal",
    type: "Proposal",
    description: "One-page proposal for the end-of-term data project.",
    requirements: ["Question, data source and method"],
    dueDate: "2025-11-05",
    dueTime: "23:59",
    points: 30,
    weight: "6% of final grade",
    submissions: [sub("s8", "Tue 4 Nov · 5:40 PM", "haddad_proposal.pdf", "420 KB")],
    grade: {
      score: 28,
      feedback: "A strong question. Check licensing on the data source.",
      gradedOn: "2025-11-10",
    },
  },
];

/** Other graded assessments that are not assignments. */
export type Assessment = {
  id: string;
  courseId: string;
  title: string;
  score: number;
  max: number;
  date: string;
};
export const otherAssessments: Assessment[] = [
  { id: "x1", courseId: "cs341", title: "Midterm exam", score: 44, max: 50, date: "2025-10-19" },
  { id: "x2", courseId: "math220", title: "Quiz 3", score: 14, max: 20, date: "2025-11-12" },
  { id: "x3", courseId: "math220", title: "Midterm exam", score: 41, max: 50, date: "2025-10-22" },
  { id: "x4", courseId: "cs352", title: "Midterm exam", score: 46, max: 50, date: "2025-10-26" },
  { id: "x5", courseId: "stat210", title: "Midterm exam", score: 43, max: 50, date: "2025-10-23" },
  { id: "x6", courseId: "ds301", title: "Quiz 2", score: 9, max: 10, date: "2025-11-10" },
];

/* ---------- exams ---------- */

export type Exam = {
  id: string;
  courseId: string;
  title: string;
  date: string;
  time: string;
  duration: string;
  room: string;
  kind: "quiz" | "final";
  topics: string;
};
export const exams: Exam[] = [
  {
    id: "ex1",
    courseId: "math220",
    title: "Quiz 4",
    date: "2025-11-26",
    time: "10:00",
    duration: "30 min",
    room: "A-204",
    kind: "quiz",
    topics: "Sections 5.1 to 5.3: eigenvalues and diagonalization",
  },
  {
    id: "ex2",
    courseId: "cs341",
    title: "Final exam",
    date: "2025-12-08",
    time: "09:00",
    duration: "2 h",
    room: "Hall A-1",
    kind: "final",
    topics: "Whole course, weighted to normalization and transactions",
  },
  {
    id: "ex3",
    courseId: "cs365",
    title: "Final presentation",
    date: "2025-12-09",
    time: "11:00",
    duration: "20 min",
    room: "E-201",
    kind: "final",
    topics: "Team project demo and Q&A",
  },
  {
    id: "ex4",
    courseId: "math220",
    title: "Final exam",
    date: "2025-12-11",
    time: "10:00",
    duration: "2 h",
    room: "Hall A-2",
    kind: "final",
    topics: "Chapters 1 to 6",
  },
  {
    id: "ex5",
    courseId: "cs352",
    title: "Final exam",
    date: "2025-12-14",
    time: "09:00",
    duration: "2 h",
    room: "Hall A-1",
    kind: "final",
    topics: "Scheduling, synchronization, memory, file systems",
  },
  {
    id: "ex6",
    courseId: "ds301",
    title: "Final exam",
    date: "2025-12-16",
    time: "14:00",
    duration: "90 min",
    room: "C-301",
    kind: "final",
    topics: "Workflow, cleaning, modelling and evaluation",
  },
  {
    id: "ex7",
    courseId: "stat210",
    title: "Final exam",
    date: "2025-12-18",
    time: "09:00",
    duration: "2 h",
    room: "A-101",
    kind: "final",
    topics: "Probability through hypothesis testing",
  },
];

export const importantDates = [
  { id: "i1", date: "2025-11-27", title: "Last day to withdraw from a course" },
  { id: "i2", date: "2025-12-02", title: "Spring 2026 registration opens" },
  { id: "i3", date: "2025-12-05", title: "Last day of classes" },
  { id: "i4", date: "2025-12-19", title: "Fall 2025 exams end" },
];

/* ---------- announcements ---------- */

export type Announcement = {
  id: string;
  courseId?: string;
  title: string;
  body: string;
  date: string;
  author: string;
  important?: boolean;
};
export const announcements: Announcement[] = [
  {
    id: "n1",
    courseId: "cs341",
    title: "Assignment 3 closes tomorrow",
    body: "Submissions close Tuesday at 11:59 PM. Late work is not accepted for this assignment, so please upload early.",
    date: "2025-11-24",
    author: "Dr. Rania Khalil",
    important: true,
  },
  {
    id: "n2",
    title: "Spring 2026 registration opens 2 December",
    body: "Meet your advisor before registration opens so your course plan is approved. Priority goes to students with 80 or more credits.",
    date: "2025-11-24",
    author: "Registrar’s Office",
    important: true,
  },
  {
    id: "n3",
    courseId: "math220",
    title: "Quiz 4 covers sections 5.1 to 5.3",
    body: "Wednesday’s quiz is 30 minutes. A calculator is allowed. Use the practice sheet on the materials page.",
    date: "2025-11-22",
    author: "Dr. Samir Haddadin",
    important: true,
  },
  {
    id: "n4",
    courseId: "cs365",
    title: "Sprint 2 demo order posted",
    body: "Demo slots are on Friday between 2:00 and 4:00 PM. Your team’s slot is listed in the project handbook.",
    date: "2025-11-21",
    author: "Dr. Majd Rimawi",
  },
  {
    id: "n5",
    courseId: "cs352",
    title: "Lab 6 starter code updated",
    body: "A bug in the trace reader was fixed. Please download the new ZIP before you start.",
    date: "2025-11-20",
    author: "Dr. Fadi Abbadi",
  },
  {
    id: "n6",
    courseId: "ds301",
    title: "Guest talk recording available",
    body: "The session with Northwind Analytics is now in the materials. A short reflection is optional extra credit.",
    date: "2025-11-19",
    author: "Dr. Omar Nasser",
  },
  {
    id: "n7",
    courseId: "stat210",
    title: "Office hours moved this week",
    body: "Thursday office hours start at 1:00 PM instead of 12:00 PM because of a faculty meeting.",
    date: "2025-11-24",
    author: "Dr. Nadine Qaddoumi",
  },
  {
    id: "n8",
    courseId: "cs341",
    title: "Lecture recording uploaded",
    body: "The recording of the 18 November lecture on transactions is in the materials.",
    date: "2025-11-18",
    author: "Dr. Rania Khalil",
  },
];

/* ---------- grades ---------- */

export type PastCourse = {
  code: string;
  name: string;
  credits: number;
  letter: string;
  points: number;
};
export type PastSemester = {
  id: string;
  name: string;
  gpa: number;
  credits: number;
  courses: PastCourse[];
};

const pc = (code: string, name: string, letter: string, points: number): PastCourse => ({
  code,
  name,
  credits: 3,
  letter,
  points,
});

export const pastSemesters: PastSemester[] = [
  {
    id: "s2025",
    name: "Spring 2025",
    gpa: 3.78,
    credits: 18,
    courses: [
      pc("CS 241", "Computer Organization", "A-", 3.7),
      pc("CS 230", "Object-Oriented Programming", "A", 4),
      pc("MATH 210", "Calculus II", "B+", 3.3),
      pc("ENG 201", "Technical Writing", "A", 4),
      pc("PHYS 201", "Physics for Engineers", "A-", 3.7),
      pc("GE 110", "Ethics in Technology", "A", 4),
    ],
  },
  {
    id: "f2024",
    name: "Fall 2024",
    gpa: 3.72,
    credits: 18,
    courses: [
      pc("CS 220", "Data Structures", "A", 4),
      pc("CS 215", "Discrete Mathematics", "A-", 3.7),
      pc("MATH 201", "Calculus I", "B+", 3.3),
      pc("CS 231", "Web Development", "A", 4),
      pc("ARAB 101", "Arabic Communication", "A", 4),
      pc("ECON 101", "Introduction to Economics", "B+", 3.3),
    ],
  },
];

export const academic = {
  gpa: 3.72,
  creditsDone: 82,
  creditsTotal: 120,
  earlierGpa: 3.7,
  earlierCredits: 46,
  termGpaProjected: 3.8,
  gpaChange: 0.08,
};

/* ---------- attendance ---------- */

export type AttendanceStatus = "present" | "late" | "absent";
export type Session = { date: string; status: AttendanceStatus };

/** Indexes (oldest first) of sessions where the student was late or absent. */
const marks: Record<string, { late: number[]; absent: number[] }> = {
  cs341: { late: [8], absent: [14] },
  math220: { late: [9], absent: [5, 11, 17] },
  cs365: { late: [], absent: [6, 19] },
  cs352: { late: [10], absent: [] },
  stat210: { late: [], absent: [3, 8] },
  ds301: { late: [4, 15], absent: [12] },
};

function buildSessions(c: Course): Session[] {
  const out: Session[] = [];
  for (let d = semester.start; d < TODAY; d = addDays(d, 1))
    if (c.days.includes(weekday(d))) out.push({ date: d, status: "present" });
  const m = marks[c.id] ?? { late: [], absent: [] };
  m.late.forEach((i) => out[i] && (out[i].status = "late"));
  m.absent.forEach((i) => out[i] && (out[i].status = "absent"));
  return out;
}

export const sessionsByCourse: Record<string, Session[]> = Object.fromEntries(
  courses.map((c) => [c.id, buildSessions(c)]),
);

export function attendanceStats(courseId: string) {
  const s = sessionsByCourse[courseId] ?? [];
  const present = s.filter((x) => x.status === "present").length;
  const late = s.filter((x) => x.status === "late").length;
  const absent = s.filter((x) => x.status === "absent").length;
  const total = s.length;
  return {
    total,
    present,
    late,
    absent,
    pct: total ? Math.round(((present + late) / total) * 100) : 100,
  };
}

/** Minimum attendance before a student risks being barred from the final exam. */
export const attendanceMinimum = 80;
export const attendanceBand = (pct: number): "good" | "watch" | "risk" =>
  pct >= 90 ? "good" : pct >= attendanceMinimum + 3 ? "watch" : "risk";

/* ---------- derived helpers ---------- */

export const gradePct = (a: Assignment) =>
  a.grade ? Math.round((a.grade.score / a.points) * 100) : undefined;
export const nextClass = (c: Course, from = TODAY) => {
  for (let i = 0; i < 8; i++) {
    const d = addDays(from, i);
    if (c.days.includes(weekday(d)) && !(i === 0 && minutes(c.start) < 9 * 60 + 41)) return d;
  }
  return from;
};

export { daysFromToday };
