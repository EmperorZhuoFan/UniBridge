import { TODAY, addDays, daysFromToday, diffDays, toMs } from "@/features/command/student/date";

export { TODAY };

/* ---------- types ---------- */

export type Priority = "high" | "medium" | "low";
export type TaskStatus = "pending" | "in_progress" | "done";
export type ProjectStatus = "active" | "on_hold" | "completed";
export type EventKind = "class" | "study" | "meeting" | "personal";

export type Task = {
  id: string;
  title: string;
  description: string;
  /** ISO date or "" */
  due: string;
  priority: Priority;
  status: TaskStatus;
  projectId?: string;
  completedOn?: string;
  createdOn: string;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  start: string;
  target: string;
  status: ProjectStatus;
};

export type Doc = { id: string; name: string; kind: "pdf" | "image" | "doc"; size: string };

export type Note = {
  id: string;
  title: string;
  body: string;
  category: NoteCategory;
  tags: string[];
  docIds: string[];
  updated: string;
};
export type NoteCategory = "Course" | "Project" | "Career" | "Personal";
export const noteCategories: NoteCategory[] = ["Course", "Project", "Career", "Personal"];

export type CalEvent = {
  id: string;
  title: string;
  date: string;
  start: string;
  end: string;
  kind: EventKind;
  location: string;
  notes: string;
};

export type Milestone = { id: string; title: string; done: boolean };
export type Goal = {
  id: string;
  title: string;
  description: string;
  target: string;
  milestones: Milestone[];
  projectIds: string[];
  taskIds: string[];
};

export type Workspace = {
  tasks: Task[];
  projects: Project[];
  notes: Note[];
  docs: Doc[];
  events: CalEvent[];
  goals: Goal[];
};

/* ---------- meta ---------- */

export const priorityMeta: Record<
  Priority,
  { label: string; text: string; dot: string; rank: number }
> = {
  high: { label: "High", text: "text-red-700", dot: "bg-red-500", rank: 0 },
  medium: { label: "Medium", text: "text-amber-700", dot: "bg-amber-400", rank: 1 },
  low: { label: "Low", text: "text-slate-500", dot: "bg-slate-300", rank: 2 },
};

export const taskStatusMeta: Record<TaskStatus, { label: string; pill: string; dot: string }> = {
  pending: {
    label: "Pending",
    pill: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-400",
  },
  in_progress: {
    label: "In progress",
    pill: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
  },
  done: {
    label: "Completed",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
  },
};
export const taskStatusOrder: TaskStatus[] = ["pending", "in_progress", "done"];

