import {
  TODAY,
  newId,
  isOverdue,
  priorityMeta,
  type CalEvent,
  type Priority,
  type Task,
  type Workspace,
} from "@/features/command/student/data";
import {
  addDays,
  daysFromToday,
  diffDays,
  dayLabel,
  hhmm,
  minutes,
  time12,
  weekday,
  withWeekday,
} from "@/features/command/student/date";

/* ---------- proposals ---------- */

export type Change =
  | { cid: string; kind: "addTask"; task: Omit<Task, "id" | "createdOn"> }
  | {
      cid: string;
      kind: "updateTask";
      taskId: string;
      patch: Partial<Pick<Task, "due" | "priority" | "status">>;
    }
  | { cid: string; kind: "addEvent"; event: Omit<CalEvent, "id"> };

export type Proposal = {
  id: string;
  title: string;
  summary: string;
  changes: Change[];
  status: "pending" | "applied" | "dismissed";
  appliedCount?: number;
};

export type AiReply = { text: string; bullets?: string[]; proposal?: Proposal };

export const suggestedPrompts = [
  { id: "day", label: "Plan my day", icon: "day" },
  { id: "week", label: "Plan my week", icon: "week" },
  { id: "overdue", label: "What’s overdue?", icon: "overdue" },
  { id: "prioritize", label: "What should I prioritize?", icon: "prioritize" },
  { id: "breakdown", label: "Break down my Finals Revision Plan", icon: "breakdown" },
  { id: "adjust", label: "My MATH 220 quiz moved to Friday", icon: "adjust" },
] as const;

type Intent = "day" | "week" | "overdue" | "prioritize" | "breakdown" | "adjust" | "unknown";

export function detectIntent(text: string): Intent {
  const t = text.toLowerCase();
  if (/(moved|postpone|pushed|reschedul|brought forward|changed to|is now|delayed)/.test(t))
    return "adjust";
  if (/(break|split|subtask|steps)/.test(t)) return "breakdown";
  if (/(overdue|late|behind|unfinished|missed)/.test(t)) return "overdue";
  if (/(prioriti|first|important|urgent|focus on)/.test(t)) return "prioritize";
  if (/week/.test(t)) return "week";
  if (/(plan|today|day|schedule)/.test(t)) return "day";
  return "unknown";
}

/* ---------- helpers ---------- */

const urgency = (t: Task) => {
  if (!t.due) return 0;
  const n = daysFromToday(t.due);
  return n < 0 ? 6 : n === 0 ? 5 : n === 1 ? 4 : n <= 3 ? 3 : n <= 7 ? 2 : 0;
};
const score = (t: Task) =>
  urgency(t) + 2 * (2 - priorityMeta[t.priority].rank) + (t.status === "in_progress" ? 1 : 0);
const open = (ws: Workspace) => ws.tasks.filter((t) => t.status !== "done");
const ranked = (ws: Workspace) => [...open(ws)].sort((a, b) => score(b) - score(a));
const clip = (s: string, n = 34) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const minsFor = (p: Priority) => (p === "high" ? 90 : p === "medium" ? 60 : 30);
const cid = () => newId("c");

/** Free windows in a day between 09:00 and 21:00, minus events with a 15 minute buffer. */
function freeWindows(ws: Workspace, date: string, from = 9 * 60) {
  const busy = ws.events
    .filter((e) => e.date === date)
    .map((e) => [minutes(e.start) - 15, minutes(e.end) + 15] as const)
    .sort((a, b) => a[0] - b[0]);
  const out: [number, number][] = [];
  let cur = from;
  for (const [s, e] of busy) {
    if (s > cur) out.push([cur, s]);
    cur = Math.max(cur, e);
  }
  if (cur < 21 * 60) out.push([cur, 21 * 60]);
  return out.filter(([a, b]) => b - a >= 30);
}

const block = (title: string, date: string, start: number, mins: number): Change => ({
  cid: cid(),
  kind: "addEvent",
  event: {
    title: `Focus: ${title}`,
    date,
    start: hhmm(start),
    end: hhmm(start + mins),
    kind: "study",
    location: "",
    notes: "Planned by your assistant.",
  },
});

const nextWeekday = (name: string) => {
  const idx = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"].findIndex((d) =>
    name.startsWith(d),
  );
  if (idx < 0) return undefined;
  let d = addDays(TODAY, 1);
  while (weekday(d) !== idx) d = addDays(d, 1);
  return d;
};

