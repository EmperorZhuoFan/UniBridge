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
import {
  PASS,
  allMatches,
  assessmentById,
  completeness,
  failedReactResult,
  initialAbout,
  initialEntries,
  initialInterests,
  initialResults,
  initialSkills,
  levelFromPct,
  scoreAttempt,
  type Assessment,
  type Entry,
  type EntryKind,
  type Level,
  type Result,
  type Skill,
  type View,
} from "@/features/intelligence/student/data";

export const ssMain: View[] = ["ss", "ssProfile", "ssSkills", "ssProjects", "ssAssess", "ssMatches", "ssReport"];
export const ssViews: View[] = [
  ...ssMain,
  "ssAssessIntro",
  "ssAssessRun",
  "ssAssessResult",
  "ssMatch",
  "ssEntry",
];

const parentOf: Partial<Record<View, View>> = {
  ssAssessIntro: "ssAssess",
  ssAssessRun: "ssAssess",
  ssAssessResult: "ssAssess",
  ssMatch: "ssMatches",
  ssEntry: "ssProjects",
};

export type Attempt = { answers: (number | undefined)[]; idx: number; left: number };
export type Selection = { assessmentId: string; matchId: string; entryId?: string; kind: EntryKind };

type Ctx = {
  preset: string;
  skills: Skill[];
  entries: Entry[];
  about: string;
  interests: string[];
  results: Record<string, Result>;
  attempts: Record<string, Attempt>;
  sel: Selection;
  completion: ReturnType<typeof completeness>;
  go: (v: View, patch?: Partial<Selection>) => void;
  jump: (v: View) => void;
  back: () => void;
  toast: (m: string) => void;
  openOpportunity: (id: string) => void;
  saveSkill: (s: Omit<Skill, "id"> & { id?: string }) => void;
  removeSkill: (id: string) => void;
  saveEntry: (e: Omit<Entry, "id"> & { id?: string }) => void;
  removeEntry: (id: string) => void;
  saveProfile: (about: string, interests: string[]) => void;
  saveAttempt: (id: string, a: Attempt) => void;
  submitAttempt: (a: Assessment, answers: (number | undefined)[], seconds: number) => Result;
};

const SSCtx = createContext<Ctx | null>(null);
export function useSS() {
  const c = useContext(SSCtx);
  if (!c) throw new Error("useSS must be used inside SSProvider");
  return c;
}

let uid = 100;

/**
 * The student's own intelligence profile. Skills, entries and profile text are editable by the
 * student; assessment results and verification decisions are only ever written by the system.
 */
