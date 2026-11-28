import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Toast } from "@/components/Feedback";
import { TODAY, short, withWeekday } from "@/features/command/student/date";
import {
  courseById,
  courses,
  initialAssignments,
  rosters,
  sessionHistory,
  type Assignment,
  type AttendanceStatus,
} from "@/features/professor/data";

/* ---------- navigation ---------- */

export type NxNav =
  | { v: "dash" }
  | { v: "courses" }
  | { v: "course"; courseId: string }
  | { v: "student"; courseId: string; studentId: string }
  | { v: "materials"; courseId: string }
  | { v: "assigns"; courseId?: string }
  | { v: "assign"; id: string; tab?: "grade" | "graded" | "missing" }
  | { v: "assignForm"; courseId?: string; id?: string }
  | { v: "grade"; id: string; studentId: string }
  | { v: "attend"; courseId?: string; tab?: "record" | "history" | "summary" }
  | { v: "grades"; courseId?: string }
  | { v: "news"; courseId?: string };

export const nxMain = ["dash", "courses", "assigns", "grades", "attend", "news"] as const;

function parentOf(n: NxNav): NxNav | undefined {
  switch (n.v) {
    case "course":
      return { v: "courses" };
    case "student":
    case "materials":
      return { v: "course", courseId: n.courseId };
    case "assigns":
    case "news":
      return n.courseId ? { v: "course", courseId: n.courseId } : undefined;
    case "assign":
      return { v: "assigns" };
    case "assignForm":
      return n.id ? { v: "assign", id: n.id } : { v: "assigns" };
    case "grade":
      return { v: "assign", id: n.id };
    default:
      return undefined;
  }
}

function buildStack(n: NxNav): NxNav[] {
  const out: NxNav[] = [n];
  for (let p = parentOf(n); p; p = parentOf(p)) out.unshift(p);
  return out;
}

/* ---------- data ---------- */

export const creditHours: Record<string, number> = { cs341: 3, cs205: 4, cs441: 3, cs499: 3 };

export const courseAbout: Record<string, string> = {
  cs341:
    "Relational model, SQL, schema design and normalization, transaction processing and concurrency control. Students finish with a normalized, indexed database for a real dataset.",
  cs205:
    "Core data structures and the algorithms that use them: lists, trees, hash tables and graphs, with complexity analysis and weekly programming labs.",
  cs441:
    "Query processing and optimization, distributed storage, and data quality. Reading-heavy seminar with a semester research project.",
  cs499:
    "Supervised capstone for final-year students. Groups propose, build and defend an industry-style software project over the semester.",
};

export type MaterialKind = "slides" | "pdf" | "doc" | "video";
export type NxMaterial = {
  id: string;
  courseId: string;
  topic: string;
  title: string;
  description: string;
  kind: MaterialKind;
  file: string;
  size: string;
  uploaded: string;
};

const mat = (
  courseId: string,
  topic: string,
  title: string,
  description: string,
  kind: MaterialKind,
  file: string,
  size: string,
  uploaded: string,
): Omit<NxMaterial, "id"> => ({
  courseId,
  topic,
  title,
  description,
  kind,
  file,
  size,
  uploaded,
});

