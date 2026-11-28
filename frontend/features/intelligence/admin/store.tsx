import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Toast } from "@/components/Feedback";
import { assessments as baseAssessments, type Difficulty, type Question } from "@/features/intelligence/student/data";
import {
  TODAY,
  initialStudents,
  seedHistory,
  ssAdmin,
  type AStudent,
  type HistoryEntry,
} from "@/features/intelligence/admin/data";

export type SxNav =
  | { v: "dash" }
  | { v: "students" }
  | { v: "student"; id: string }
  | { v: "verify"; tab?: "queue" | "history" }
  | { v: "review"; ref: string }
  | { v: "assessments" }
  | { v: "assessment"; id: string }
  | { v: "assessForm"; id?: string }
  | { v: "responses"; id: string; studentId: string }
  | { v: "matching" }
  | { v: "opp"; id: string }
  | { v: "inspect"; oppId: string; studentId: string }
  | { v: "reports"; tab?: "cohort" | "compare" }
  | { v: "report"; id: string };

function parentOf(n: SxNav): SxNav | undefined {
  switch (n.v) {
    case "student":
      return { v: "students" };
    case "review":
      return { v: "verify" };
    case "assessment":
      return { v: "assessments" };
    case "assessForm":
      return n.id ? { v: "assessment", id: n.id } : { v: "assessments" };
    case "responses":
      return { v: "assessment", id: n.id };
    case "opp":
      return { v: "matching" };
    case "inspect":
      return { v: "opp", id: n.oppId };
    case "report":
      return { v: "reports" };
    default:
      return undefined;
  }
}
function buildStack(n: SxNav): SxNav[] {
  const out: SxNav[] = [n];
  for (let p = parentOf(n); p; p = parentOf(p)) out.unshift(p);
  return out;
}

export type AAssessment = {
  id: string;
  title: string;
  description: string;
  topics: string[];
  difficulty: Difficulty;
  minutes: number;
  skill: string;
  status: "published" | "draft";
  questions: Question[];
  updatedAt: string;
};

const seedAssessments = (): AAssessment[] => [
  ...baseAssessments.map((a) => ({
    id: a.id, title: a.title, description: a.blurb, topics: a.topics, difficulty: a.difficulty, minutes: a.minutes, skill: a.skill,
    status: "published" as const, questions: a.questions, updatedAt: "2025-10-0" + (1 + (a.id.length % 6)),
  })),
  {
    id: "sec", title: "Cybersecurity Essentials", description: "Threat models, authentication and secure design basics for first and second-year students.",
    topics: ["Threats", "Authentication"], difficulty: "Beginner", minutes: 15, skill: "Cybersecurity", status: "draft", updatedAt: "2025-11-21",
    questions: [
      { topic: "Threats", q: "Which attack tricks a user into revealing credentials?", options: ["Phishing", "Port scan", "Buffer overflow", "Replay"], answer: 0 },
      { topic: "Authentication", q: "What does MFA add?", options: ["Faster login", "A second proof of identity", "Password hints", "Single sign-on"], answer: 1 },
      { topic: "Authentication", q: "Passwords should be stored as…", options: ["Plain text", "Reversible encryption", "Salted hashes", "Base64"], answer: 2 },
    ],
  },
];

type Ctx = {
  preset: string;
  stack: SxNav[];
  nav: SxNav;
  root: boolean;
  go: (n: SxNav) => void;
  replace: (n: SxNav) => void;
  jump: (v: SxNav["v"]) => void;
  back: () => void;
  toast: (m: string) => void;
  chrome: { unread: number; onModules: () => void; onNotifications: () => void };

  students: AStudent[];
  history: HistoryEntry[];
  decide: (ref: string, action: "verified" | "rejected", note: string) => void;

  assessments: AAssessment[];
  saveAssessment: (a: Omit<AAssessment, "id" | "questions" | "updatedAt" | "status"> & { id?: string }) => string;
  setAssessmentStatus: (id: string, status: AAssessment["status"]) => void;
  saveQuestion: (id: string, index: number | undefined, q: Question) => void;
  removeQuestion: (id: string, index: number) => void;
};

