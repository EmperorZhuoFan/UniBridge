import { useState } from "react";
import { CalendarClock, CircleCheck, Clock, TrendingUp } from "@/components/icons";
import { Card, SectionHeader } from "@/components/app";
import { ErrorState, ProgressBar } from "@/components/ui";
import { TODAY, isOverdue, healthMeta, projectHealth, projectProgress, type Health } from "@/features/command/student/data";
import { addDays, daysFromToday, dayLabel, minutes, short, WEEKDAYS, weekday } from "@/features/command/student/date";
import { calendarItems } from "@/features/command/student/CalendarScreens";
import { HealthBadge, Ring, SectionScreen, TaskRow } from "@/features/command/student/ui";
import { useCommand } from "@/features/command/student/workspace";
import { Pressable, Text, View } from "@/components/native";

export function InsightsScreen({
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
  const { ws, go, setTaskStatus } = useCommand();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "insightsLoading" ? "loading" : preset === "insightsError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);

  const projects = ws.projects.filter((p) => p.status === "active");
  const checks = projects.map((p) => ({ p, ...projectHealth(ws, p), ...projectProgress(ws, p) }));
  const off = checks.filter((c) => c.health === "off_track").length;
  const risk = checks.filter((c) => c.health === "at_risk").length;
  const overdue = ws.tasks.filter(isOverdue);
  const open = ws.tasks.filter((t) => t.status !== "done");
  const done = ws.tasks.filter((t) => t.status === "done");
  const inProg = ws.tasks.filter((t) => t.status === "in_progress").length;
  const rate = ws.tasks.length ? Math.round((done.length / ws.tasks.length) * 100) : 0;
  const score = Math.max(0, 100 - off * 22 - risk * 10 - overdue.length * 5);
  const overall: Health =
    off > 0 || score < 55 ? "off_track" : risk > 0 || overdue.length > 0 ? "at_risk" : "on_track";
  const attention = off + risk;

  const week = Array.from({ length: 7 }, (_, i) => addDays(TODAY, i - 6)).map((d) => ({
    d,
    label: d === TODAY ? "Today" : WEEKDAYS[weekday(d)],
    n: ws.tasks.filter((t) => t.completedOn === d).length,
  }));
  const doneWeek = week.reduce((n, w) => n + w.n, 0);
  const donePrev = ws.tasks.filter(
    (t) =>
      t.completedOn && daysFromToday(t.completedOn) <= -7 && daysFromToday(t.completedOn) > -14,
  ).length;
  const max = Math.max(1, ...week.map((w) => w.n));
  const focusMins = ws.events
    .filter((e) => e.kind === "study" && e.date >= TODAY && e.date <= addDays(TODAY, 6))
    .reduce((n, e) => n + minutes(e.end) - minutes(e.start), 0);
  const onTimeBase = done.filter((t) => t.due && t.completedOn);
  const onTime = onTimeBase.length
    ? Math.round(
        (onTimeBase.filter((t) => t.completedOn! <= t.due).length / onTimeBase.length) * 100,
      )
    : 0;
  const bestDay = [...week].sort((a, b) => b.n - a.n)[0];
  const deadlines = calendarItems(ws).filter(
    (i) => i.deadline && i.date >= TODAY && i.date <= addDays(TODAY, 7),
  );
  const empty = ws.tasks.length === 0 && ws.projects.length === 0;

  return (
    <SectionScreen
      title="Health & productivity"
      current="insights"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      {state === "loading" ? (
        <View
          className="animate-pulse space-y-4 px-5 pt-3"
          role="status"
          aria-label="Loading insights"
        >
          <View className="h-[132px] rounded-2xl border border-slate-200 bg-white" />
          <View className="h-44 rounded-2xl border border-slate-200 bg-white" />
          <View className="h-52 rounded-2xl border border-slate-200 bg-white" />
        </View>
      ) : state === "error" ? (
        <View className="px-5 pt-3">
          <ErrorState
            title="Insights are unavailable"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            We couldn’t calculate your statistics. Try again in a moment.
          </ErrorState>
        </View>
      ) : empty ? (
        <View className="px-5 pt-3">
          <Card className="p-6 text-center">
            <Text className="text-[16px] font-semibold text-slate-900">Nothing to measure yet</Text>
            <Text className="mt-1.5 text-[13.5px] leading-5 text-slate-500">
              Add tasks and projects, and your health and productivity summary will appear here.
            </Text>
          </Card>
        </View>
      ) : (
        <View className="animate-[fade-in_0.3s_ease-out] space-y-7 px-5 pt-3">
          {/* Overall */}
          <Card className="flex items-center gap-4 p-4">
            <Ring
              pct={score}
              size={88}
              stroke={10}
              color={`var(--color-${overall === "off_track" ? "red-500" : overall === "at_risk" ? "amber-400" : "emerald-500"})`}
              label={`Workspace health score ${score} out of 100`}
            >
              <Text>
                <Text className="block text-[22px] leading-none font-bold tabular-nums">
                  {score}
                </Text>
                <Text className="mt-0.5 block text-[10.5px] text-slate-500">of 100</Text>
              </Text>
            </Ring>
            <View className="min-w-0 flex-1">
              <HealthBadge health={overall} size="md" />
              <Text className="mt-2 text-[13.5px] leading-5 text-slate-600">
                {attention
                  ? `${attention} of ${projects.length} active projects need attention`
                  : "All active projects are on schedule"}
                {overdue.length
                  ? ` and ${overdue.length} ${overdue.length === 1 ? "task is" : "tasks are"} overdue.`
                  : "."}
              </Text>
            </View>
          </Card>

          {/* Needs attention */}
          {(overdue.length > 0 || deadlines.length > 0) && (
            <View aria-label="Needs attention" className="space-y-4">
              {overdue.length > 0 && (
                <View>
                  <SectionHeader title="Overdue" meta={String(overdue.length)} />
                  <View className="space-y-2.5">
                    {overdue.map((t) => (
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
                </View>
              )}
              {deadlines.length > 0 && (
                <View>
                  <SectionHeader title="Deadlines this week" />
                  <Card className="divide-y divide-slate-100">
                    {deadlines.map((d) => (
                      <View key={d.key} className="flex items-center gap-3 p-3.5">
                        <View className="grid size-9 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600">
                          <CalendarClock className="size-4" aria-hidden />
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="block truncate text-[14px] font-semibold text-slate-900">
                            {d.title}
                          </Text>
                          <Text className="text-[12.5px] text-slate-500">{d.meta}</Text>
                        </View>
                        <View className="shrink-0 text-[12.5px] font-semibold text-red-700">
                          {dayLabel(d.date)}
                        </View>
                      </View>
                    ))}
                  </Card>
                </View>
              )}
            </View>
          )}

          {/* Projects */}
          {checks.length > 0 && (
            <View aria-label="Project health">
              <SectionHeader title="Project health" />
              <Card className="divide-y divide-slate-100">
                {checks.map((c) => (
                  <Pressable
                    key={c.p.id}
                    onPress={() => go("project", { projectId: c.p.id })}
                    className="block w-full p-3.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    <View className="flex items-start justify-between gap-2">
                      <Text className="line-clamp-2 text-[14px] leading-5 font-semibold text-slate-900">
                        {c.p.name}
                      </Text>
                      <HealthBadge health={c.health} />
                    </View>
                    <View className="mt-2 block">
                      <ProgressBar
                        value={c.done}
                        max={Math.max(c.total, 1)}
                        color={healthMeta[c.health].bar}
                        label={`${c.p.name} progress`}
                      />
                    </View>
                    <View className="mt-1.5 flex justify-between gap-3 text-[12.5px] text-slate-500">
                      <Text className={healthMeta[c.health].text}>{c.reasons[0]}</Text>
                      <View className="shrink-0 tabular-nums">
                        {c.pct}% · by {short(c.p.target)}
                      </View>
                    </View>
                  </Pressable>
                ))}
              </Card>
            </View>
          )}

          {/* Completion */}
          <View aria-label="Task completion">
            <SectionHeader title="Task completion" />
            <Card className="p-4">
              <View className="flex items-center gap-4">
                <Ring
                  pct={rate}
                  size={80}
                  stroke={9}
                  color="var(--color-emerald-500)"
                  label={`${rate}% of tasks completed`}
                >
                  <Text className="text-[18px] font-bold tabular-nums">{rate}%</Text>
                </Ring>
                <View className="flex-1 space-y-2 text-[13.5px]">
                  {[
                    ["Completed", done.length, "bg-emerald-500"],
                    ["In progress", inProg, "bg-sky-500"],
                    ["Pending", open.length - inProg, "bg-amber-400"],
                  ].map(([l, n, dot]) => (
                    <View key={l as string} className="flex items-center gap-2">
                      <View className={`size-2.5 rounded-full ${dot}`} aria-hidden />
                      <View className="flex-1 text-slate-600">{l}</View>
                      <Text className="font-semibold text-slate-900 tabular-nums">{n}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </Card>
          </View>

          {/* Productivity */}
          <View aria-label="Productivity this week">
            <SectionHeader title="This week" />
            <Card className="p-4">
              <View className="flex items-baseline gap-2">
                <Text className="text-[28px] leading-8 font-bold tracking-tight tabular-nums">
                  {doneWeek}
                </Text>
                <Text className="text-[13.5px] text-slate-500">tasks completed</Text>
                {doneWeek !== donePrev && (
                  <View
                    className={`ml-auto inline-flex items-center gap-1 text-[12.5px] font-semibold ${doneWeek > donePrev ? "text-emerald-700" : "text-amber-700"}`}
                  >
                    <TrendingUp
                      className={`size-3.5 ${doneWeek < donePrev ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                    {doneWeek > donePrev ? "+" : ""}
                    {doneWeek - donePrev} vs last week
                  </View>
                )}
              </View>
              <View
                className="mt-4 flex h-28 items-end gap-2"
                role="img"
                aria-label={week.map((w) => `${w.label}: ${w.n}`).join("; ")}
              >
                {week.map((w) => (
                  <View
                    key={w.d}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                    aria-hidden
                  >
                    <Text className="text-[11px] font-semibold text-slate-600 tabular-nums">
                      {w.n || ""}
                    </Text>
                    <View
                      className={`w-full max-w-7 rounded-t-[5px] ${w.d === TODAY ? "bg-brand-600" : "bg-brand-300"}`}
                      style={{ height: `${Math.max((w.n / max) * 78, w.n ? 8 : 3)}%` }}
                    />
                  </View>
                ))}
              </View>
              <View className="mt-2 flex gap-2" aria-hidden>
                {week.map((w) => (
                  <View key={w.d} className="flex-1 text-center text-[11px] text-slate-500">
                    {w.label.slice(0, 5)}
                  </View>
                ))}
              </View>
            </Card>
            <View className="mt-2.5 grid grid-cols-3 gap-2.5">
              {[
                {
                  icon: CircleCheck,
                  label: "On time",
                  value: `${onTime}%`,
                  note: "tasks finished by due date",
                },
                {
                  icon: Clock,
                  label: "Focus time",
                  value: `${Math.round(focusMins / 60)} h`,
                  note: "study planned next 7 days",
                },
                {
                  icon: CalendarClock,
                  label: "Best day",
                  value: bestDay.n ? bestDay.label : "–",
                  note: bestDay.n ? `${bestDay.n} tasks done` : "no data yet",
                },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <View
                    key={s.label}
                    className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgb(15_23_42/0.04)]"
                  >
                    <Icon className="size-4 text-slate-400" aria-hidden />
                    <Text className="mt-1.5 text-[19px] leading-6 font-bold tracking-tight tabular-nums">
                      {s.value}
                    </Text>
                    <Text className="text-[11.5px] leading-4 font-medium text-slate-700">{s.label}</Text>
                    <Text className="mt-0.5 text-[11px] leading-[14px] text-slate-500">{s.note}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}
    </SectionScreen>
  );
}