const materialSeeds = [
  mat("cs341", "Normalization", "Week 12 · Functional Dependencies & Normal Forms", "Closure, canonical cover and the path from 1NF to BCNF.", "slides", "L12_Normal_Forms.pptx", "4.2 MB", "2025-11-23"),
  mat("cs341", "Normalization", "Normalization worked examples", "Six solved decompositions with lossless-join checks.", "pdf", "Normalization_Worked_Examples.pdf", "1.1 MB", "2025-11-23"),
  mat("cs341", "Normalization", "Lecture 12 recording", "Screen recording of the Sunday lecture.", "video", "CS341_L12.mp4", "182 MB", "2025-11-23"),
  mat("cs341", "Transactions & Concurrency", "Week 11 · ACID and Isolation Levels", "Anomalies, isolation levels and the SQL standard.", "slides", "L11_Transactions.pptx", "3.6 MB", "2025-11-16"),
  mat("cs341", "Transactions & Concurrency", "Locking protocols cheat sheet", "Two-phase locking, deadlock detection and timestamps on one page.", "pdf", "Locking_Cheat_Sheet.pdf", "640 KB", "2025-11-17"),
  mat("cs341", "SQL & Query Design", "Week 9 · Joins and window functions", "Advanced joins, CTEs and window functions with the university schema.", "slides", "L9_Advanced_SQL.pptx", "5.1 MB", "2025-11-02"),
  mat("cs341", "Course admin", "Syllabus and grading policy", "Schedule, weighting and academic integrity policy.", "doc", "Syllabus_CS341_Fall25.docx", "220 KB", "2025-09-14"),
  mat("cs205", "Trees & Graphs", "Week 12 · Graph traversals", "BFS, DFS and shortest paths with worked traces.", "slides", "DS_L12_Graphs.pptx", "3.1 MB", "2025-11-19"),
  mat("cs205", "Trees & Graphs", "Lab 7 handout", "Implement a graph ADT and run Dijkstra on a campus map.", "doc", "Lab7_Handout.docx", "410 KB", "2025-11-17"),
  mat("cs205", "Hashing", "Hash tables and collision handling", "Chaining versus open addressing with load-factor analysis.", "pdf", "Hashing_Notes.pdf", "1.8 MB", "2025-11-05"),
  mat("cs441", "Query Optimization", "Cost-based optimizers", "Cardinality estimation and plan enumeration.", "slides", "ADB_L10_Optimizers.pptx", "4.4 MB", "2025-11-17"),
  mat("cs441", "Query Optimization", "Reading: Access Path Selection", "Selinger et al. 1979, with discussion questions.", "pdf", "Selinger_1979.pdf", "2.3 MB", "2025-11-10"),
];

export type NxAnnouncement = {
  id: string;
  courseId: string;
  title: string;
  body: string;
  at: string;
  edited?: boolean;
};

const announcementSeeds: Omit<NxAnnouncement, "id">[] = [
  { courseId: "cs341", title: "Assignment 3 is due tomorrow", body: "Submit one PDF with your functional dependencies, decomposition steps and a short justification for each lossless-join check. Late work is accepted for 48 hours with a 10% penalty.", at: "2025-11-24" },
  { courseId: "cs341", title: "Tuesday lecture moves to C-105", body: "The air conditioning in C-118 is being repaired. We will meet in C-105 at the usual time.", at: "2025-11-20" },
  { courseId: "cs341", title: "Midterm grades published", body: "Grades are visible in the Academic System. Come to office hours if you would like to review your paper.", at: "2025-11-10" },
  { courseId: "cs205", title: "Lab 7 submissions are open", body: "Upload your graph implementation and a one-page report before Thursday night.", at: "2025-11-21" },
  { courseId: "cs441", title: "Proposal feedback is ready", body: "I left comments on every research proposal. Please address them before the next seminar.", at: "2025-11-22" },
];

/* ---------- attendance ---------- */

export type NxSession = {
  id: string;
  courseId: string;
  label: string;
  iso: string;
  records: Record<string, AttendanceStatus>;
};

const MONTH_NUM: Record<string, string> = { Oct: "10", Nov: "11" };
const isoFromLabel = (label: string) => {
  const [, d, m] = label.match(/(\d+) (\w{3})/)!;
  return `2025-${MONTH_NUM[m]}-${d.padStart(2, "0")}`;
};

function seedSessions(courseId: string): NxSession[] {
  const roster = rosters[courseId];
  return sessionHistory(courseId).map((s, si) => {
    const order = roster
      .map((st, i) => ({ id: st.id, k: ((i + 3) * (si + 5) * 2654435761) % 997 }))
      .sort((a, b) => a.k - b.k);
    const records: Record<string, AttendanceStatus> = {};
    order.forEach((o, i) => {
      records[o.id] = i < s.absent ? "absent" : i < s.absent + s.late ? "late" : "present";
    });
    return { id: s.id, courseId, label: s.date, iso: isoFromLabel(s.date), records };
  });
}

