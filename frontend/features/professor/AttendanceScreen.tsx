import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  CalendarOff,
  CheckCheck,
  CircleCheck,
  MapPin,
  Pencil,
  TriangleAlert,
  Users,
} from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { courseById, courses, rosters, sessionHistory, type AttendanceStatus } from "@/features/professor/data";
import { EmptyState, InitialsAvatar, ProgressBar, Segmented } from "@/features/professor/ui";
import { Pressable, Text, View } from "@/components/native";

export type AttendancePreset =
  | "default"
  | "loading"
  | "unmarked"
  | "saved"
  | "saveError"
  | "noSession"
  | "history";

type Marks = Record<string, AttendanceStatus | undefined>;

const statusMeta: Record<
  AttendanceStatus,
  { short: string; label: string; on: string; text: string; dot: string }
> = {
  present: {
    short: "P",
    label: "Present",
    on: "bg-emerald-600 text-white border-emerald-600",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  late: {
    short: "L",
    label: "Late",
    on: "bg-amber-500 text-white border-amber-500",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  absent: {
    short: "A",
    label: "Absent",
    on: "bg-red-600 text-white border-red-600",
    text: "text-red-700",
    dot: "bg-red-500",
  },
};

function sampleMarks(courseId: string, upTo: number): Marks {
  const marks: Marks = {};
  rosters[courseId].forEach((s, i) => {
    if (i >= upTo) return;
    marks[s.id] = i % 11 === 3 ? "absent" : i % 9 === 5 ? "late" : "present";
  });
  return marks;
}

export function AttendanceScreen({
  preset,
  initialCourse,
  unread,
  onModules,
  onNotifications,
}: {
  preset: AttendancePreset;
  initialCourse?: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const [courseId, setCourseId] = useState(
    preset === "noSession" ? "cs341" : (initialCourse ?? "cs205"),
  );
  const [tab, setTab] = useState<"record" | "history">(preset === "history" ? "history" : "record");
  const [marksByCourse, setMarksByCourse] = useState<Record<string, Marks>>(() => {
    const full = preset === "saved" || preset === "saveError";
    return {
      cs205: sampleMarks("cs205", full ? 999 : preset === "unmarked" ? 44 : 30),
      cs441: {},
    };
  });
  const [savedByCourse, setSavedByCourse] = useState<Record<string, boolean>>({
    cs205: preset === "saved",
  });
  const [showUnmarked, setShowUnmarked] = useState(preset === "unmarked");
  const [saveError, setSaveError] = useState(preset === "saveError");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(preset === "loading");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const course = courseById[courseId];
  const roster = rosters[courseId];
  const marks = marksByCourse[courseId] ?? {};
  const saved = savedByCourse[courseId] ?? false;
  const counts = { present: 0, late: 0, absent: 0 };
  roster.forEach((s) => {
    const m = marks[s.id];
    if (m) counts[m] += 1;
  });
  const unmarked = roster.length - counts.present - counts.late - counts.absent;
  const hasSession = Boolean(course.todaySession);

  function selectCourse(id: string) {
    setCourseId(id);
    setShowUnmarked(false);
    setSaveError(false);
    if (preset === "loading") return;
    setLoading(true);
    setTimeout(() => setLoading(false), 600);
  }

  function mark(studentId: string, status: AttendanceStatus) {
    setMarksByCourse((all) => ({ ...all, [courseId]: { ...all[courseId], [studentId]: status } }));
  }

  function markAllPresent() {
    setMarksByCourse((all) => {
      const next: Marks = { ...all[courseId] };
      roster.forEach((s) => (next[s.id] ??= "present"));
      return { ...all, [courseId]: next };
    });
  }

  function save() {
    if (unmarked > 0) {
      setShowUnmarked(true);
      return;
    }
    setShowUnmarked(false);
    setSaveError(false);
    setSaving(true);
    timer.current = setTimeout(() => {
      setSaving(false);
      setSavedByCourse((s) => ({ ...s, [courseId]: true }));
    }, 1100);
  }

  const showSaveBar = tab === "record" && hasSession && !loading && !saved;

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Attendance</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        {/* Course picker */}
        <View
          role="radiogroup"
          aria-label="Course"
          className="flex gap-2 overflow-x-auto px-5 pt-1 pb-1 [scrollbar-width:none]"
        >
          {courses.map((c) => {
            const on = c.id === courseId;
            return (
              <Pressable
                key={c.id}
                role="radio"
                aria-checked={on}
                onPress={() => selectCourse(c.id)}
                className={`flex shrink-0 flex-col items-start rounded-2xl border px-3.5 py-2 text-left transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"}`}
              >
                <View className="flex items-center gap-1.5 text-[14px] font-semibold">
                  {c.code}
                  {c.todaySession && (
                    <View
                      className={`size-1.5 rounded-full ${on ? "bg-accent-400" : "bg-emerald-500"}`}
                      aria-label="Class today"
                    />
                  )}
                </View>
                <Text className={`text-[11.5px] ${on ? "text-white/70" : "text-slate-500"}`}>
                  {c.enrolled} students
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="px-5 pt-4">
          <Segmented
            label="Attendance view"
            value={tab}
            onChange={setTab}
            options={[
              { id: "record", label: "Record" },
              { id: "history", label: "History" },
            ]}
          />
        </View>

        <View className="px-5 pt-4">
          {loading ? (
            <RosterSkeleton />
          ) : tab === "history" ? (
            <History courseId={courseId} />
          ) : !hasSession ? (
            <View className="rounded-2xl border border-slate-200 bg-white">
              <EmptyState
                icon={CalendarOff}
                title={`No ${course.code} class today`}
                action={
                  <Button
                    variant="secondary"
                    className="w-auto px-5"
                    onPress={() => setTab("history")}
                  >
                    Review attendance history
                  </Button>
                }
              >
                Next session: {course.nextSession}. You can record attendance once the session
                starts.
              </EmptyState>
            </View>
          ) : (
            <>
              {/* Session summary */}
              <View className="rounded-2xl border border-slate-200 bg-white p-4">
                <View className="flex items-center gap-1.5 text-[12.5px] text-slate-500">
                  <CalendarDays className="size-3.5" aria-hidden />
                  Mon 24 Nov · {course.todaySession?.replace("Today · ", "")}
                  <Text className="text-slate-300">·</Text>
                  <MapPin className="size-3.5" aria-hidden />
                  {course.room}
                </View>
                <Text className="mt-1 text-[16px] font-semibold text-slate-900">
                  {course.code} · {course.name}
                </Text>
                <View className="mt-3 grid grid-cols-4 gap-2">
                  {(["present", "late", "absent"] as const).map((k) => (
                    <View key={k} className="rounded-xl bg-slate-50 py-2 text-center">
                      <Text
                        className={`text-[18px] leading-6 font-bold tabular-nums ${statusMeta[k].text}`}
                      >
                        {counts[k]}
                      </Text>
                      <Text className="text-[11px] text-slate-500">
                        {statusMeta[k].short} · {statusMeta[k].label}
                      </Text>
                    </View>
                  ))}
                  <View
                    className={`rounded-xl py-2 text-center ${unmarked && showUnmarked ? "bg-red-50" : "bg-slate-50"}`}
                  >
                    <Text
                      className={`text-[18px] leading-6 font-bold tabular-nums ${unmarked ? "text-slate-900" : "text-slate-400"}`}
                    >
                      {unmarked}
                    </Text>
                    <Text className="text-[11px] text-slate-500">Unmarked</Text>
                  </View>
                </View>
              </View>

              <View className="mt-4 space-y-3 empty:hidden">
                {saved && (
                  <Alert
                    tone="success"
                    title="Attendance saved"
                    action={
                      <Pressable
                        onPress={() => setSavedByCourse((s) => ({ ...s, [courseId]: false }))}
                        className="flex items-center gap-1.5 rounded-md text-[13.5px] font-semibold text-emerald-800 underline-offset-4 hover:underline focus-visible:ring-4 focus-visible:ring-emerald-100 focus-visible:outline-none"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        Edit attendance
                      </Pressable>
                    }
                  >
                    Recorded for {roster.length} students on Mon 24 Nov. Students can see their
                    status now.
                  </Alert>
                )}
                {showUnmarked && unmarked > 0 && (
                  <Alert
                    tone="error"
                    title={`${unmarked} ${unmarked === 1 ? "student is" : "students are"} still unmarked`}
                  >
                    Mark every registered student before saving, or use “Mark remaining present”.
                  </Alert>
                )}
                {saveError && (
                  <Alert tone="error" title="Couldn’t save attendance">
                    Check your connection and try again. Your marks are kept on this device.
                  </Alert>
                )}
              </View>

              {!saved && (
                <View className="mt-4 flex items-center justify-between">
                  <Text className="text-[12.5px] text-slate-500">Tap P, L, or A</Text>
                  <Pressable
                    onPress={markAllPresent}
                    disabled={unmarked === 0}
                    className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300 disabled:hover:bg-transparent"
                  >
                    <CheckCheck className="size-4" aria-hidden />
                    {Object.keys(marks).length ? "Mark remaining present" : "Mark all present"}
                  </Pressable>
                </View>
              )}

              <View className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {roster.map((s) => {
                  const m = marks[s.id];
                  const flag = showUnmarked && !m;
                  return (
                    <View
                      key={s.id}
                      className={`flex items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 last:border-0 ${flag ? "bg-red-50/70" : ""}`}
                    >
                      <InitialsAvatar name={s.name} size={36} />
                      <View className="min-w-0 flex-1">
                        <Text className="truncate text-[14px] font-semibold text-slate-900">
                          {s.name}
                        </Text>
                        <Text className="text-[12px] text-slate-500 tabular-nums">
                          {s.id} ·{" "}
                          <Text className={s.attendance < 75 ? "font-semibold text-red-600" : ""}>
                            {s.attendance}%
                          </Text>
                        </Text>
                      </View>
                      {saved ? (
                        m && (
                          <Text
                            className={`rounded-md px-2 py-1 text-[12px] font-semibold ${statusMeta[m].on}`}
                          >
                            {statusMeta[m].label}
                          </Text>
                        )
                      ) : (
                        <View
                          role="radiogroup"
                          aria-label={`Attendance for ${s.name}`}
                          className="flex gap-1"
                        >
                          {(["present", "late", "absent"] as const).map((k) => {
                            const on = m === k;
                            return (
                              <Pressable
                                key={k}
                                role="radio"
                                aria-checked={on}
                                aria-label={statusMeta[k].label}
                                disabled={saving}
                                onPress={() => mark(s.id, k)}
                                className={`grid size-9 place-items-center rounded-lg border text-[13px] font-bold transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? statusMeta[k].on : flag ? "border-red-200 bg-white text-slate-500" : "border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:text-slate-600"}`}
                              >
                                {statusMeta[k].short}
                              </Pressable>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </>
          )}
        </View>
      </View>

      {showSaveBar && (
        <View className="shrink-0 border-t border-slate-200 bg-white px-5 py-3">
          <Button onPress={save} loading={saving} loadingText="Saving attendance…">
            {saveError
              ? "Try again"
              : unmarked
                ? `Save attendance · ${unmarked} unmarked`
                : "Save attendance"}
          </Button>
        </View>
      )}
    </View>
  );
}

function History({ courseId }: { courseId: string }) {
  const sessions = sessionHistory(courseId);
  const roster = rosters[courseId];
  const course = courseById[courseId];
  const avg = Math.round(
    (sessions.reduce((n, s) => n + s.present + s.late, 0) / (sessions.length * course.enrolled)) *
      100,
  );
  const atRisk = roster
    .filter((s) => s.attendance < 75)
    .sort((a, b) => a.attendance - b.attendance);
  return (
    <View className="space-y-5">
      <View className="grid grid-cols-3 gap-2.5">
        <Summary icon={CircleCheck} label="Avg attendance" value={`${avg}%`} />
        <Summary icon={CalendarDays} label="Sessions" value={sessions.length} />
        <Summary
          icon={TriangleAlert}
          label="Below 75%"
          value={atRisk.length}
          warn={atRisk.length > 0}
        />
      </View>

      <View aria-label="Recorded sessions">
        <Text className="mb-2 text-[15px] font-semibold text-slate-900">Recorded sessions</Text>
        <View className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {sessions.map((s) => (
            <View key={s.id} className="border-b border-slate-100 px-4 py-3 last:border-0">
              <View className="flex items-center justify-between text-[14px]">
                <Text className="font-semibold text-slate-900">{s.date}</Text>
                <Text className="text-[12.5px] text-slate-500 tabular-nums">
                  <Text className="font-semibold text-emerald-700">{s.present}</Text> P ·{" "}
                  <Text className="font-semibold text-amber-700">{s.late}</Text> L ·{" "}
                  <Text className="font-semibold text-red-700">{s.absent}</Text> A
                </Text>
              </View>
              <View className="mt-2">
                <ProgressBar
                  value={s.present + s.late}
                  max={course.enrolled}
                  color="bg-emerald-500"
                  label={`${s.date} attendance`}
                />
              </View>
            </View>
          ))}
        </View>
      </View>

      <View aria-label="Students below 75 percent attendance">
        <Text className="mb-2 text-[15px] font-semibold text-slate-900">Students below 75%</Text>
        {atRisk.length ? (
          <View className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {atRisk.map((s) => (
              <View
                key={s.id}
                className="flex items-center gap-3 border-b border-slate-100 px-3.5 py-2.5 last:border-0"
              >
                <InitialsAvatar name={s.name} size={36} />
                <View className="min-w-0 flex-1">
                  <Text className="truncate text-[14px] font-semibold text-slate-900">{s.name}</Text>
                  <Text className="text-[12px] text-slate-500 tabular-nums">{s.id}</Text>
                </View>
                <View className="rounded-md bg-red-50 px-2 py-1 text-[12.5px] font-semibold text-red-700 tabular-nums">
                  {s.attendance}%
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-[13.5px] text-slate-600">
            <Users className="size-5 text-emerald-600" aria-hidden />
            Every student in {course.code} is at or above 75% attendance.
          </View>
        )}
      </View>
    </View>
  );
}

function Summary({
  icon: Icon,
  label,
  value,
  warn,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  warn?: boolean;
}) {
  return (
    <View className="rounded-2xl border border-slate-200 bg-white p-3">
      <Icon className={`size-4 ${warn ? "text-red-600" : "text-slate-400"}`} aria-hidden />
      <Text
        className={`mt-2 text-[20px] leading-6 font-bold tabular-nums ${warn ? "text-red-600" : "text-slate-900"}`}
      >
        {value}
      </Text>
      <Text className="text-[11.5px] text-slate-500">{label}</Text>
    </View>
  );
}

function RosterSkeleton() {
  return (
    <View className="animate-pulse space-y-3" role="status" aria-label="Loading students">
      <View className="h-[132px] rounded-2xl border border-slate-200 bg-white" />
      <View className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {Array.from({ length: 6 }, (_, i) => (
          <View key={i} className="flex items-center gap-3 border-b border-slate-100 px-3.5 py-3">
            <View className="size-9 rounded-full bg-slate-200" />
            <View className="flex-1 space-y-1.5">
              <View className="h-3 w-32 rounded bg-slate-200" />
              <View className="h-2.5 w-20 rounded bg-slate-200" />
            </View>
            <View className="h-9 w-[116px] rounded-lg bg-slate-100" />
          </View>
        ))}
      </View>
    </View>
  );
}
