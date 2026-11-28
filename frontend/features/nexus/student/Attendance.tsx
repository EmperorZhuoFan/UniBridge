import { useEffect, useState } from "react";
import {
  CalendarCheck,
  ChevronRight,
  Clock,
  ShieldCheck,
  TriangleAlert,
  UserCheck,
  UserX,
} from "@/components/icons";
import { PageLayout, Skeleton } from "@/components/PageLayout";
import { Alert } from "@/components/Feedback";
import { Card } from "@/components/app";
import { EmptyState, ErrorState, ProgressBar } from "@/components/ui";
import { ToggleChip } from "@/components/Sheet";
import { Ring } from "@/features/command/student/ui";
import { addDays, short, time12, weekday, WEEKDAYS } from "@/features/command/student/date";
import {
  TODAY,
  attendanceBand,
  attendanceMinimum,
  attendanceStats,
  courseById,
  courses,
  importantDates,
  scheduleText,
  semester,
  sessionsByCourse,
  type AttendanceStatus,
} from "@/features/nexus/student/data";
import { CourseChip, NexusScreen, ReadOnlyNote } from "@/features/nexus/student/ui";
import { useNexus } from "@/features/nexus/student/store";
import { Pressable, Text, View } from "@/components/native";

const band = {
  good: {
    label: "On track",
    chip: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    bar: "bg-emerald-500",
    ring: "var(--color-emerald-500)",
  },
  watch: {
    label: "Watch",
    chip: "bg-amber-50 text-amber-800 ring-amber-200",
    bar: "bg-amber-400",
    ring: "var(--color-amber-400)",
  },
  risk: {
    label: "At risk",
    chip: "bg-red-50 text-red-700 ring-red-200",
    bar: "bg-red-500",
    ring: "var(--color-red-500)",
  },
} as const;