const breakdowns: Record<string, string[]> = {
  p1: [
    "Prepare the Sprint 3 backlog",
    "Write acceptance tests for checkout",
    "Polish the listing screens",
    "Record a backup demo video",
  ],
  p2: [
    "Research Orbit’s engineering blog",
    "Prepare questions for the interviewer",
    "Do a mock interview with a friend",
    "Send a thank-you note after the exercise",
  ],
  p3: [
    "Make a revision timetable per course",
    "Summarise MATH 220 chapters 4–6",
    "Do two CS 341 past papers",
    "Review OS lab notes against the past paper",
    "Run a final mock session and fix weak topics",
  ],
  p4: [
    "Sketch the home page layout",
    "Draft case study 1: Campus Marketplace",
    "Draft case study 2: Database project",
    "Build the site from the template",
    "Proofread and publish",
  ],
};

/* ---------- replies ---------- */

export function reply(text: string, ws: Workspace, forced?: Intent): AiReply {
  const intent = forced ?? detectIntent(text);
  const t = text.toLowerCase();

  if (!ws.tasks.length && intent !== "unknown")
    return {
      text: "Your workspace is empty, so there is nothing to plan yet. Add a few tasks or a project and I’ll build a plan around your deadlines.",
    };

  if (intent === "day") {
    const todays = ws.events
      .filter((e) => e.date === TODAY)
      .sort((a, b) => minutes(a.start) - minutes(b.start));
    const picks = ranked(ws)
      .filter((x) => !x.due || x.due <= addDays(TODAY, 1) || x.status === "in_progress")
      .slice(0, 4);
    if (!picks.length)
      return {
        text: "You have nothing due today or tomorrow. A good day to get ahead on your Finals Revision Plan.",
      };
    const placed: { start: number; change: Change; line: string }[] = [];
    const windows = freeWindows(ws, TODAY, 11 * 60 + 45);
    for (const task of picks) {
      const need = minsFor(task.priority);
      const w = windows.find(([a, b]) => b - a >= need);
      if (!w) continue;
      placed.push({
        start: w[0],
        change: block(clip(task.title, 40), TODAY, w[0], need),
        line: `${time12(hhmm(w[0]))} – ${time12(hhmm(w[0] + need))} · ${clip(task.title, 40)}`,
      });
      w[0] += need + 15;
    }
    placed.sort((a, b) => a.start - b.start);
    const changes = placed.map((x) => x.change);
    const lines = placed.map((x) => x.line);
    const overdue = open(ws).filter(isOverdue).length;
    return {
      text: `Here’s a realistic plan for today. You have ${todays.length} fixed ${todays.length === 1 ? "commitment" : "commitments"}${overdue ? ` and ${overdue} overdue ${overdue === 1 ? "task" : "tasks"}` : ""}, so I put the highest-impact work in your free windows with short breaks in between.`,
      bullets: lines,
      proposal: changes.length
        ? {
            id: newId("pr"),
            title: "Today’s plan",
            summary: `Add ${changes.length} focus ${changes.length === 1 ? "block" : "blocks"} to your calendar`,
            changes,
            status: "pending",
          }
        : undefined,
    };
  }

  if (intent === "week") {
    const changes: Change[] = [];
    const lines: string[] = [];
    const used = new Set<string>();
    for (let i = 1; i <= 5 && changes.length < 5; i++) {
      const date = addDays(TODAY, i);
      if (weekday(date) === 5 || weekday(date) === 6) continue;
      const due = ranked(ws)
        .filter((x) => !used.has(x.id) && (!x.due || x.due <= addDays(date, 1)))
        .slice(0, 2);
      if (!due.length) continue;
      const win = freeWindows(ws, date, 14 * 60).find(([a, b]) => b - a >= 120);
      if (!win) continue;
      due.forEach((x) => used.add(x.id));
      const title = due.map((x) => clip(x.title, 24)).join(" + ");
      changes.push(block(title, date, win[0], 120));
      lines.push(`${withWeekday(date)} · ${time12(hhmm(win[0]))} · ${title}`);
    }
    const heavy = [
      ...new Set(
        open(ws)
          .filter((x) => x.due)
          .map((x) => x.due),
      ),
    ]
      .map((d) => ({ d, n: open(ws).filter((x) => x.due === d).length }))
      .sort((a, b) => b.n - a.n)[0];
    return {
      text: `Your busiest day is ${heavy ? dayLabel(heavy.d) : "this week"} with ${heavy?.n ?? 0} tasks due, so I front-loaded study blocks before it. Weekends are left free for rest and your workshop.`,
      bullets: lines,
      proposal: changes.length
        ? {
            id: newId("pr"),
            title: "Weekly plan",
            summary: `Add ${changes.length} two-hour study blocks`,
            changes,
            status: "pending",
          }
        : undefined,
    };
  }

  if (intent === "overdue") {
    const late = open(ws)
      .filter(isOverdue)
      .sort((a, b) => a.due.localeCompare(b.due));
    const stuck = open(ws).filter(
      (x) => x.status === "in_progress" && !isOverdue(x) && x.due && x.due <= TODAY,
    );
    if (!late.length)
      return {
        text: "Nothing is overdue. You’re on top of your deadlines.",
        bullets: stuck.map((x) => `Due today and still in progress: ${clip(x.title, 40)}`),
      };
    const changes: Change[] = late.map((x) => ({
      cid: cid(),
      kind: "updateTask" as const,
      taskId: x.id,
      patch: { due: addDays(TODAY, x.priority === "high" ? 0 : x.priority === "medium" ? 1 : 2) },
    }));
    return {
      text: `You have ${late.length} overdue ${late.length === 1 ? "task" : "tasks"}. Both are small, so I suggest clearing them first and giving each a fresh, realistic date.`,
      bullets: [
        ...late.map(
          (x) =>
            `${clip(x.title, 38)} · ${-daysFromToday(x.due)} ${-daysFromToday(x.due) === 1 ? "day" : "days"} overdue`,
        ),
        ...stuck.map((x) => `Due today and in progress: ${clip(x.title, 36)}`),
      ],
      proposal: {
        id: newId("pr"),
        title: "Reschedule overdue tasks",
        summary: `Give ${late.length} overdue ${late.length === 1 ? "task" : "tasks"} new due dates`,
        changes,
        status: "pending",
      },
    };
  }

  if (intent === "prioritize") {
    const top = ranked(ws).slice(0, 3);
    const changes: Change[] = top
      .filter((x) => x.priority !== "high" && x.due && daysFromToday(x.due) <= 3)
      .map((x) => ({
        cid: cid(),
        kind: "updateTask" as const,
        taskId: x.id,
        patch: { priority: "high" as Priority },
      }));
    return {
      text: "Based on due dates, priority and what you’ve already started, this is where your next hours matter most:",
      bullets: top.map((x, i) => {
        const why = isOverdue(x)
          ? "already overdue"
          : x.due && daysFromToday(x.due) <= 1
            ? "due within a day"
            : x.status === "in_progress"
              ? "already in progress"
              : "high impact";
        return `${i + 1}. ${clip(x.title, 38)} · ${why}`;
      }),
      proposal: changes.length
        ? {
            id: newId("pr"),
            title: "Raise priorities",
            summary: `Mark ${changes.length} urgent ${changes.length === 1 ? "task" : "tasks"} as high priority`,
            changes,
            status: "pending",
          }
        : undefined,
    };
  }

  if (intent === "breakdown") {
    const id = /portfolio/.test(t)
      ? "p4"
      : /(sprint|marketplace|cs 365)/.test(t)
        ? "p1"
        : /(orbit|internship)/.test(t)
          ? "p2"
          : "p3";
    const project = ws.projects.find((p) => p.id === id) ?? ws.projects[0];
    if (!project)
      return {
        text: "You don’t have a project yet. Create one and I’ll break it into smaller tasks.",
      };
    const have = new Set(
      ws.tasks.filter((x) => x.projectId === project.id).map((x) => x.title.toLowerCase()),
    );
    const steps = (
      breakdowns[project.id] ?? [
        "Define the first milestone",
        "Do the first milestone",
        "Review progress",
      ]
    ).filter((s) => !have.has(s.toLowerCase()));
    const span = Math.max(2, diffDays(project.target, TODAY) - 1);
    const changes: Change[] = steps.map((s, i) => ({
      cid: cid(),
      kind: "addTask" as const,
      task: {
        title: s,
        description: `Part of ${project.name}.`,
        due: addDays(TODAY, Math.max(1, Math.round(((i + 1) / steps.length) * span))),
        priority: "medium" as Priority,
        status: "pending" as const,
        projectId: project.id,
      },
    }));
    return {
      text: `${project.name} is due ${withWeekday(project.target)}. I split it into ${steps.length} steps spread evenly before the target date, so no single week gets overloaded.`,
      bullets: changes.map((c) =>
        c.kind === "addTask" ? `${withWeekday(c.task.due)} · ${c.task.title}` : "",
      ),
      proposal: steps.length
        ? {
            id: newId("pr"),
            title: `Break down “${clip(project.name, 28)}”`,
            summary: `Add ${steps.length} tasks to the project`,
            changes,
            status: "pending",
          }
        : undefined,
    };
  }

  if (intent === "adjust") {
    const day = Object.keys({ mon: 1, tue: 1, wed: 1, thu: 1, fri: 1, sat: 1, sun: 1 }).find((d) =>
      new RegExp(`\\b${d}`).test(t),
    );
    const target = day ? nextWeekday(day) : undefined;
    const match = /(math|quiz)/.test(t)
      ? "t2"
      : /(demo|slides)/.test(t)
        ? "t3"
        : /report/.test(t)
          ? "t4"
          : /(assignment|cs 341|schema)/.test(t)
            ? "t1"
            : /regist/.test(t)
              ? "t16"
              : undefined;
    const task = ws.tasks.find((x) => x.id === match);
    if (!task || !target)
      return {
        text: "I can adjust your plan when something moves. Tell me which task or deadline changed and the new day, for example: “My MATH 220 quiz moved to Friday”.",
      };
    const changes: Change[] = [
      { cid: cid(), kind: "updateTask", taskId: task.id, patch: { due: target } },
    ];
    const lines = [`${clip(task.title, 38)}: ${withWeekday(task.due)} → ${withWeekday(target)}`];
    if (diffDays(target, TODAY) >= 2) {
      const prep = addDays(target, -1);
      const win = freeWindows(ws, prep, 16 * 60).find(([a, b]) => b - a >= 90);
      if (win) {
        changes.push(block(`Revise for ${clip(task.title, 22)}`, prep, win[0], 90));
        lines.push(`New revision block on ${withWeekday(prep)} at ${time12(hhmm(win[0]))}`);
      }
    }
    const clash = ws.events.find((e) => e.date === target && e.kind === "class");
    return {
      text: `Got it. I’ll move “${clip(task.title, 40)}” to ${withWeekday(target)}${clash ? `, and note that ${withWeekday(target)} already has ${clip(clash.title, 30)}` : ""}. The extra time lets me add one more revision block the day before, so nothing gets squeezed.`,
      bullets: lines,
      proposal: {
        id: newId("pr"),
        title: "Adjust your plan",
        summary: `${changes.length} ${changes.length === 1 ? "change" : "changes"} to tasks and calendar`,
        changes,
        status: "pending",
      },
    };
  }

  return {
    text: "I can organise your tasks by deadline and priority, build a daily or weekly plan, find overdue work, split big projects into smaller tasks, and adjust your plan when something moves. Try one of the suggestions below.",
  };
}