export function SSProvider({
  view,
  preset,
  onNavigate,
  onOpenOpportunity,
  children,
}: {
  view: string;
  preset: string;
  onNavigate: (v: View) => void;
  onOpenOpportunity: (id: string) => void;
  children: ReactNode;
}) {
  const empty = preset === "ssEmpty";
  const [skills, setSkills] = useState<Skill[]>(() => (empty ? [] : initialSkills));
  const [entries, setEntries] = useState<Entry[]>(() => (empty ? [] : initialEntries));
  const [about, setAbout] = useState(empty ? "" : initialAbout);
  const [interests, setInterests] = useState(empty ? [] : initialInterests);
  const [results, setResults] = useState<Record<string, Result>>(() =>
    empty ? {} : preset === "ssResultFail" ? { ...initialResults, react: failedReactResult } : initialResults,
  );
  const [attempts, setAttempts] = useState<Record<string, Attempt>>(() => {
    const base: Record<string, Attempt> = empty
      ? {}
      : { dsa: { answers: [1, 1, undefined, undefined, undefined, undefined], idx: 2, left: 18 * 60 } };
    if (preset === "ssRunMid") base.react = { answers: [1, 1, undefined, undefined, undefined, undefined], idx: 2, left: 16 * 60 + 12 };
    if (preset === "ssRunSubmit") base.react = { answers: [1, 1, 1, 0, 1, 1], idx: 5, left: 5 * 60 + 40 };
    return base;
  });
  const [sel, setSel] = useState<Selection>(() => ({
    assessmentId:
      view === "ssAssessResult"
        ? preset === "ssResultFail"
          ? "react"
          : "python"
        : preset === "ssIntroLocked"
          ? "ml"
          : preset === "ssIntroResume"
            ? "dsa"
            : view === "ssAssessRun" && preset === "ssRunResume"
              ? "dsa"
              : "react",
    matchId: "northwind-data-intern",
    entryId:
      preset === "ssEntryEdit" ? "e3" : preset === "ssEntryVerified" ? "e1" : preset === "ssEntryRejected" ? "e7" : undefined,
    kind:
      preset === "ssEntryRejected" || preset === "ssEntryCert"
        ? "certification"
        : preset === "ssEntryActivity"
          ? "activity"
          : "project",
  }));
  const [message, setMessage] = useState<string>();
  const history = useRef<View[]>([]);
  const current = useRef(view as View);
  current.current = view as View;

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(undefined), 2600);
    return () => clearTimeout(t);
  }, [message]);

  const go = useCallback(
    (v: View, patch?: Partial<Selection>) => {
      history.current.push(current.current);
      if (patch) setSel((s) => ({ ...s, ...patch }));
      onNavigate(v);
    },
    [onNavigate],
  );
  const jump = useCallback(
    (v: View) => {
      history.current = [];
      onNavigate(v);
    },
    [onNavigate],
  );
  const back = useCallback(() => {
    onNavigate(history.current.pop() ?? parentOf[current.current] ?? "ss");
  }, [onNavigate]);

  const completion = useMemo(
    () => completeness({ about, interests, skills, entries, results }),
    [about, interests, skills, entries, results],
  );

  const api = useMemo<Ctx>(
    () => ({
      preset,
      skills,
      entries,
      about,
      interests,
      results,
      attempts,
      sel,
      completion,
      go,
      jump,
      back,
      toast: setMessage,
      openOpportunity: onOpenOpportunity,
      saveSkill: (s) =>
        setSkills((list) =>
          s.id ? list.map((x) => (x.id === s.id ? { ...x, ...s, id: x.id } : x)) : [...list, { ...s, id: `k${++uid}` }],
        ),
      removeSkill: (id) => setSkills((l) => l.filter((x) => x.id !== id)),
      saveEntry: (e) =>
        setEntries((list) =>
          e.id ? list.map((x) => (x.id === e.id ? { ...x, ...e, id: x.id } : x)) : [{ ...e, id: `e${++uid}` }, ...list],
        ),
      removeEntry: (id) => setEntries((l) => l.filter((x) => x.id !== id)),
      saveProfile: (a, i) => {
        setAbout(a);
        setInterests(i);
      },
      saveAttempt: (id, a) => setAttempts((m) => ({ ...m, [id]: a })),
      submitAttempt: (a, answers, seconds) => {
        const result = scoreAttempt(a, answers, seconds);
        setResults((r) => ({ ...r, [a.id]: result }));
        setAttempts((m) => {
          const { [a.id]: _gone, ...rest } = m;
          return rest;
        });
        if (result.pct >= PASS) {
          const level = levelFromPct(result.pct) as Level;
          const source = `Assessment · ${a.title}, ${result.pct}%`;
          setSkills((list) =>
            list.some((x) => x.name === a.skill)
              ? list.map((x) =>
                  x.name === a.skill
                    ? { ...x, status: "verified", level: Math.max(x.level, level) as Level, source, reason: undefined }
                    : x,
                )
              : [...list, { id: `k${++uid}`, name: a.skill, cat: a.cat, level, status: "verified", source }],
          );
        }
        setSel((s) => ({ ...s, assessmentId: a.id }));
        return result;
      },
    }),
    [preset, skills, entries, about, interests, results, attempts, sel, completion, go, jump, back, onOpenOpportunity],
  );

  const main = ssMain.includes(view as View);
  return (
    <SSCtx.Provider value={api}>
      {children}
      {message && ssViews.includes(view as View) && <Toast className={main ? "bottom-24" : "bottom-8"}>{message}</Toast>}
    </SSCtx.Provider>
  );
}

export { allMatches, assessmentById };
