import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  Library,
  Megaphone,
  Siren,
  UserCheck,
} from "@/components/icons";
import { Card, SectionHeader } from "@/components/app";
import { EmptyState, ErrorState, ProgressBar } from "@/components/ui";
import { Ring } from "@/features/command/student/ui";
import { daysFromToday, dayLabel, short, time12, withWeekday } from "@/features/command/student/date";
import { student } from "@/features/student/data";
import {
  TODAY,
  academic,
  announcements,
  attendanceBand,
  attendanceStats,
  courseById,
  courses,
  dueLabel,
  exams,
  nextClass,
  semester,
  statusOf,
} from "@/features/nexus/student/data";
import { AssignBadge, CourseChip, NexusScreen, dueRelative, dueTone } from "@/features/nexus/student/ui";
import { useNexus } from "@/features/nexus/student/store";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

const bandTone = { good: "bg-emerald-500", watch: "bg-amber-400", risk: "bg-red-500" } as const;

export function NexusDashboard({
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
  const { assignments, go } = useNexus();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "nexusLoading" ? "loading" : preset === "nexusError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const enrolled = preset === "nexusEmpty" ? [] : courses;
  const ids = new Set(enrolled.map((c) => c.id));
  const work = assignments.filter((a) => ids.has(a.courseId));
  const todo = [
    ...work
      .filter((a) => ["pending", "overdue"].includes(statusOf(a)))
      .map((a) => ({
        key: a.id,
        date: a.dueDate,
        time: a.dueTime,
        title: a.title,
        course: courseById[a.courseId],
        kind: "assignment" as const,
        a,
      })),
    ...exams
      .filter((e) => ids.has(e.courseId) && e.date >= TODAY)
      .map((e) => ({
        key: e.id,
        date: e.date,
        time: e.time,
        title: `${e.title}`,
        course: courseById[e.courseId],
        kind: "exam" as const,
        a: undefined,
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    .slice(0, 6);
  const nextC = enrolled
    .map((c) => ({ c, d: nextClass(c) }))
    .sort((a, b) => a.d.localeCompare(b.d) || a.c.start.localeCompare(b.c.start))[0];
  const overall = enrolled.reduce(
    (acc, c) => {
      const s = attendanceStats(c.id);
      return {
        total: acc.total + s.total,
        attended: acc.attended + s.present + s.late,
        absent: acc.absent + s.absent,
      };
    },
    { total: 0, attended: 0, absent: 0 },
  );
  const overallPct = overall.total ? Math.round((overall.attended / overall.total) * 100) : 100;
  const recent = [...announcements]
    .filter((n) => !n.courseId || ids.has(n.courseId))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  return (
    <NexusScreen
      title="Academic System"
      current="nexus"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      {state === "loading" ? (
        <View
          className="animate-pulse space-y-6 px-5 pt-3"
          role="status"
          aria-label="Loading your academic dashboard"
        >
          <View className="h-12 rounded-xl bg-slate-200/80" />
          <View className="h-[168px] rounded-2xl bg-slate-200/80" />
          <View className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <View key={i} className="h-[76px] rounded-2xl bg-slate-200/80" />
            ))}
          </View>
          <View className="h-52 rounded-2xl border border-slate-200 bg-white" />
        </View>
      ) : state === "error" ? (
        <View className="px-5 pt-3">
          <ErrorState
            title="Couldn’t load your academic data"
            retrying={retrying}
            onRetry={() => {
              setRetrying(true);
              timer.id = setTimeout(() => {
                setRetrying(false);
                setState("ready");
              }, 1200);
            }}
          >
            Your records are safe. Check your connection and try again.
          </ErrorState>
        </View>
      ) : (
        <View className="animate-[fade-in_0.3s_ease-out] space-y-7 px-5 pt-3">
          <View>
            <Text className="text-[22px] leading-7 font-bold tracking-tight text-slate-900">
              Good morning, {user?.fullName.trim().split(/\s+/)[0] || student.firstName}
            </Text>
            <Text className="mt-1 text-[14.5px] leading-[22px] text-slate-600">
              {semester.name} · Week {semester.week} of {semester.weeks}
              {nextC
                ? ` · Next class: ${nextC.c.code} ${nextC.d === TODAY ? "at" : `${dayLabel(nextC.d)},`} ${time12(nextC.c.start)}`
                : ""}
            </Text>
          </View>

          {/* Academic overview */}
          <Card className="p-4">
            <View className="flex items-center gap-4">
              <Ring
                pct={(academic.gpa / 4) * 100}
                size={92}
                stroke={10}
                color="var(--color-brand-600)"
                label={`GPA ${academic.gpa} out of 4.00`}
              >
                <Text>
                  <Text className="block text-[22px] leading-none font-bold tabular-nums">
                    {academic.gpa.toFixed(2)}
                  </Text>
                  <Text className="mt-0.5 block text-[10.5px] text-slate-500">of 4.00</Text>
                </Text>
              </Ring>
              <View className="min-w-0 flex-1 space-y-2.5">
                <View>
                  <View className="text-[12px] text-slate-500">Cumulative GPA</View>
                  <View className="text-[13.5px] font-semibold text-emerald-700">
                    +{academic.gpaChange.toFixed(2)} this term
                  </View>
                </View>
                <View>
                  <View className="text-[12px] text-slate-500">Enrolled this term</View>
                  <View className="text-[14px] font-semibold text-slate-900">
                    {enrolled.length} courses{" "}
                    <Text className="font-normal text-slate-500">
                      · {enrolled.reduce((n, c) => n + c.credits, 0)} credits
                    </Text>
                  </View>
                </View>
              </View>
            </View>
            <View className="mt-4 space-y-3 border-t border-slate-100 pt-3.5">
              <View>
                <View className="flex justify-between text-[12.5px]">
                  <Text className="text-slate-500">Degree progress</Text>
                  <Text className="font-semibold text-slate-800">
                    {academic.creditsDone} / {academic.creditsTotal} credits
                  </Text>
                </View>
                <View className="mt-1.5">
                  <ProgressBar
                    value={academic.creditsDone}
                    max={academic.creditsTotal}
                    color="bg-brand-600"
                    label="Degree progress"
                  />
                </View>
              </View>
              <View>
                <View className="flex justify-between text-[12.5px]">
                  <Text className="text-slate-500">Semester</Text>
                  <Text className="font-semibold text-slate-800">
                    Week {semester.week} of {semester.weeks}
                  </Text>
                </View>
                <View className="mt-1.5">
                  <ProgressBar
                    value={semester.week}
                    max={semester.weeks}
                    color="bg-accent-500"
                    label="Semester progress"
                  />
                </View>
              </View>
            </View>
          </Card>

          {/* Quick access */}
          <View aria-label="Quick access">
            <View className="grid grid-cols-5 gap-1.5">
              {[
                {
                  label: "Courses",
                  icon: Library,
                  tint: "bg-brand-50 text-brand-700",
                  v: "nxCourses" as const,
                },
                {
                  label: "Work",
                  icon: ClipboardList,
                  tint: "bg-amber-50 text-amber-800",
                  v: "nxAssignments" as const,
                },
                {
                  label: "Grades",
                  icon: GraduationCap,
                  tint: "bg-emerald-50 text-emerald-700",
                  v: "nxGrades" as const,
                },
                {
                  label: "Attend.",
                  icon: UserCheck,
                  tint: "bg-sky-50 text-sky-700",
                  v: "nxAttendance" as const,
                },
                {
                  label: "Calendar",
                  icon: CalendarDays,
                  tint: "bg-violet-50 text-violet-700",
                  v: "nxCalendar" as const,
                },
              ].map((q) => {
                const Icon = q.icon;
                return (
                  <View key={q.label}>
                    <Pressable
                      onPress={() => go(q.v)}
                      aria-label={
                        q.v === "nxAssignments"
                          ? "Assignments"
                          : q.v === "nxAttendance"
                            ? "Attendance"
                            : q.label
                      }
                      className="flex w-full flex-col items-center gap-1.5 rounded-2xl py-1.5 transition-colors hover:bg-white focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className={`grid size-12 place-items-center rounded-2xl ${q.tint}`}>
                        <Icon className="size-[22px]" aria-hidden />
                      </View>
                      <Text className="text-[11.5px] leading-4 font-medium text-slate-700">
                        {q.label}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Courses */}
          <View aria-label="Enrolled courses">
            <SectionHeader
              title="My courses"
              action={
                <Pressable
                  onPress={() => go("nxCourses")}
                  className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  View all
                </Pressable>
              }
            />
            {enrolled.length ? (
              <View className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
                {enrolled.map((c) => (
                  <View key={c.id} className="snap-start">
                    <Pressable
                      onPress={() => go("nxCourse", { courseId: c.id })}
                      aria-label={`${c.code} ${c.name}, ${c.professor.name}. Open course`}
                      className="relative block w-[232px] shrink-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pt-4 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View
                        className={`absolute inset-x-0 top-0 h-1 ${c.accent}`}
                        aria-hidden
                      />
                      <View className="flex items-center justify-between">
                        <CourseChip course={c} />
                        <Text className="text-[12px] font-semibold text-slate-700">
                          {c.standing.letter} · {c.standing.pct}%
                        </Text>
                      </View>
                      <Text className="mt-2 block text-[15px] leading-5 font-semibold text-slate-900">
                        {c.name}
                      </Text>
                      <Text className="mt-0.5 block truncate text-[12.5px] text-slate-500">
                        {c.professor.name}
                      </Text>
                      <View className="mt-3 block">
                        <ProgressBar
                          value={c.progress}
                          max={100}
                          color={c.bar}
                          label={`${c.name} course progress`}
                        />
                      </View>
                      <View className="mt-1.5 flex justify-between text-[12px] text-slate-500">
                        <Text>{c.progress}% covered</Text>
                        <Text>{c.credits} credits</Text>
                      </View>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : (
              <Card>
                <EmptyState icon={Library} title="You’re not registered in any courses">
                  Course registration for this semester is closed. Contact your advisor if something
                  looks wrong.
                </EmptyState>
              </Card>
            )}
          </View>

          {/* Deadlines */}
          <View aria-label="Upcoming deadlines and exams">
            <SectionHeader
              title="Deadlines & exams"
              action={
                <Pressable
                  onPress={() => go("nxAssignments")}
                  className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  All work
                </Pressable>
              }
            />
            {todo.length ? (
              <Card className="divide-y divide-slate-100 overflow-hidden">
                {todo.map((t) => (
                  <Pressable
                    key={t.key}
                    onPress={() =>
                      t.a ? go("nxAssignment", { assignmentId: t.a.id }) : go("nxCalendar")
                    }
                    className="flex w-full items-center gap-3 p-3.5 text-left hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none"
                  >
                    <View
                      className={`h-10 w-1 shrink-0 rounded-full ${t.kind === "exam" ? "bg-red-500" : t.a && statusOf(t.a) === "overdue" ? "bg-red-500" : "bg-amber-400"}`}
                      aria-hidden
                    />
                    <View className="min-w-0 flex-1">
                      <View className="flex items-center gap-2 text-[12px] text-slate-500">
                        <CourseChip course={t.course} />
                        {t.kind === "exam" ? "Exam" : "Assignment"}
                      </View>
                      <Text className="mt-0.5 block truncate text-[14.5px] font-semibold text-slate-900">
                        {t.title}
                      </Text>
                      <Text
                        className={`block text-[12.5px] font-semibold ${t.a ? dueTone(t.a) : daysFromToday(t.date) <= 3 ? "text-red-600" : "text-slate-600"}`}
                      >
                        {t.a
                          ? `${dueRelative(t.a)} · ${dueLabel(t.a).split(" · ")[1]}`
                          : `${withWeekday(t.date)} · ${time12(t.time)}`}
                      </Text>
                    </View>
                    {t.a ? (
                      <AssignBadge status={statusOf(t.a)} />
                    ) : (
                      <ChevronRight className="size-4 text-slate-300" aria-hidden />
                    )}
                  </Pressable>
                ))}
              </Card>
            ) : (
              <Card className="p-4">
                <Text className="text-[13.5px] text-slate-500">
                  No upcoming deadlines or exams. You’re all caught up.
                </Text>
              </Card>
            )}
          </View>

          {/* Attendance */}
          <View aria-label="Attendance summary">
            <SectionHeader
              title="Attendance"
              action={
                <Pressable
                  onPress={() => go("nxAttendance")}
                  className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  Details
                </Pressable>
              }
            />
            <Card className="p-4">
              <View className="flex items-center gap-4">
                <Ring
                  pct={overallPct}
                  size={72}
                  stroke={9}
                  color={`var(--color-${overallPct >= 90 ? "emerald-500" : "amber-400"})`}
                  label={`${overallPct}% overall attendance`}
                >
                  <Text className="text-[16px] font-bold tabular-nums">{overallPct}%</Text>
                </Ring>
                <View className="min-w-0 flex-1 text-[13.5px] leading-5 text-slate-600">
                  <Text className="block font-semibold text-slate-900">Overall this semester</Text>
                  {overall.attended} of {overall.total} sessions attended, {overall.absent} missed.
                </View>
              </View>
              {enrolled.length > 0 && (
                <View className="mt-3.5 space-y-2.5 border-t border-slate-100 pt-3.5">
                  {enrolled.map((c) => {
                    const s = attendanceStats(c.id);
                    const band = attendanceBand(s.pct);
                    return (
                      <View key={c.id} className="flex items-center gap-3 text-[12.5px]">
                        <View className="w-[62px] shrink-0 font-semibold text-slate-700">
                          {c.code}
                        </View>
                        <View
                          className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"
                          aria-hidden
                        >
                          <View
                            className={`block h-full rounded-full ${bandTone[band]}`}
                            style={{ width: `${s.pct}%` }}
                          />
                        </View>
                        <View
                          className={`w-9 text-right font-semibold tabular-nums ${band === "risk" ? "text-red-600" : band === "watch" ? "text-amber-700" : "text-slate-700"}`}
                        >
                          {s.pct}%
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </Card>
          </View>

          {/* Announcements */}
          <View aria-label="Recent academic announcements">
            <SectionHeader title="Announcements" />
            <View className="space-y-2.5">
              {recent.map((n) => {
                const c = n.courseId ? courseById[n.courseId] : undefined;
                return (
                  <View key={n.id}>
                    <Pressable
                      onPress={() => (c ? go("nxCourse", { courseId: c.id }) : undefined)}
                      disabled={!c}
                      className="flex w-full items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] enabled:hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View
                        className={`grid size-10 shrink-0 place-items-center rounded-xl ${n.important ? "bg-brand-50 text-brand-700" : "bg-slate-100 text-slate-600"}`}
                      >
                        {n.important ? (
                          <Siren className="size-[18px]" aria-hidden />
                        ) : (
                          <Megaphone className="size-[18px]" aria-hidden />
                        )}
                      </View>
                      <View className="min-w-0 flex-1">
                        <View className="flex items-center gap-2 text-[12px] text-slate-500">
                          <Text className="font-medium text-slate-600">
                            {c ? c.code : n.author}
                          </Text>
                          <Text aria-hidden>·</Text>
                          {n.date === TODAY ? "Today" : short(n.date)}
                        </View>
                        <Text className="mt-0.5 block text-[14.5px] leading-5 font-semibold text-slate-900">
                          {n.title}
                        </Text>
                        <Text className="mt-0.5 line-clamp-2 block text-[13px] leading-[18px] text-slate-500">
                          {n.body}
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      )}
    </NexusScreen>
  );
}