export function attendanceStats(sessions: NxSession[], studentId: string) {
  let present = 0;
  let late = 0;
  let absent = 0;
  for (const s of sessions) {
    const r = s.records[studentId];
    if (r === "present") present++;
    else if (r === "late") late++;
    else if (r === "absent") absent++;
  }
  const held = present + late + absent;
  return { present, late, absent, held, pct: held ? Math.round(((present + late) / held) * 100) : 100 };
}

/* ---------- assignments ---------- */

export type NxAssignment = Assignment & { attachments: { name: string; size: string }[] };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function dueIso(due: string) {
  const [, d, m] = due.match(/(\d+) (\w{3})/)!;
  return `2025-${String(MONTHS.indexOf(m) + 1).padStart(2, "0")}-${d.padStart(2, "0")}`;
}
export const isExpired = (a: Assignment) => a.status === "closed";

export type SubState = "toGrade" | "graded" | "missing";
export function subState(a: Assignment, studentId: string): SubState {
  const s = a.submissions.find((x) => x.studentId === studentId);
  if (!s) return "missing";
  return s.grade === undefined ? "toGrade" : "graded";
}

/** A student's graded average for one course, as a percentage. */
export function courseAverage(assignments: Assignment[], courseId: string, studentId: string) {
  let got = 0;
  let max = 0;
  for (const a of assignments) {
    if (a.courseId !== courseId) continue;
    const s = a.submissions.find((x) => x.studentId === studentId);
    if (s?.grade !== undefined) {
      got += s.grade;
      max += a.points;
    }
  }
  return max ? Math.round((got / max) * 100) : undefined;
}

/* ---------- context ---------- */

type Ctx = {
  preset: string;
  stack: NxNav[];
  nav: NxNav;
  root: boolean;
  go: (n: NxNav) => void;
  replace: (n: NxNav) => void;
  jump: (v: NxNav["v"]) => void;
  back: () => void;
  toast: (m: string) => void;
  chrome: { unread: number; onModules: () => void; onNotifications: () => void };

  materials: NxMaterial[];
  saveMaterial: (m: Omit<NxMaterial, "id"> & { id?: string }) => void;
  removeMaterial: (id: string) => void;

  assignments: NxAssignment[];
  saveAssignment: (a: Omit<NxAssignment, "id" | "submissions"> & { id?: string }) => string;
  removeAssignment: (id: string) => void;
  gradeSubmission: (id: string, studentId: string, grade: number, feedback: string) => void;

  announcements: NxAnnouncement[];
  saveAnnouncement: (a: Omit<NxAnnouncement, "id" | "at"> & { id?: string }) => void;
  removeAnnouncement: (id: string) => void;

  sessions: NxSession[];
  saveSession: (courseId: string, records: Record<string, AttendanceStatus>, id?: string) => void;
};

const NxCtx = createContext<Ctx | null>(null);
export function useNx() {
  const c = useContext(NxCtx);
  if (!c) throw new Error("useNx must be used inside NxProvider");
  return c;
}

let uid = 100;
const nextId = (p: string) => `${p}${++uid}`;

/**
 * Professor Nexus state. Everything here is scoped to the courses assigned to the professor;
 * rosters, grades and attendance only ever cover students registered in those courses.
 */