export const projectStatusMeta: Record<ProjectStatus, { label: string; pill: string }> = {
  active: { label: "Active", pill: "bg-sky-50 text-sky-800 ring-sky-200" },
  on_hold: { label: "On hold", pill: "bg-slate-100 text-slate-600 ring-slate-200" },
  completed: { label: "Completed", pill: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
};

export const eventMeta: Record<EventKind, { label: string; dot: string; tint: string }> = {
  class: { label: "Class", dot: "bg-brand-500", tint: "bg-brand-50 text-brand-700" },
  study: { label: "Study", dot: "bg-violet-500", tint: "bg-violet-50 text-violet-700" },
  meeting: { label: "Meeting", dot: "bg-teal-500", tint: "bg-teal-50 text-teal-700" },
  personal: { label: "Personal", dot: "bg-amber-500", tint: "bg-amber-50 text-amber-800" },
};

/* ---------- derived ---------- */

export const isOverdue = (t: Task) => t.status !== "done" && Boolean(t.due) && t.due < TODAY;
export const tasksOf = (ws: Workspace, projectId: string) =>
  ws.tasks.filter((t) => t.projectId === projectId);

export function projectProgress(ws: Workspace, p: Project) {
  const ts = tasksOf(ws, p.id);
  const done = ts.filter((t) => t.status === "done").length;
  return {
    done,
    total: ts.length,
    pct: ts.length ? Math.round((done / ts.length) * 100) : p.status === "completed" ? 100 : 0,
  };
}

export function goalProgress(g: Goal) {
  const done = g.milestones.filter((m) => m.done).length;
  return {
    done,
    total: g.milestones.length,
    pct: g.milestones.length ? Math.round((done / g.milestones.length) * 100) : 0,
  };
}
export const goalDone = (g: Goal) => g.milestones.length > 0 && g.milestones.every((m) => m.done);

export type Health = "on_track" | "at_risk" | "off_track" | "paused" | "done";
export const healthMeta: Record<
  Health,
  { label: string; pill: string; bar: string; dot: string; text: string }
> = {
  on_track: {
    label: "On track",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
  },
  at_risk: {
    label: "At risk",
    pill: "bg-amber-50 text-amber-800 ring-amber-200",
    bar: "bg-amber-400",
    dot: "bg-amber-400",
    text: "text-amber-700",
  },
  off_track: {
    label: "Off track",
    pill: "bg-red-50 text-red-700 ring-red-200",
    bar: "bg-red-500",
    dot: "bg-red-500",
    text: "text-red-700",
  },
  paused: {
    label: "On hold",
    pill: "bg-slate-100 text-slate-600 ring-slate-200",
    bar: "bg-slate-300",
    dot: "bg-slate-300",
    text: "text-slate-500",
  },
  done: {
    label: "Completed",
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    bar: "bg-emerald-500",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
  },
};

/** Health from overdue work, schedule pressure and progress versus time elapsed. */
export function projectHealth(ws: Workspace, p: Project): { health: Health; reasons: string[] } {
  if (p.status === "completed") return { health: "done", reasons: ["All work finished"] };
  if (p.status === "on_hold") return { health: "paused", reasons: ["Paused by you"] };
  const ts = tasksOf(ws, p.id);
  const overdue = ts.filter(isOverdue).length;
  const { pct } = projectProgress(ws, p);
  const span = Math.max(1, diffDays(p.target, p.start));
  const elapsed = Math.min(100, Math.max(0, Math.round((diffDays(TODAY, p.start) / span) * 100)));
  const left = daysFromToday(p.target);
  const reasons: string[] = [];
  if (overdue) reasons.push(`${overdue} overdue ${overdue === 1 ? "task" : "tasks"}`);
  if (left < 0) reasons.push(`Target date passed ${-left} ${-left === 1 ? "day" : "days"} ago`);
  else if (left <= 7) reasons.push(`Target in ${left} ${left === 1 ? "day" : "days"}`);
  if (elapsed - pct > 20) reasons.push(`${pct}% done, ${elapsed}% of time used`);
  let health: Health = "on_track";
  if (left < 0 || overdue >= 2 || (left <= 7 && pct < 60)) health = "off_track";
  else if (overdue === 1 || elapsed - pct > 20) health = "at_risk";
  if (!reasons.length) reasons.push("Progress matches the schedule");
  return { health, reasons };
}

/* ---------- ids ---------- */

let counter = 100;
export const newId = (prefix: string) => `${prefix}${++counter}`;

/* ---------- seed data ---------- */

const mk = (
  id: string,
  title: string,
  due: string,
  priority: Priority,
  status: TaskStatus,
  projectId?: string,
  description = "",
  completedOn?: string,
): Task => ({
  id,
  title,
  description,
  due,
  priority,
  status,
  projectId,
  completedOn,
  createdOn: addDays(TODAY, -10),
});

const seedTasks: Task[] = [
  mk(
    "t1",
    "Finish Assignment 3: Schema Normalization",
    "2025-11-25",
    "high",
    "in_progress",
    undefined,
    "CS 341. Normalize the library schema to 3NF and BCNF, then write the justification section.",
  ),
  mk(
    "t2",
    "Prepare for MATH 220 Quiz 4 (eigenvalues)",
    "2025-11-26",
    "high",
    "pending",
    "p3",
    "Work through eigenvalue and diagonalization examples from chapters 5.1–5.3.",
  ),
  mk(
    "t3",
    "Build Sprint 2 demo slides",
    "2025-11-27",
    "high",
    "in_progress",
    "p1",
    "Five slides: problem, live demo flow, architecture, test results, next steps.",
  ),
  mk(
    "t4",
    "Write Sprint 2 report",
    "2025-11-27",
    "medium",
    "pending",
    "p1",
    "Two pages covering velocity, burn-down and retrospective actions.",
  ),
  mk(
    "t5",
    "Fix checkout bug in marketplace app",
    "2025-11-24",
    "high",
    "in_progress",
    "p1",
    "Orders with two items sometimes calculate the wrong total.",
  ),
  mk(
    "t6",
    "Deploy staging build",
    "2025-11-26",
    "medium",
    "pending",
    "p1",
    "Deploy after the checkout fix and run the smoke tests.",
  ),
  mk(
    "t7",
    "Review team peer feedback",
    "2025-11-23",
    "medium",
    "pending",
    "p1",
    "Read feedback from the Sprint 1 retro and pick two improvements.",
  ),
  mk(
    "t8",
    "Practice REST API coding exercise",
    "2025-11-29",
    "high",
    "pending",
    "p2",
    "Timed 60-minute practice for the Orbit coding exercise.",
  ),
  mk(
    "t9",
    "Update CV with the marketplace project",
    "2025-11-22",
    "medium",
    "pending",
    "p2",
    "Add the sprint project and the Docker workshop.",
  ),
  mk(
    "t10",
    "Prepare three interview stories",
    "2025-12-03",
    "medium",
    "pending",
    "p2",
    "STAR format: teamwork, a bug I fixed, a deadline I managed.",
  ),
  mk("t11", "Write OS lab 5 revision notes", "2025-12-03", "low", "pending", "p3"),
  mk("t12", "Make flashcards for CS 341 normal forms", "2025-11-30", "medium", "pending", "p3"),
  mk(
    "t13",
    "Book advisor meeting for course registration",
    "2025-12-01",
    "medium",
    "pending",
    undefined,
    "Ask Dr. Nasser about the CS elective options for next year.",
  ),
  mk(
    "t14",
    "Install Docker before the workshop",
    "2025-11-28",
    "low",
    "pending",
    undefined,
    "Docker Desktop and test with hello-world.",
  ),
  mk("t15", "Choose a portfolio template", "2025-12-10", "low", "pending", "p4"),
  mk(
    "t16",
    "Register for Spring 2026 courses",
    "2025-12-02",
    "high",
    "pending",
    undefined,
    "Registration opens 8:00 AM on 2 December.",
  ),
  mk("t17", "Linear algebra problem set 6", "2025-12-05", "medium", "pending", "p3"),
  mk("t18", "CS 352 past-paper practice", "2025-12-08", "medium", "pending", "p3"),
  mk("t19", "Write portfolio case studies", "2025-12-20", "low", "pending", "p4"),
  mk(
    "d1",
    "Set up the marketplace project repo",
    "2025-11-12",
    "medium",
    "done",
    "p1",
    "",
    "2025-11-12",
  ),
  mk(
    "d2",
    "Design the marketplace database schema",
    "2025-11-18",
    "high",
    "done",
    "p1",
    "",
    "2025-11-18",
  ),
  mk("d3", "Draft Sprint 2 user stories", "2025-11-24", "medium", "done", "p1", "", "2025-11-24"),
  mk("d4", "Send CV to Career Services", "2025-11-21", "medium", "done", "p2", "", "2025-11-21"),
  mk("d5", "Pay lab fee", "2025-11-19", "low", "done", "p5", "", "2025-11-19"),
  mk("d6", "Return library books", "2025-11-22", "low", "done", undefined, "", "2025-11-22"),
  mk(
    "d7",
    "Request official transcript",
    "2025-11-23",
    "medium",
    "done",
    undefined,
    "",
    "2025-11-23",
  ),
  mk("d8", "Register for lab sections", "2025-09-04", "medium", "done", "p5", "", "2025-09-04"),
  mk("d9", "Set up semester planner", "2025-09-02", "low", "done", "p5", "", "2025-09-02"),
  mk("d10", "Buy a domain name", "2025-10-02", "low", "done", "p4", "", "2025-10-02"),
];

const seedProjects: Project[] = [
  {
    id: "p1",
    name: "CS 365 Sprint Project: Campus Marketplace",
    description:
      "A mobile marketplace where students buy and sell second-hand textbooks. Team of four, graded sprint demos.",
    start: "2025-10-20",
    target: "2025-11-28",
    status: "active",
  },
  {
    id: "p2",
    name: "Orbit Internship Application",
    description:
      "Everything needed to apply for the Backend Engineering Intern role: CV, coding exercise and interviews.",
    start: "2025-11-17",
    target: "2025-12-05",
    status: "active",
  },
  {
    id: "p3",
    name: "Finals Revision Plan",
    description:
      "Structured revision for MATH 220, CS 341 and CS 352 before finals start on 8 December.",
    start: "2025-11-17",
    target: "2025-12-19",
    status: "active",
  },
  {
    id: "p4",
    name: "Personal Portfolio Website",
    description: "A portfolio with three case studies to share with recruiters.",
    start: "2025-09-15",
    target: "2025-12-31",
    status: "on_hold",
  },
  {
    id: "p5",
    name: "Fall Semester Setup",
    description: "Fees, lab sections and a planner for the new semester.",
    start: "2025-08-25",
    target: "2025-09-15",
    status: "completed",
  },
];

const seedDocs: Doc[] = [
  { id: "f1", name: "normal_forms_slides.pdf", kind: "pdf", size: "1.2 MB" },
  { id: "f2", name: "Layla_Haddad_CV.pdf", kind: "pdf", size: "186 KB" },
  { id: "f3", name: "transcript_fall2025.pdf", kind: "pdf", size: "240 KB" },
  { id: "f4", name: "sprint2_retro_board.png", kind: "image", size: "860 KB" },
  { id: "f5", name: "eigenvalue_examples.pdf", kind: "pdf", size: "640 KB" },
  { id: "f6", name: "ml_reading_list.docx", kind: "doc", size: "48 KB" },
];

const seedNotes: Note[] = [
  {
    id: "n1",
    title: "CS 341: normal forms cheat sheet",
    body: "1NF: atomic values, no repeating groups.\n2NF: no partial dependency on part of a composite key.\n3NF: no transitive dependency.\nBCNF: every determinant is a candidate key.\n\nExam tip: always list the functional dependencies first, then find the candidate keys.",
    category: "Course",
    tags: ["cs341", "exam"],
    docIds: ["f1"],
    updated: "2025-11-22",
  },
  {
    id: "n2",
    title: "Sprint 2 retrospective",
    body: "Went well: daily stand-ups, pairing on the checkout flow.\nTo improve: write acceptance criteria before starting a story, and merge smaller pull requests.\n\nAction: Dana owns the test plan, I own the demo script.",
    category: "Project",
    tags: ["cs365", "team"],
    docIds: ["f4"],
    updated: "2025-11-21",
  },
  {
    id: "n3",
    title: "Internship interview prep",
    body: "Practice explaining REST vs GraphQL, indexes, and how I debugged the double-charge bug.\nQuestions to ask: team structure, mentoring, release cadence.",
    category: "Career",
    tags: ["orbit", "interview"],
    docIds: ["f2", "f3"],
    updated: "2025-11-23",
  },
  {
    id: "n4",
    title: "MATH 220: eigenvalue worked examples",
    body: "Steps: solve det(A − λI) = 0, find eigenvectors for each λ, check multiplicity.\nDiagonalizable if there are n independent eigenvectors.",
    category: "Course",
    tags: ["math220", "exam"],
    docIds: ["f5"],
    updated: "2025-11-20",
  },
  {
    id: "n5",
    title: "Machine learning reading list",
    body: "Start with the Stanford CS229 notes, then try the Kaggle Titanic walkthrough. Ask Dr. Nasser about the AI Lab reading group.",
    category: "Personal",
    tags: ["ml"],
    docIds: ["f6"],
    updated: "2025-11-15",
  },
  {
    id: "n6",
    title: "Weekend plan ideas",
    body: "Saturday: Docker workshop in the morning, then catch up on revision. Sunday: basketball at 6 PM, rest of the day for the sprint report.",
    category: "Personal",
    tags: ["planning"],
    docIds: [],
    updated: "2025-11-24",
  },
];

const ev = (
  id: string,
  title: string,
  date: string,
  start: string,
  end: string,
  kind: EventKind,
  location = "",
  notes = "",
): CalEvent => ({ id, title, date, start, end, kind, location, notes });

const seedEvents: CalEvent[] = [
  ev(
    "e1",
    "MATH 220 · Linear Algebra lecture",
    "2025-11-24",
    "10:00",
    "11:15",
    "class",
    "Building A · A-204",
  ),
  ev(
    "e2",
    "Sprint 2 stand-up",
    "2025-11-24",
    "15:00",
    "15:30",
    "meeting",
    "Online · Teams",
    "Share checkout bug status.",
  ),
  ev(
    "e3",
    "CS 341 · Database Systems lecture",
    "2025-11-25",
    "09:00",
    "10:15",
    "class",
    "Building C · C-105",
  ),
  ev(
    "e4",
    "Study group: Linear Algebra",
    "2025-11-26",
    "16:00",
    "18:00",
    "study",
    "Library · Room 4",
    "Bring the quiz practice sheet.",
  ),
  ev(
    "e5",
    "Docker & CI/CD workshop",
    "2025-11-29",
    "10:00",
    "14:00",
    "personal",
    "Building C · Lab C-301",
    "Bring a charged laptop with Docker installed.",
  ),
  ev("e6", "Basketball practice", "2025-11-30", "18:00", "19:00", "personal", "Main Sports Hall"),
  ev(
    "e7",
    "Spring registration opens",
    "2025-12-02",
    "08:00",
    "08:30",
    "personal",
    "UniBridge portal",
    "Register as soon as it opens.",
  ),
  ev(
    "e8",
    "Coffee with study buddies",
    "2025-12-04",
    "17:00",
    "18:00",
    "personal",
    "Student Center café",
  ),
];

const m = (id: string, title: string, done: boolean): Milestone => ({ id, title, done });

const seedGoals: Goal[] = [
  {
    id: "g1",
    title: "Land a summer software internship",
    description: "Apply to at least three companies and prepare properly for interviews.",
    target: "2026-02-28",
    milestones: [
      m("m1", "Update CV and LinkedIn", true),
      m("m2", "Submit three applications", false),
      m("m3", "Complete a coding exercise", false),
      m("m4", "Attend the Spring Career Fair", false),
      m("m5", "Receive an offer", false),
    ],
    projectIds: ["p2"],
    taskIds: ["t8", "t9"],
  },
  {
    id: "g2",
    title: "Finish Fall with a 3.7+ GPA",
    description: "Keep every course above an A− by staying ahead of deadlines.",
    target: "2025-12-19",
    milestones: [
      m("m6", "Submit Assignment 3", false),
      m("m7", "Ace MATH 220 Quiz 4", false),
      m("m8", "Deliver the Sprint 2 demo", false),
      m("m9", "Finish finals revision plan", false),
      m("m10", "Sit all three finals", false),
    ],
    projectIds: ["p3", "p1"],
    taskIds: ["t1"],
  },
  {
    id: "g3",
    title: "Launch my portfolio website",
    description: "Publish a clean portfolio with three case studies.",
    target: "2026-01-31",
    milestones: [
      m("m11", "Buy a domain name", true),
      m("m12", "Choose a template", false),
      m("m13", "Write three case studies", false),
      m("m14", "Publish and share", false),
    ],
    projectIds: ["p4"],
    taskIds: [],
  },
  {
    id: "g4",
    title: "Set up a semester planner",
    description: "Have fees paid and a planning routine before week 1.",
    target: "2025-09-15",
    milestones: [
      m("m15", "Pay fees", true),
      m("m16", "Register lab sections", true),
      m("m17", "Create planner", true),
    ],
    projectIds: ["p5"],
    taskIds: [],
  },
];

export const seedWorkspace: Workspace = {
  tasks: seedTasks,
  projects: seedProjects,
  notes: seedNotes,
  docs: seedDocs,
  events: seedEvents,
  goals: seedGoals,
};

export const emptyWorkspace: Workspace = {
  tasks: [],
  projects: [],
  notes: [],
  docs: [],
  events: [],
  goals: [],
};

/** University deadlines are read-only and come from the student's courses. */
export const courseDeadlines = [
  { id: "c1", title: "CS 341 · Assignment 3 due", date: "2025-11-25", time: "23:59" },
  { id: "c2", title: "MATH 220 · Quiz 4", date: "2025-11-26", time: "10:00" },
  { id: "c3", title: "CS 365 · Sprint 2 demo & report", date: "2025-11-28", time: "14:00" },
  { id: "c4", title: "Finals begin", date: "2025-12-08", time: "09:00" },
];

export { toMs };
