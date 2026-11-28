import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  CalendarPlus,
  CircleCheck,
  FolderPlus,
  ListPlus,
  Lock,
  NotebookPen,
  Sparkles,
  Target,
} from "@/components/icons";
import { Card, SectionHeader } from "@/components/app";
import { EmptyState, ErrorState, ProgressBar } from "@/components/ui";
import { student } from "@/features/student/data";
import {
  TODAY,
  courseDeadlines,
  eventMeta,
  goalDone,
  goalProgress,
  isOverdue,
  priorityMeta,
  type Workspace,
} from "@/features/command/student/data";
import { addDays, daysFromToday, short, time12 } from "@/features/command/student/date";
import { AgendaRow, ProjectCard, SectionScreen, TaskRow } from "@/features/command/student/ui";
import { useCommand } from "@/features/command/student/workspace";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export function CommandHome({
  preset,
  unread,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const { user } = useSession();
  const { ws, go, setTaskStatus } = useHomeApi();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "cmdLoading" ? "loading" : preset === "cmdError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const open = ws.tasks.filter((t) => t.status !== "done");
  const overdue = open.filter(isOverdue);
  const dueToday = open.filter((t) => t.due === TODAY);
  const today = [...overdue, ...dueToday].sort(
    (a, b) =>
      a.due.localeCompare(b.due) || priorityMeta[a.priority].rank - priorityMeta[b.priority].rank,
  );
  const doneToday = ws.tasks.filter((t) => t.completedOn === TODAY).length;
  const activeProjects = ws.projects.filter((p) => p.status === "active");
  const activeGoals = ws.goals.filter((g) => !goalDone(g));
  const empty =
    ws.tasks.length + ws.projects.length + ws.events.length + ws.goals.length + ws.notes.length ===
    0;
  const agenda = upcoming(ws);
  const todaysEvents = ws.events
    .filter((e) => e.date === TODAY)
    .sort((a, b) => a.start.localeCompare(b.start));
  const nextEvent = todaysEvents[0];

  return (
    <SectionScreen
      title="Personal Command Center"
      current="assistant"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      {state === "loading" ? (
        <View
          className="animate-pulse space-y-6 px-5 pt-3"
          role="status"
          aria-label="Loading your workspace"
        >
          <View className="h-5 w-48 rounded-md bg-slate-200/80" />
          <View className="h-[132px] rounded-[22px] bg-slate-200/80" />
          <View className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <View key={i} className="h-[84px] rounded-2xl bg-slate-200/80" />
            ))}
          </View>
          <View className="h-48 rounded-2xl border border-slate-200 bg-white" />
        </View>
      ) : state === "error" ? (
        <View className="px-5 pt-3">
          <ErrorState
            title="Couldn’t load your workspace"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              timer.id = setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Your tasks and notes are safe. Check your connection and try again.
          </ErrorState>
        </View>
      ) : (
        <View className="animate-[fade-in_0.3s_ease-out] space-y-7 px-5 pt-3">
          {/* Welcome */}
          <View>
            <Text className="text-[22px] leading-7 font-bold tracking-tight text-slate-900">
              Good morning, {user?.fullName.trim().split(/\s+/)[0] || student.firstName}
            </Text>
            <Text className="mt-1 text-[14.5px] leading-[22px] text-slate-600">
              {empty
                ? "This is your private workspace for tasks, projects, notes and goals. Start with a task."
                : `Mon 24 Nov · ${
                    dueToday.length + overdue.length
                      ? `${dueToday.length} due today${overdue.length ? ` and ${overdue.length} overdue` : ""}.`
                      : "Nothing is due today."
                  }${nextEvent ? ` Next up: ${nextEvent.title.split("·").pop()?.trim()} at ${time12(nextEvent.start)}.` : ""}`}
            </Text>
          </View>

          {/* Assistant */}
          <Pressable
            onPress={() => go("ai")}
            className="relative block w-full overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-4 text-left text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)] focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
          >
            <View
              aria-hidden
              className="absolute -top-14 -right-10 size-44 rounded-full border-[16px] border-white/[0.06]"
            />
            <View className="relative flex items-center gap-3">
              <View className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-400 text-brand-950">
                <Sparkles className="size-5" aria-hidden />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="block text-[16px] leading-5 font-semibold">
                  Ask your assistant
                </Text>
                <Text className="block text-[13px] text-white/70">
                  Plan your day, find overdue work, split a project
                </Text>
              </View>
              <ArrowRight className="size-5 shrink-0 text-white/70" aria-hidden />
            </View>
            <View className="relative mt-3.5 flex flex-wrap gap-2">
              {["Plan my day", "What’s overdue?"].map((p) => (
                <View
                  key={p}
                  className="rounded-full bg-white/12 px-3 py-1.5 text-[12.5px] font-medium"
                >
                  {p}
                </View>
              ))}
            </View>
            <View className="relative mt-3 flex items-center gap-1.5 text-[11.5px] text-white/60">
              <Lock className="size-3" aria-hidden />
              Private to you. Changes need your approval.
            </View>
          </Pressable>

          {/* Quick actions */}
          <View aria-label="Quick actions">
            <SectionHeader title="Quick add" />
            <View className="grid grid-cols-4 gap-2">
              {[
                {
                  label: "Task",
                  icon: ListPlus,
                  tint: "bg-sky-50 text-sky-700",
                  run: () => go("taskForm", { taskId: undefined }),
                },
                {
                  label: "Project",
                  icon: FolderPlus,
                  tint: "bg-violet-50 text-violet-700",
                  run: () => go("projectForm", { projectId: undefined }),
                },
                {
                  label: "Note",
                  icon: NotebookPen,
                  tint: "bg-amber-50 text-amber-800",
                  run: () => go("noteForm", { noteId: undefined }),
                },
                {
                  label: "Event",
                  icon: CalendarPlus,
                  tint: "bg-teal-50 text-teal-700",
                  run: () => go("eventForm", { eventId: undefined, prefill: { date: TODAY } }),
                },
              ].map((a) => {
                const Icon = a.icon;
                return (
                  <View key={a.label}>
                    <Pressable
                      onPress={a.run}
                      aria-label={`New ${a.label.toLowerCase()}`}
                      className="flex w-full flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-3 shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className={`grid size-10 place-items-center rounded-xl ${a.tint}`}>
                        <Icon className="size-5" aria-hidden />
                      </View>
                      <Text className="text-[12.5px] font-medium text-slate-700">{a.label}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>

          {empty ? (
            <Card>
              <EmptyState icon={CircleCheck} title="Your workspace is empty">
                Add your first task, project or goal. The assistant can then plan your week around
                your deadlines.
              </EmptyState>
            </Card>
          ) : (
            <>
              {/* Today */}
              <View aria-label="Today’s tasks">
                <SectionHeader
                  title="Today"
                  meta={today.length ? `${today.length} open` : undefined}
                  action={
                    <Pressable
                      onPress={() => go("tasks")}
                      className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      All tasks
                    </Pressable>
                  }
                />
                {today.length ? (
                  <View className="space-y-2.5">
                    {today.slice(0, 5).map((t) => (
                      <View key={t.id}>
                        <TaskRow
                          task={t}
                          project={ws.projects.find((p) => p.id === t.projectId)}
                          onOpen={() => go("task", { taskId: t.id })}
                          onToggle={() => setTaskStatus(t.id, "done")}
                        />
                      </View>
                    ))}
                  </View>
                ) : (
                  <Card className="flex items-center gap-3 p-4">
                    <View className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                      <CircleCheck className="size-5" aria-hidden />
                    </View>
                    <Text className="text-[13.5px] leading-5 text-slate-600">
                      <Text className="block font-semibold text-slate-900">Nothing due today</Text>
                      A good time to get ahead on a project.
                    </Text>
                  </Card>
                )}
                {doneToday > 0 && (
                  <Text className="mt-2.5 text-[12.5px] text-slate-500">
                    {doneToday} {doneToday === 1 ? "task" : "tasks"} completed today
                  </Text>
                )}
              </View>

              {/* Upcoming */}
              <View aria-label="Upcoming deadlines and events">
                <SectionHeader
                  title="Coming up"
                  action={
                    <Pressable
                      onPress={() => go("calendar")}
                      className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      Calendar
                    </Pressable>
                  }
                />
                <Card className="divide-y divide-slate-100 overflow-hidden">
                  {agenda.length ? (
                    agenda.map((a) => (
                      <AgendaRow
                        key={a.key}
                        date={a.date}
                        title={a.title}
                        meta={a.meta}
                        tone={a.tone}
                        tag={a.deadline ? "Deadline" : undefined}
                        onClick={a.open && (() => go(a.open!.view, a.open!.sel))}
                      />
                    ))
                  ) : (
                    <Text className="p-4 text-[13.5px] text-slate-500">
                      Nothing scheduled for the next week.
                    </Text>
                  )}
                </Card>
              </View>

              {/* Projects */}
              {activeProjects.length > 0 && (
                <View aria-label="Active projects">
                  <SectionHeader
                    title="Active projects"
                    action={
                      <Pressable
                        onPress={() => go("projects")}
                        className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        View all
                      </Pressable>
                    }
                  />
                  <View className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
                    {activeProjects.map((p) => (
                      <View key={p.id} className="snap-start">
                        <ProjectCard
                          compact
                          project={p}
                          ws={ws}
                          onClick={() => go("project", { projectId: p.id })}
                        />
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Goals */}
              {activeGoals.length > 0 && (
                <View aria-label="Goal progress">
                  <SectionHeader
                    title="Goals"
                    action={
                      <Pressable
                        onPress={() => go("goals")}
                        className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        View all
                      </Pressable>
                    }
                  />
                  <Card className="divide-y divide-slate-100">
                    {activeGoals.slice(0, 3).map((g) => {
                      const p = goalProgress(g);
                      return (
                        <Pressable
                          key={g.id}
                          onPress={() => go("goal", { goalId: g.id })}
                          className="block w-full p-3.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                        >
                          <View className="flex items-start gap-2.5">
                            <View className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                              <Target className="size-4" aria-hidden />
                            </View>
                            <View className="min-w-0 flex-1">
                              <Text className="block text-[14.5px] leading-5 font-semibold text-slate-900">
                                {g.title}
                              </Text>
                              <Text className="mt-0.5 block text-[12.5px] text-slate-500">
                                {p.done} of {p.total} milestones · by {short(g.target)}
                              </Text>
                            </View>
                            <Text className="text-[14px] font-bold text-slate-900 tabular-nums">
                              {p.pct}%
                            </Text>
                          </View>
                          <View className="mt-2.5 block">
                            <ProgressBar
                              value={p.done}
                              max={Math.max(p.total, 1)}
                              color="bg-brand-600"
                              label={`${g.title} progress`}
                            />
                          </View>
                        </Pressable>
                      );
                    })}
                  </Card>
                </View>
              )}

              {/* Insights */}
              <Pressable
                onPress={() => go("insights")}
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Activity className="size-5" aria-hidden />
                </View>
                <View className="min-w-0 flex-1">
                  <Text className="block text-[14.5px] font-semibold text-slate-900">
                    Project health & productivity
                  </Text>
                  <Text className="block text-[12.5px] text-slate-500">
                    {
                      ws.tasks.filter((t) => t.completedOn && daysFromToday(t.completedOn) > -7)
                        .length
                    }{" "}
                    tasks done this week · {overdue.length} overdue
                  </Text>
                </View>
                <ArrowRight className="size-4 shrink-0 text-slate-300" aria-hidden />
              </Pressable>
            </>
          )}
        </View>
      )}
    </SectionScreen>
  );
}

function useHomeApi() {
  const c = useCommand();
  return c;
}

type AgendaItem = {
  key: string;
  date: string;
  sort: string;
  title: string;
  meta: string;
  tone: string;
  deadline?: boolean;
  open?: {
    view: "task" | "project" | "goal" | "calendar";
    sel?: Parameters<ReturnType<typeof useCommand>["go"]>[1];
  };
};

/** Merges events, task due dates, project targets, goal targets and course deadlines. */
function upcoming(ws: Workspace): AgendaItem[] {
  const horizon = addDays(TODAY, 7);
  const items: AgendaItem[] = [];
  for (const e of ws.events)
    if (e.date >= TODAY && e.date <= horizon)
      items.push({
        key: e.id,
        date: e.date,
        sort: `${e.date} ${e.start}`,
        title: e.title,
        meta: `${eventMeta[e.kind].label} · ${time12(e.start)}`,
        tone: eventMeta[e.kind].dot,
        open: { view: "calendar" },
      });
  for (const t of ws.tasks)
    if (t.status !== "done" && t.due > TODAY && t.due <= horizon)
      items.push({
        key: t.id,
        date: t.due,
        sort: `${t.due} 23:00`,
        title: t.title,
        meta: `Task · ${priorityMeta[t.priority].label} priority`,
        tone: priorityMeta[t.priority].dot,
        open: { view: "task", sel: { taskId: t.id } },
      });
  for (const p of ws.projects)
    if (p.status === "active" && p.target >= TODAY && p.target <= addDays(TODAY, 14))
      items.push({
        key: p.id,
        date: p.target,
        sort: `${p.target} 23:30`,
        title: `${p.name.split(":")[0]} target date`,
        meta: "Project target",
        tone: "bg-violet-500",
        deadline: true,
        open: { view: "project", sel: { projectId: p.id } },
      });
  for (const c of courseDeadlines)
    if (c.date >= TODAY && c.date <= horizon)
      items.push({
        key: c.id,
        date: c.date,
        sort: `${c.date} ${c.time}`,
        title: c.title,
        meta: `Course deadline · ${time12(c.time)}`,
        tone: "bg-red-500",
        deadline: true,
      });
  return items.sort((a, b) => a.sort.localeCompare(b.sort)).slice(0, 7);
}

export { upcoming };
export type { AgendaItem };