const status: Record<AttendanceStatus, { label: string; chip: string; dot: string }> = {
  present: { label: "Present", chip: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  late: { label: "Late", chip: "bg-amber-50 text-amber-800", dot: "bg-amber-400" },
  absent: { label: "Absent", chip: "bg-red-50 text-red-700", dot: "bg-red-500" },
};

function BandChip({ pct }: { pct: number }) {
  const b = band[attendanceBand(pct)];
  return (
    <View
      className={`inline-flex h-6 shrink-0 items-center rounded-full px-2 text-[11.5px] font-semibold ring-1 ring-inset ${b.chip}`}
    >
      {b.label}
    </View>
  );
}

/** Sessions left until the last day of classes, used to work out the absences still allowed. */
function termPlan(courseId: string) {
  const c = courseById[courseId];
  const held = sessionsByCourse[courseId].length;
  const lastDay = importantDates.find((d) => d.id === "i3")!.date;
  let remaining = 0;
  for (let d = TODAY; d <= lastDay; d = addDays(d, 1)) if (c.days.includes(weekday(d))) remaining++;
  const total = held + remaining;
  const allowed = Math.floor(total * (1 - attendanceMinimum / 100));
  return { held, remaining, total, allowed };
}

export function AttendanceScreen({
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
  const { go } = useNexus();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "attLoading" ? "loading" : preset === "attError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const list = preset === "nexusEmpty" ? [] : courses;
  const stats = list.map((c) => ({ c, s: attendanceStats(c.id) }));
  const total = stats.reduce((n, x) => n + x.s.total, 0);
  const attended = stats.reduce((n, x) => n + x.s.present + x.s.late, 0);
  const late = stats.reduce((n, x) => n + x.s.late, 0);
  const absent = stats.reduce((n, x) => n + x.s.absent, 0);
  const pct = total ? Math.round((attended / total) * 100) : 100;
  const risky = stats.filter((x) => attendanceBand(x.s.pct) === "risk");
  const watch = stats.filter((x) => attendanceBand(x.s.pct) === "watch");
  const sorted = [...stats].sort((a, b) => a.s.pct - b.s.pct);

  return (
    <NexusScreen
      title="Attendance"
      current="nxAttendance"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      {state === "loading" ? (
        <View
          className="animate-pulse space-y-3 px-5 pt-3"
          role="status"
          aria-label="Loading attendance"
        >
          <Skeleton className="h-[132px] rounded-2xl" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[108px] rounded-2xl" />
          ))}
        </View>
      ) : state === "error" ? (
        <View className="px-5 pt-3">
          <ErrorState
            title="Couldn’t load attendance"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Check your connection and try again.
          </ErrorState>
        </View>
      ) : list.length === 0 ? (
        <View className="px-5 pt-3">
          <EmptyState icon={CalendarCheck} title="No attendance records">
            Attendance is recorded for the courses you’re registered in. None yet for{" "}
            {semester.name}.
          </EmptyState>
        </View>
      ) : (
        <View className="animate-[fade-in_0.25s_ease-out] space-y-5 px-5 pt-3">
          <Card className="p-4">
            <View className="flex items-center gap-4">
              <Ring
                pct={pct}
                size={96}
                stroke={10}
                color={band[attendanceBand(pct)].ring}
                label={`Overall attendance ${pct} percent`}
              >
                <Text>
                  <Text className="block text-[24px] leading-none font-bold tabular-nums">
                    {pct}%
                  </Text>
                  <Text className="mt-0.5 block text-[10.5px] text-slate-500">overall</Text>
                </Text>
              </Ring>
              <View className="grid min-w-0 flex-1 grid-cols-3 gap-2 text-center">
                {[
                  { k: "Attended", v: attended - late, tone: "text-emerald-700" },
                  { k: "Late", v: late, tone: "text-amber-700" },
                  { k: "Absent", v: absent, tone: "text-red-700" },
                ].map((x) => (
                  <View key={x.k} className="rounded-xl bg-slate-50 px-1 py-2.5">
                    <View className={`text-[20px] leading-6 font-bold tabular-nums ${x.tone}`}>
                      {x.v}
                    </View>
                    <View className="text-[11.5px] text-slate-500">{x.k}</View>
                  </View>
                ))}
              </View>
            </View>
            <Text className="mt-3 text-[12.5px] text-slate-500">
              {total} sessions held so far this semester. Late counts as attended.
            </Text>
          </Card>

          {risky.length > 0 ? (
            <Alert
              tone="warning"
              title={`${risky.map((r) => r.c.code).join(", ")} ${risky.length === 1 ? "is" : "are"} close to the ${attendanceMinimum}% minimum`}
            >
              Falling below it can bar you from the final exam. Open the course to see how many
              absences you have left.
            </Alert>
          ) : watch.length > 0 ? (
            <Alert tone="info" title="Keep an eye on your attendance">
              {watch.map((r) => r.c.code).join(", ")} {watch.length === 1 ? "is" : "are"} getting
              close to the {attendanceMinimum}% minimum.
            </Alert>
          ) : null}

          <View aria-label="Attendance by course">
            <Text className="mb-3 text-[17px] font-semibold tracking-tight text-slate-900">
              By course
            </Text>
            <View className="space-y-2.5">
              {sorted.map(({ c, s }) => (
                <View key={c.id}>
                  <Pressable
                    onPress={() => go("nxAttendanceCourse", { courseId: c.id })}
                    aria-label={`${c.name}, ${s.pct} percent attendance, ${band[attendanceBand(s.pct)].label}. ${s.absent} absent, ${s.late} late. Open history`}
                    className="w-full rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <View className="flex items-center justify-between gap-2">
                      <View className="flex min-w-0 items-center gap-2">
                        <CourseChip course={c} />
                        <BandChip pct={s.pct} />
                      </View>
                      <Text className="text-[20px] font-bold tabular-nums text-slate-900">
                        {s.pct}%
                      </Text>
                    </View>
                    <Text className="mt-1.5 block truncate text-[15px] font-semibold text-slate-900">
                      {c.name}
                    </Text>
                    <View className="mt-2.5 block">
                      <ProgressBar
                        value={s.pct}
                        max={100}
                        color={band[attendanceBand(s.pct)].bar}
                        label={`${c.name} attendance`}
                      />
                    </View>
                    <View className="mt-2.5 flex items-center justify-between text-[12.5px] text-slate-500">
                      <Text className="tabular-nums">
                        {s.present + s.late} of {s.total} attended · {s.late} late · {s.absent}{" "}
                        absent
                      </Text>
                      <ChevronRight className="size-4 text-slate-300" aria-hidden />
                    </View>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>
          <ReadOnlyNote>
            Attendance is recorded by your professors and is read-only. If a record looks wrong,
            tell your professor within 7 days.
          </ReadOnlyNote>
        </View>
      )}
    </NexusScreen>
  );
}

type Filter = "all" | AttendanceStatus;

export function AttendanceCourseScreen({ preset }: { preset: string }) {
  const { sel, back } = useNexus();
  const c = sel.courseId ? courseById[sel.courseId] : undefined;
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "attDetailLoading" ? "loading" : preset === "attDetailError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [filter, setFilter] = useState<Filter>(preset === "attAbsent" ? "absent" : "all");
  const [shown, setShown] = useState(10);
  useEffect(() => setShown(10), [filter]);

  if (!c) {
    return (
      <PageLayout title="Attendance" onBack={() => back()} backLabel="Back">
        <EmptyState icon={UserX} title="Course not available">
          You can only see attendance for courses you’re registered in.
        </EmptyState>
      </PageLayout>
    );
  }
  const s = attendanceStats(c.id);
  const plan = termPlan(c.id);
  const b = attendanceBand(s.pct);
  const left = plan.allowed - s.absent;
  const history = [...sessionsByCourse[c.id]].reverse();
  const rows = history.filter((x) => filter === "all" || x.status === filter);
  const counts: Record<Filter, number> = {
    all: history.length,
    present: s.present,
    late: s.late,
    absent: s.absent,
  };

  return (
    <PageLayout title="Attendance" onBack={() => back()} backLabel="Back">
      {state === "loading" ? (
        <View
          className="animate-pulse space-y-4"
          role="status"
          aria-label="Loading attendance history"
        >
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-[132px] rounded-2xl" />
          <Skeleton className="h-[96px] rounded-2xl" />
          <Skeleton className="h-[240px] rounded-2xl" />
        </View>
      ) : state === "error" ? (
        <ErrorState
          title="Couldn’t load the history"
          retrying={retrying}
          onRetry={() => {
            setRetrying(true);
            setTimeout(() => {
              setRetrying(false);
              setState("ready");
            }, 1200);
          }}
        >
          Check your connection and try again.
        </ErrorState>
      ) : (
        <View className="animate-[fade-in_0.25s_ease-out] space-y-4">
          <View>
            <CourseChip course={c} />
            <Text className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
              {c.name}
            </Text>
            <Text className="mt-1 text-[13.5px] text-slate-600">
              {c.professor.name} · {scheduleText(c)}
            </Text>
          </View>

          <Card className="p-4">
            <View className="flex items-center gap-4">
              <Ring
                pct={s.pct}
                size={92}
                stroke={10}
                color={band[b].ring}
                label={`Attendance ${s.pct} percent`}
              >
                <Text className="block text-[22px] leading-none font-bold tabular-nums">
                  {s.pct}%
                </Text>
              </Ring>
              <View className="grid min-w-0 flex-1 grid-cols-3 gap-2 text-center">
                {[
                  { k: "Present", v: s.present, tone: "text-emerald-700", icon: UserCheck },
                  { k: "Late", v: s.late, tone: "text-amber-700", icon: Clock },
                  { k: "Absent", v: s.absent, tone: "text-red-700", icon: UserX },
                ].map((x) => (
                  <View key={x.k} className="rounded-xl bg-slate-50 px-1 py-2.5">
                    <View className={`text-[20px] leading-6 font-bold tabular-nums ${x.tone}`}>
                      {x.v}
                    </View>
                    <View className="text-[11.5px] text-slate-500">{x.k}</View>
                  </View>
                ))}
              </View>
            </View>
            <View className="mt-3 flex items-center justify-between">
              <BandChip pct={s.pct} />
              <Text className="text-[12.5px] text-slate-500 tabular-nums">
                {s.total} sessions held · {plan.remaining} to go
              </Text>
            </View>
          </Card>

          <Card
            className={`flex gap-3 p-3.5 ${left <= 0 ? "border-red-200 bg-red-50" : left <= 1 ? "border-amber-200 bg-amber-50" : ""}`}
          >
            {left <= 1 ? (
              <TriangleAlert
                className={`mt-0.5 size-5 shrink-0 ${left <= 0 ? "text-red-600" : "text-amber-600"}`}
                aria-hidden
              />
            ) : (
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
            )}
            <View className="text-[13.5px] leading-5 text-slate-700">
              <Text className="text-[14.5px] font-semibold text-slate-900">
                {left <= 0
                  ? "No absences left"
                  : `${left} ${left === 1 ? "absence" : "absences"} left`}
              </Text>
              <Text className="mt-0.5">
                You need at least {attendanceMinimum}% to sit the final exam. Out of {plan.total}{" "}
                sessions this term, you can miss {plan.allowed} and you’ve missed {s.absent}.
                {left <= 0 && " Speak to your professor about your options."}
              </Text>
            </View>
          </Card>

          <View aria-label="Session history">
            <Text className="mb-2.5 text-[17px] font-semibold tracking-tight text-slate-900">
              History
            </Text>
            <View
              role="group"
              aria-label="Filter sessions"
              className="-mx-5 mb-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
            >
              {(["all", "present", "late", "absent"] as Filter[]).map((f) => (
                <ToggleChip key={f} on={filter === f} onClick={() => setFilter(f)}>
                  {f === "all" ? "All" : status[f].label}
                  <Text
                    className={`text-[12px] tabular-nums ${filter === f ? "text-white/80" : "text-slate-400"}`}
                  >
                    {counts[f]}
                  </Text>
                </ToggleChip>
              ))}
            </View>
            {rows.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title={
                  filter === "absent"
                    ? "No absences"
                    : filter === "late"
                      ? "No late arrivals"
                      : "No sessions yet"
                }
              >
                {filter === "absent"
                  ? "You haven’t missed a session in this course. Great work."
                  : filter === "late"
                    ? "You’ve arrived on time to every session."
                    : "Sessions appear here after each class."}
              </EmptyState>
            ) : (
              <>
                <View className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
                  {rows.slice(0, shown).map((r) => (
                    <View key={r.date} className="flex items-center gap-3 px-3.5 py-3">
                      <View
                        className={`size-2.5 shrink-0 rounded-full ${status[r.status].dot}`}
                        aria-hidden
                      />
                      <View className="min-w-0 flex-1">
                        <Text className="block text-[14px] font-semibold text-slate-900">
                          {WEEKDAYS[weekday(r.date)]} {short(r.date)}
                        </Text>
                        <Text className="text-[12.5px] text-slate-500">
                          {time12(c.start)} · {c.room}
                        </Text>
                      </View>
                      <Text
                        className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${status[r.status].chip}`}
                      >
                        {status[r.status].label}
                      </Text>
                    </View>
                  ))}
                </View>
                {rows.length > shown && (
                  <Pressable
                    onPress={() => setShown((n) => n + 10)}
                    className="mt-3 flex h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-white text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    Show {Math.min(10, rows.length - shown)} more
                  </Pressable>
                )}
              </>
            )}
          </View>
          <ReadOnlyNote>
            Attendance is recorded by your professor and can’t be edited here.
          </ReadOnlyNote>
        </View>
      )}
    </PageLayout>
  );
}