export function NxProvider({
  initial,
  preset,
  chrome,
  onNav,
  onDepth,
  children,
}: {
  initial: NxNav;
  preset: string;
  chrome: Ctx["chrome"];
  onNav: (n: NxNav) => void;
  onDepth: (deep: boolean) => void;
  children: ReactNode;
}) {
  const [stack, setStack] = useState<NxNav[]>(() => buildStack(initial));
  const [activePreset, setActivePreset] = useState(preset);
  const [toastMsg, setToastMsg] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [materials, setMaterials] = useState<NxMaterial[]>(() =>
    materialSeeds.map((m, i) => ({ ...m, id: `nm${i + 1}` })),
  );
  const [assignments, setAssignments] = useState<NxAssignment[]>(() =>
    initialAssignments.map((a) => ({ ...a, attachments: [] })),
  );
  const [announcements, setAnnouncements] = useState<NxAnnouncement[]>(() =>
    announcementSeeds.map((a, i) => ({ ...a, id: `na${i + 1}` })),
  );
  const [sessions, setSessions] = useState<NxSession[]>(() => courses.flatMap((c) => seedSessions(c.id)));

  const nav = stack[stack.length - 1];
  const navRef = useRef(onNav);
  const depthRef = useRef(onDepth);
  navRef.current = onNav;
  depthRef.current = onDepth;
  useEffect(() => {
    navRef.current(nav);
    depthRef.current(stack.length > 1);
  }, [nav, stack.length]);

  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(undefined), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = (next: NxNav[]) => {
    setStack(next);
    setActivePreset("default");
  };

  const value = useMemo<Ctx>(
    () => ({
      preset: activePreset,
      stack,
      nav,
      root: stack.length === 1,
      go: (n) => apply([...stack, n]),
      replace: (n) => apply([...stack.slice(0, -1), n]),
      jump: (v) => apply([{ v } as NxNav]),
      back: () => apply(stack.length > 1 ? stack.slice(0, -1) : [{ v: "dash" }]),
      toast,
      chrome,

      materials,
      saveMaterial: (m) =>
        setMaterials((list) =>
          m.id
            ? list.map((x) => (x.id === m.id ? { ...x, ...m, id: x.id } : x))
            : [{ ...m, id: nextId("nm") }, ...list],
        ),
      removeMaterial: (id) => setMaterials((l) => l.filter((x) => x.id !== id)),

      assignments,
      saveAssignment: (a) => {
        const id = a.id ?? nextId("na");
        setAssignments((list) =>
          a.id
            ? list.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id } : x))
            : [{ ...a, id, submissions: [] }, ...list],
        );
        return id;
      },
      removeAssignment: (id) => setAssignments((l) => l.filter((x) => x.id !== id)),
      gradeSubmission: (id, studentId, grade, feedback) =>
        setAssignments((list) =>
          list.map((a) =>
            a.id === id
              ? {
                  ...a,
                  submissions: a.submissions.map((s) =>
                    s.studentId === studentId ? { ...s, grade, feedback } : s,
                  ),
                }
              : a,
          ),
        ),

      announcements,
      saveAnnouncement: (a) =>
        setAnnouncements((list) =>
          a.id
            ? list.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id, edited: true } : x))
            : [{ ...a, id: nextId("na"), at: TODAY }, ...list],
        ),
      removeAnnouncement: (id) => setAnnouncements((l) => l.filter((x) => x.id !== id)),

      sessions,
      saveSession: (courseId, records, id) =>
        setSessions((list) =>
          id
            ? list.map((s) => (s.id === id ? { ...s, records } : s))
            : [
                { id: nextId(`${courseId}-n`), courseId, label: withWeekday(TODAY), iso: TODAY, records },
                ...list,
              ],
        ),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stack, activePreset, materials, assignments, announcements, sessions, chrome.unread, toast],
  );

  return (
    <NxCtx.Provider value={value}>
      {children}
      {toastMsg && <Toast className="bottom-24">{toastMsg}</Toast>}
    </NxCtx.Provider>
  );
}

/* ---------- small shared helpers ---------- */

export const sessionsOf = (all: NxSession[], courseId: string) =>
  all.filter((s) => s.courseId === courseId).sort((a, b) => b.iso.localeCompare(a.iso));

export const postedLabel = (iso: string) => (iso === TODAY ? "Today" : short(iso));
export { courseById, courses, rosters };
