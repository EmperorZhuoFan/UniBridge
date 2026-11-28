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
  TODAY,
  courseById,
  initialAssignments,
  type Assignment,
  type FileRef,
  type Submission,
} from "@/features/nexus/student/data";

export type NexusView =
  | "nexus"
  | "nxCourses"
  | "nxCourse"
  | "nxMaterials"
  | "nxAssignments"
  | "nxAssignment"
  | "nxSubmit"
  | "nxSubmitted"
  | "nxGrades"
  | "nxAttendance"
  | "nxAttendanceCourse"
  | "nxCalendar";

export const nexusViews: NexusView[] = [
  "nexus",
  "nxCourses",
  "nxCourse",
  "nxMaterials",
  "nxAssignments",
  "nxAssignment",
  "nxSubmit",
  "nxSubmitted",
  "nxGrades",
  "nxAttendance",
  "nxAttendanceCourse",
  "nxCalendar",
];
export const nexusMain: NexusView[] = [
  "nexus",
  "nxCourses",
  "nxAssignments",
  "nxGrades",
  "nxAttendance",
  "nxCalendar",
];

const parentOf: Record<NexusView, NexusView> = {
  nexus: "nexus",
  nxCourses: "nexus",
  nxAssignments: "nexus",
  nxGrades: "nexus",
  nxAttendance: "nexus",
  nxCalendar: "nexus",
  nxCourse: "nxCourses",
  nxMaterials: "nxCourse",
  nxAssignment: "nxAssignments",
  nxSubmit: "nxAssignment",
  nxSubmitted: "nxAssignments",
  nxAttendanceCourse: "nxAttendance",
};

export type Selection = { courseId?: string; assignmentId?: string; ref?: string };

type Download = "downloading" | "done" | "failed";

type Ctx = {
  assignments: Assignment[];
  sel: Selection;
  downloads: Record<string, Download>;
  go: (view: NexusView, patch?: Selection) => void;
  jump: (view: NexusView) => void;
  back: (steps?: number) => void;
  toast: (m: string) => void;
  submit: (assignmentId: string, files: FileRef[], comment: string) => Submission;
  startDownload: (id: string, fail?: boolean) => void;
};

const NexusCtx = createContext<Ctx | null>(null);
export function useNexus() {
  const c = useContext(NexusCtx);
  if (!c) throw new Error("useNexus must be used inside NexusProvider");
  return c;
}

/** The prototype's clock is fixed shortly after the app's "now" of 9:41 AM. */
const clockNow = () => "9:42 AM";

/**
 * The student's own academic data for the session. Grades and attendance are read-only here;
 * only submissions can change, and only for courses the student is registered in.
 */
export function NexusProvider({
  view,
  preset,
  onNavigate,
  children,
}: {
  view: string;
  preset: string;
  onNavigate: (v: NexusView) => void;
  children: ReactNode;
}) {
  const id = preset.startsWith("id:") ? preset.slice(3) : undefined;
  const [assignments, setAssignments] = useState<Assignment[]>(() =>
    view === "nxSubmitted"
      ? initialAssignments.map((a) =>
          a.id === "a1"
            ? {
                ...a,
                submissions: [
                  {
                    id: "s9",
                    at: `Today · 9:38 AM`,
                    files: [
                      {
                        name: "haddad_schema_normalization.pdf",
                        size: "1.6 MB",
                        kind: "pdf" as const,
                      },
                    ],
                    comment: "Added the BCNF justification on page 8.",
                  },
                ],
              }
            : a,
        )
      : initialAssignments,
  );
  const [sel, setSel] = useState<Selection>({
    courseId:
      id && courseById[id]
        ? id
        : id === "cs441"
          ? id
          : view === "nxAttendanceCourse"
            ? "math220"
            : "cs341",
    assignmentId: id && /^a\d+$/.test(id) ? id : "a1",
    ref: view === "nxSubmitted" ? "SUB-4821" : undefined,
  });
  const [downloads, setDownloads] = useState<Record<string, Download>>({});
  const [message, setMessage] = useState<string | undefined>();
  const history = useRef<NexusView[]>([]);
  const current = useRef(view as NexusView);
  current.current = view as NexusView;
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(undefined), 2600);
    return () => clearTimeout(t);
  }, [message]);

  const go = useCallback(
    (v: NexusView, patch?: Selection) => {
      history.current.push(current.current);
      if (patch) setSel((s) => ({ ...s, ...patch }));
      onNavigate(v);
    },
    [onNavigate],
  );
  const jump = useCallback(
    (v: NexusView) => {
      history.current = [];
      onNavigate(v);
    },
    [onNavigate],
  );
  const back = useCallback(
    (steps = 1) => {
      let target: NexusView | undefined;
      for (let i = 0; i < steps; i++) target = history.current.pop() ?? target;
      onNavigate(target ?? parentOf[current.current]);
    },
    [onNavigate],
  );

  const api = useMemo<Ctx>(
    () => ({
      assignments,
      sel,
      downloads,
      go,
      jump,
      back,
      toast: setMessage,
      submit: (assignmentId, files, comment) => {
        const a = assignments.find((x) => x.id === assignmentId)!;
        const late = a.dueDate < TODAY;
        const s: Submission = {
          id: `s${Date.now()}`,
          at: `Today · ${clockNow()}`,
          files,
          comment: comment || undefined,
          late: late || undefined,
        };
        setAssignments((list) =>
          list.map((x) =>
            x.id === assignmentId ? { ...x, submissions: [...x.submissions, s] } : x,
          ),
        );
        setSel((v) => ({ ...v, ref: `SUB-${4800 + Math.floor(Math.random() * 90)}` }));
        return s;
      },
      startDownload: (mid, fail) => {
        setDownloads((d) => ({ ...d, [mid]: "downloading" }));
        timers.current.push(
          setTimeout(() => {
            setDownloads((d) => ({ ...d, [mid]: fail ? "failed" : "done" }));
            if (!fail) setMessage("Saved to your downloads");
          }, 1100),
        );
      },
    }),
    [assignments, sel, downloads, go, jump, back],
  );

  const onMain = nexusMain.includes(view as NexusView);
  return (
    <NexusCtx.Provider value={api}>
      {children}
      {message && nexusViews.includes(view as NexusView) && (
        <Toast className={onMain ? "bottom-24" : "bottom-8"}>{message}</Toast>
      )}
    </NexusCtx.Provider>
  );
}
