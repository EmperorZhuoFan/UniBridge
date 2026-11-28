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
import { applyChanges, type Change, type Proposal } from "@/features/command/student/ai";
import {
  TODAY,
  emptyWorkspace,
  newId,
  seedWorkspace,
  type CalEvent,
  type Doc,
  type Goal,
  type Note,
  type Project,
  type Task,
  type TaskStatus,
  type Workspace,
} from "@/features/command/student/data";

export type CommandView =
  | "assistant"
  | "tasks"
  | "task"
  | "taskForm"
  | "projects"
  | "project"
  | "projectForm"
  | "notes"
  | "note"
  | "noteForm"
  | "calendar"
  | "eventForm"
  | "goals"
  | "goal"
  | "goalForm"
  | "ai"
  | "insights";

export const commandViews: CommandView[] = [
  "assistant",
  "tasks",
  "task",
  "taskForm",
  "projects",
  "project",
  "projectForm",
  "notes",
  "note",
  "noteForm",
  "calendar",
  "eventForm",
  "goals",
  "goal",
  "goalForm",
  "ai",
  "insights",
];

/** Section screens share the workspace switcher and the bottom tab bar. */
export const mainViews: CommandView[] = [
  "assistant",
  "tasks",
  "projects",
  "notes",
  "calendar",
  "goals",
  "insights",
];

const parentOf: Record<CommandView, CommandView> = {
  assistant: "assistant",
  tasks: "assistant",
  projects: "assistant",
  notes: "assistant",
  calendar: "assistant",
  goals: "assistant",
  ai: "assistant",
  insights: "assistant",
  task: "tasks",
  taskForm: "tasks",
  project: "projects",
  projectForm: "projects",
  note: "notes",
  noteForm: "notes",
  eventForm: "calendar",
  goal: "goals",
  goalForm: "goals",
};

export type Selection = {
  taskId?: string;
  projectId?: string;
  noteId?: string;
  goalId?: string;
  eventId?: string;
  /** Pre-filled values for a new item. */
  prefill?: { projectId?: string; date?: string };
};

export type ChatMsg = {
  id: string;
  role: "user" | "ai";
  text: string;
  bullets?: string[];
  proposal?: Proposal;
  error?: boolean;
  applied?: boolean;
};

type Ctx = {
  ws: Workspace;
  sel: Selection;
  chat: ChatMsg[];
  setChat: (fn: (m: ChatMsg[]) => ChatMsg[]) => void;
  go: (view: CommandView, patch?: Selection) => void;
  jump: (view: CommandView) => void;
  back: (steps?: number) => void;
  toast: (msg: string) => void;
  saveTask: (t: Omit<Task, "id" | "createdOn" | "completedOn">, id?: string) => string;
  setTaskStatus: (id: string, s: TaskStatus) => void;
  deleteTask: (id: string) => void;
  saveProject: (p: Omit<Project, "id">, id?: string) => string;
  deleteProject: (id: string) => void;
  saveNote: (n: Omit<Note, "id" | "updated">, id?: string) => string;
  deleteNote: (id: string) => void;
  addDocs: (d: Omit<Doc, "id">[]) => Doc[];
  saveEvent: (e: Omit<CalEvent, "id">, id?: string) => string;
  deleteEvent: (id: string) => void;
  saveGoal: (g: Omit<Goal, "id">, id?: string) => string;
  deleteGoal: (id: string) => void;
  toggleMilestone: (goalId: string, mid: string) => void;
  addMilestone: (goalId: string, title: string) => void;
  linkToGoal: (goalId: string, patch: { taskIds?: string[]; projectIds?: string[] }) => void;
  applyProposal: (changes: Change[]) => void;
};

const Command = createContext<Ctx | null>(null);

export function useCommand() {
  const c = useContext(Command);
  if (!c) throw new Error("useCommand must be used inside CommandProvider");
  return c;
}

/**
 * Holds the student's private workspace for the session. Everything lives in memory and is
 * scoped to the signed-in student; nothing is shared with other roles.
 */