/* ---------- applying ---------- */

export function describeChange(
  c: Change,
  ws: Workspace,
): { title: string; detail: string; kind: "task" | "event" | "update" } {
  if (c.kind === "addEvent")
    return {
      title: c.event.title,
      detail: `${withWeekday(c.event.date)} · ${time12(c.event.start)} – ${time12(c.event.end)}`,
      kind: "event",
    };
  if (c.kind === "addTask")
    return {
      title: c.task.title,
      detail: `New task · due ${withWeekday(c.task.due)}`,
      kind: "task",
    };
  const t = ws.tasks.find((x) => x.id === c.taskId);
  const parts: string[] = [];
  if (c.patch.due)
    parts.push(`Due ${t?.due ? withWeekday(t.due) : "none"} → ${withWeekday(c.patch.due)}`);
  if (c.patch.priority)
    parts.push(
      `Priority ${t ? priorityMeta[t.priority].label : ""} → ${priorityMeta[c.patch.priority].label}`,
    );
  return { title: t?.title ?? "Task", detail: parts.join(" · "), kind: "update" };
}

export function applyChanges(ws: Workspace, changes: Change[]): Workspace {
  let next = ws;
  for (const c of changes) {
    if (c.kind === "addTask")
      next = { ...next, tasks: [{ ...c.task, id: newId("t"), createdOn: TODAY }, ...next.tasks] };
    else if (c.kind === "addEvent")
      next = { ...next, events: [...next.events, { ...c.event, id: newId("e") }] };
    else
      next = {
        ...next,
        tasks: next.tasks.map((t) => (t.id === c.taskId ? { ...t, ...c.patch } : t)),
      };
  }
  return next;
}