const SxCtx = createContext<Ctx | null>(null);
export function useSx() {
  const c = useContext(SxCtx);
  if (!c) throw new Error("useSx must be used inside SxProvider");
  return c;
}

let uid = 0;

/**
 * Admin SS System state. Only students inside the authorized scope are loaded. The only thing an
 * admin can change about a student is a verification decision; original answers, results and
 * profile content are never writable here.
 */
export function SxProvider({
  initial,
  preset,
  chrome,
  onNav,
  onDepth,
  children,
}: {
  initial: SxNav;
  preset: string;
  chrome: Ctx["chrome"];
  onNav: (n: SxNav) => void;
  onDepth: (deep: boolean) => void;
  children: ReactNode;
}) {
  const [stack, setStack] = useState<SxNav[]>(() => buildStack(initial));
  const [activePreset, setActivePreset] = useState(preset);
  const [message, setMessage] = useState<string>();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [students, setStudents] = useState<AStudent[]>(() => (preset === "scopeEmpty" ? [] : initialStudents));
  const [history, setHistory] = useState<HistoryEntry[]>(() => (preset === "scopeEmpty" ? [] : seedHistory(initialStudents)));
  const [assessments, setAssessments] = useState<AAssessment[]>(seedAssessments);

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
    setMessage(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(undefined), 2600);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = (next: SxNav[]) => {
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
      jump: (v) => apply([{ v } as SxNav]),
      back: () => apply(stack.length > 1 ? stack.slice(0, -1) : [{ v: "dash" }]),
      toast,
      chrome,

      students,
      history,
      decide: (ref, action, note) => {
        const [studentId, kind, itemId] = ref.split("|");
        const stu = students.find((s) => s.id === studentId);
        if (!stu) return; // outside the authorized scope
        const patch = { status: action, note: action === "verified" ? note || undefined : undefined, reason: action === "rejected" ? note : undefined, decidedAt: TODAY, decidedBy: ssAdmin.name };
        const item = kind === "skill" ? stu.skills.find((k) => k.id === itemId) : stu.entries.find((e) => e.id === itemId);
        if (!item || item.status !== "pending") return; // already decided
        const title = "name" in item ? item.name : item.title;
        setStudents((list) =>
          list.map((s) => {
            if (s.id !== studentId) return s;
            if (kind === "skill")
              return { ...s, skills: s.skills.map((k) => (k.id === itemId ? { ...k, ...patch, source: action === "verified" ? `Evidence verified by ${ssAdmin.division}` : "Evidence rejected" } : k)) };
            return { ...s, entries: s.entries.map((e) => (e.id === itemId ? { ...e, ...patch, verifiedBy: action === "verified" ? ssAdmin.division : e.verifiedBy } : e)) };
          }),
        );
        setHistory((h) => [{ id: `h-${++uid}`, ref, studentId, title, action, note: note || undefined, by: ssAdmin.name, at: TODAY }, ...h]);
      },

      assessments,
      saveAssessment: (a) => {
        const id = a.id ?? `as${++uid}`;
        setAssessments((list) =>
          a.id
            ? list.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id, updatedAt: TODAY } : x))
            : [...list, { ...a, id, status: "draft", questions: [], updatedAt: TODAY }],
        );
        return id;
      },
      setAssessmentStatus: (id, status) => setAssessments((l) => l.map((x) => (x.id === id ? { ...x, status, updatedAt: TODAY } : x))),
      saveQuestion: (id, index, q) =>
        setAssessments((l) =>
          l.map((x) =>
            x.id !== id ? x : { ...x, updatedAt: TODAY, questions: index === undefined ? [...x.questions, q] : x.questions.map((y, i) => (i === index ? q : y)) },
          ),
        ),
      removeQuestion: (id, index) =>
        setAssessments((l) => l.map((x) => (x.id === id ? { ...x, updatedAt: TODAY, questions: x.questions.filter((_, i) => i !== index) } : x))),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stack, activePreset, students, history, assessments, chrome.unread, toast],
  );

  return (
    <SxCtx.Provider value={value}>
      {children}
      {message && <Toast className="bottom-24">{message}</Toast>}
    </SxCtx.Provider>
  );
}