export function CommandProvider({
  view,
  preset,
  onNavigate,
  children,
}: {
  view: string;
  preset: string;
  onNavigate: (view: CommandView) => void;
  children: ReactNode;
}) {
  const [ws, setWs] = useState<Workspace>(() =>
    preset === "cmdEmpty" ? emptyWorkspace : seedWorkspace,
  );
  const [sel, setSel] = useState<Selection>(() => {
    const id = preset.startsWith("id:") ? preset.slice(3) : undefined;
    // A form opened without an id (from the review panel) is a new item, not an edit of the sample.
    if (view.endsWith("Form") && !id) return {};
    return {
      taskId: id?.startsWith("t") || id?.startsWith("d") ? id : "t1",
      projectId: id?.startsWith("p") ? id : "p1",
      noteId: id?.startsWith("n") ? id : "n1",
      goalId: id?.startsWith("g") ? id : "g1",
    };
  });
  const [chat, setChatState] = useState<ChatMsg[]>([]);
  const [message, setMessage] = useState<string | undefined>();
  const history = useRef<CommandView[]>([]);
  const current = useRef(view as CommandView);
  current.current = view as CommandView;

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(undefined), 2600);
    return () => clearTimeout(t);
  }, [message]);

  const go = useCallback(
    (v: CommandView, patch?: Selection) => {
      history.current.push(current.current);
      if (patch) setSel((s) => ({ ...s, prefill: undefined, ...patch }));
      onNavigate(v);
    },
    [onNavigate],
  );
  const jump = useCallback(
    (v: CommandView) => {
      history.current = [];
      onNavigate(v);
    },
    [onNavigate],
  );
  const back = useCallback(
    (steps = 1) => {
      let target: CommandView | undefined;
      for (let i = 0; i < steps; i++) target = history.current.pop() ?? target;
      onNavigate(target ?? parentOf[current.current]);
    },
    [onNavigate],
  );

  const api = useMemo<Ctx>(() => {
    const upd = (fn: (w: Workspace) => Workspace) => setWs(fn);
    return {
      ws,
      sel,
      chat,
      setChat: (fn) => setChatState(fn),
      go,
      jump,
      back,
      toast: setMessage,
      saveTask: (t, id) => {
        const tid = id ?? newId("t");
        upd((w) => ({
          ...w,
          tasks: id
            ? w.tasks.map((x) =>
                x.id === id
                  ? {
                      ...x,
                      ...t,
                      completedOn: t.status === "done" ? (x.completedOn ?? TODAY) : undefined,
                    }
                  : x,
              )
            : [
                {
                  ...t,
                  id: tid,
                  createdOn: TODAY,
                  completedOn: t.status === "done" ? TODAY : undefined,
                },
                ...w.tasks,
              ],
        }));
        return tid;
      },
      setTaskStatus: (id, s) =>
        upd((w) => ({
          ...w,
          tasks: w.tasks.map((x) =>
            x.id === id ? { ...x, status: s, completedOn: s === "done" ? TODAY : undefined } : x,
          ),
        })),
      deleteTask: (id) =>
        upd((w) => ({
          ...w,
          tasks: w.tasks.filter((x) => x.id !== id),
          goals: w.goals.map((g) => ({ ...g, taskIds: g.taskIds.filter((x) => x !== id) })),
        })),
      saveProject: (p, id) => {
        const pid = id ?? newId("p");
        upd((w) => ({
          ...w,
          projects: id
            ? w.projects.map((x) => (x.id === id ? { ...x, ...p } : x))
            : [{ ...p, id: pid }, ...w.projects],
        }));
        return pid;
      },
      // Deleting a project keeps its tasks and simply unlinks them.
      deleteProject: (id) =>
        upd((w) => ({
          ...w,
          projects: w.projects.filter((x) => x.id !== id),
          tasks: w.tasks.map((t) => (t.projectId === id ? { ...t, projectId: undefined } : t)),
          goals: w.goals.map((g) => ({ ...g, projectIds: g.projectIds.filter((x) => x !== id) })),
        })),
      saveNote: (n, id) => {
        const nid = id ?? newId("n");
        upd((w) => ({
          ...w,
          notes: id
            ? w.notes.map((x) => (x.id === id ? { ...x, ...n, updated: TODAY } : x))
            : [{ ...n, id: nid, updated: TODAY }, ...w.notes],
        }));
        return nid;
      },
      deleteNote: (id) => upd((w) => ({ ...w, notes: w.notes.filter((x) => x.id !== id) })),
      addDocs: (d) => {
        const docs = d.map((x) => ({ ...x, id: newId("f") }));
        upd((w) => ({ ...w, docs: [...docs, ...w.docs] }));
        return docs;
      },
      saveEvent: (e, id) => {
        const eid = id ?? newId("e");
        upd((w) => ({
          ...w,
          events: id
            ? w.events.map((x) => (x.id === id ? { ...x, ...e } : x))
            : [...w.events, { ...e, id: eid }],
        }));
        return eid;
      },
      deleteEvent: (id) => upd((w) => ({ ...w, events: w.events.filter((x) => x.id !== id) })),
      saveGoal: (g, id) => {
        const gid = id ?? newId("g");
        upd((w) => ({
          ...w,
          goals: id
            ? w.goals.map((x) => (x.id === id ? { ...x, ...g } : x))
            : [{ ...g, id: gid }, ...w.goals],
        }));
        return gid;
      },
      deleteGoal: (id) => upd((w) => ({ ...w, goals: w.goals.filter((x) => x.id !== id) })),
      toggleMilestone: (goalId, mid) =>
        upd((w) => ({
          ...w,
          goals: w.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.map((m) => (m.id === mid ? { ...m, done: !m.done } : m)),
                }
              : g,
          ),
        })),
      addMilestone: (goalId, title) =>
        upd((w) => ({
          ...w,
          goals: w.goals.map((g) =>
            g.id === goalId
              ? { ...g, milestones: [...g.milestones, { id: newId("m"), title, done: false }] }
              : g,
          ),
        })),
      linkToGoal: (goalId, patch) =>
        upd((w) => ({
          ...w,
          goals: w.goals.map((g) => (g.id === goalId ? { ...g, ...patch } : g)),
        })),
      applyProposal: (changes) => upd((w) => applyChanges(w, changes)),
    };
  }, [ws, sel, chat, go, jump, back]);

  const onMain = mainViews.includes(view as CommandView);
  const show = commandViews.includes(view as CommandView);

  return (
    <Command.Provider value={api}>
      {children}
      {message && show && <Toast className={onMain ? "bottom-24" : "bottom-8"}>{message}</Toast>}
    </Command.Provider>
  );
}
