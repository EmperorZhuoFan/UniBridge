import { useEffect, useRef, useState } from "react";
import {
  CalendarOff,
  CheckCheck,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Pencil,
  TriangleAlert,
  Users,
} from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Skeleton } from "@/components/PageLayout";
import { ErrorState, InitialsAvatar, ProgressBar, Segmented } from "@/components/ui";
import { TODAY, withWeekday } from "@/features/command/student/date";
import type { AttendanceStatus } from "@/features/professor/data";
import { courseById, courses, rosters } from "@/features/professor/data";
import { attendanceStats, sessionsOf, useNx, type NxSession } from "@/features/nexus/professor/store";
import { CourseChips, CourseTag, EmptyState, Frame, Metric, Stack, cardCls, useGate } from "@/features/nexus/professor/ui";
import { Pressable, Text, View } from "@/components/native";

const meta: Record<AttendanceStatus, { short: string; label: string; on: string; dot: string }> = {
  present: { short: "P", label: "Present", on: "border-emerald-600 bg-emerald-600 text-white", dot: "bg-emerald-500" },
  late: { short: "L", label: "Late", on: "border-amber-500 bg-amber-500 text-white", dot: "bg-amber-500" },
  absent: { short: "A", label: "Absent", on: "border-red-600 bg-red-600 text-white", dot: "bg-red-500" },
};
type Tab = "record" | "history" | "summary";
type Marks = Record<string, AttendanceStatus | undefined>;

export function AttendanceScreen({ courseId, tab }: { courseId?: string; tab?: Tab }) {
  const { preset } = useNx();
  const [course, setCourse] = useState(courseId ?? "cs205");
  const initialTab: Tab = tab ?? (preset === "attHistory" ? "history" : preset === "attSummary" ? "summary" : "record");
  return <Inner key={course} course={course} locked={Boolean(courseId)} initialTab={initialTab} setCourse={setCourse} />;
}

function Inner({
  course,
  locked,
  initialTab,
  setCourse,
}: {
  course: string;
  locked: boolean;
  initialTab: Tab;
  setCourse: (id: string) => void;
}) {
  const { sessions, saveSession, toast, preset, go } = useNx();
  const gate = useGate("attLoading", "attError");
  const c = courseById[course];
  const roster = rosters[course];
  const all = sessionsOf(sessions, course);
  const today = all.find((s) => s.iso === TODAY);

  const [tab, setTab] = useState<Tab>(initialTab);
  const [editId, setEditId] = useState<string>();
  const [makeup, setMakeup] = useState(false);
  const [marks, setMarks] = useState<Marks>(() =>
    today
      ? { ...today.records }
      : preset === "attUnmarked" || preset === "attSaveError"
        ? Object.fromEntries(roster.slice(0, preset === "attUnmarked" ? 6 : roster.length).map((s, i) => [s.id, i % 9 === 4 ? "absent" : i % 7 === 2 ? "late" : "present"]))
        : {},
  );
  const [saved, setSaved] = useState(Boolean(today) && preset !== "attUnmarked");
  const [showUnmarked, setShowUnmarked] = useState(preset === "attUnmarked");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const failOnce = useRef(preset === "attSaveError");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const editing = editId ? all.find((s) => s.id === editId) : undefined;
  const hasClass = Boolean(c.todaySession) || Boolean(today) || makeup || Boolean(editing);
  const unmarked = roster.filter((s) => !marks[s.id]);
  const count = (st: AttendanceStatus) => roster.filter((s) => marks[s.id] === st).length;

  function startEdit(s: NxSession) {
    setEditId(s.id);
    setMarks({ ...s.records });
    setSaved(false);
    setShowUnmarked(false);
    setTab("record");
  }

  function save() {
    if (unmarked.length) {
      setShowUnmarked(true);
      return;
    }
    setBusy(true);
    setFailed(false);
    timer.current = setTimeout(() => {
      if (failOnce.current) {
        failOnce.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
      saveSession(course, marks as Record<string, AttendanceStatus>, editing?.id ?? today?.id);
      setBusy(false);
      setSaved(true);
      setEditId(undefined);
      toast(`Attendance saved · ${c.code}`);
    }, 1000);
  }

  const showFooter = tab === "record" && !gate.loading && !gate.errored && hasClass && !saved;

  return (
    <Frame
      title={`${c.code} attendance`}
      footer={
        showFooter && (
          <Button loading={busy} loadingText="Saving…" icon={<ClipboardCheck className="size-[18px]" aria-hidden />} onPress={save}>
            {failed ? "Try again" : editing ? "Update attendance" : "Save attendance"}
          </Button>
        )
      }
    >
      <Stack>
        {!locked && <CourseChips all={false} value={course} onChange={setCourse} />}
        {locked && (
          <View className="flex items-center gap-2">
            <CourseTag id={course} />
            <Text className="truncate text-[13.5px] font-medium text-slate-700">{c.name}</Text>
          </View>
        )}
        <Segmented
          label="Attendance view"
          value={tab}
          onChange={setTab}
          options={[
            { id: "record", label: "Record" },
            { id: "history", label: "History", count: all.length },
            { id: "summary", label: "Summary" },
          ]}
        />

        {gate.loading ? (
          <View className="animate-pulse space-y-2.5" aria-busy aria-label="Loading roster">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </View>
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load the roster" onRetry={gate.retry} retrying={gate.retrying}>
            We couldn’t fetch the students registered in {c.code}.
          </ErrorState>
        ) : tab === "record" ? (
          !hasClass ? (
            <View className={cardCls}>
              <EmptyState
                icon={CalendarOff}
                title="No class today"
                action={<Button variant="secondary" className="h-11" onPress={() => setMakeup(true)}>Record a make-up session</Button>}
              >
                {c.code} meets {c.schedule}. Next class: {c.nextSession}.
              </EmptyState>
            </View>
          ) : saved ? (
            <View className="space-y-3">
              <Alert tone="success" title="Attendance saved">
                {c.code} · {withWeekday(TODAY)}. {count("present")} present, {count("late")} late, {count("absent")} absent.
              </Alert>
              <Button variant="secondary" icon={<Pencil className="size-4" aria-hidden />} onPress={() => setSaved(false)}>
                Edit attendance
              </Button>
            </View>
          ) : (
            <>
              <View className={`${cardCls} p-3.5`}>
                <View className="flex items-center justify-between gap-2">
                  <View>
                    <Text className="text-[14.5px] font-semibold text-slate-900">{editing ? editing.label : `${withWeekday(TODAY)}${makeup ? " · Make-up" : ""}`}</Text>
                    <Text className="text-[12.5px] text-slate-500">{c.todaySession ?? c.schedule} · {c.room}</Text>
                  </View>
                  <Pressable
                    onPress={() => setMarks(Object.fromEntries(roster.map((s) => [s.id, "present" as const])))}
                    className="flex h-9 items-center gap-1.5 rounded-lg bg-brand-50 px-3 text-[13px] font-semibold text-brand-700 hover:bg-brand-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <CheckCheck className="size-4" aria-hidden />
                    All present
                  </Pressable>
                </View>
                <View className="mt-3 grid grid-cols-3 gap-2 text-center text-[12px]">
                  {(["present", "late", "absent"] as const).map((st) => (
                    <View key={st} className="rounded-lg bg-slate-50 py-1.5 text-slate-600">
                      <Text className="block text-[16px] font-bold text-slate-900 tabular-nums">{count(st)}</Text>
                      {meta[st].label}
                    </View>
                  ))}
                </View>
              </View>
              {(showUnmarked && unmarked.length > 0) && (
                <Alert tone="warning" title={`${unmarked.length} ${unmarked.length === 1 ? "student isn’t" : "students aren’t"} marked`}>
                  Mark everyone as present, late or absent before saving.
                </Alert>
              )}
              {failed && (
                <Alert tone="error" title="Attendance wasn’t saved">
                  We couldn’t reach the server. Your marks are still here. Try again.
                </Alert>
              )}
              <View className={`${cardCls} divide-y divide-slate-100`}>
                {roster.map((s) => {
                  const miss = showUnmarked && !marks[s.id];
                  return (
                    <View key={s.id} className={`flex items-center gap-3 px-3.5 py-2.5 ${miss ? "bg-red-50/60" : ""}`}>
                      <InitialsAvatar name={s.name} size={36} />
                      <View className="min-w-0 flex-1">
                        <Text className="truncate text-[14px] font-semibold text-slate-900">{s.name}</Text>
                        <Text className="text-[12px] text-slate-500 tabular-nums">{miss ? <Text className="text-red-600">Not marked</Text> : `ID ${s.id}`}</Text>
                      </View>
                      <View role="group" aria-label={`Attendance for ${s.name}`} className="flex gap-1">
                        {(["present", "late", "absent"] as const).map((st) => (
                          <Pressable
                            key={st}
                            aria-selected={marks[s.id] === st}
                            aria-label={meta[st].label}
                            disabled={busy}
                            onPress={() => setMarks((m) => ({ ...m, [s.id]: st }))}
                            className={`grid size-10 place-items-center rounded-lg border text-[13px] font-bold transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${marks[s.id] === st ? meta[st].on : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"}`}
                          >
                            {meta[st].short}
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  );
                })}
              </View>
            </>
          )
        ) : tab === "history" ? (
          <History sessions={all} total={roster.length} onEdit={startEdit} />
        ) : (
          <Summary courseId={course} sessions={all} onStudent={(studentId) => go({ v: "student", courseId: course, studentId })} />
        )}
      </Stack>
    </Frame>
  );
}

function History({ sessions, total, onEdit }: { sessions: NxSession[]; total: number; onEdit: (s: NxSession) => void }) {
  const [open, setOpen] = useState<string>();
  if (sessions.length === 0)
    return (
      <View className={cardCls}>
        <EmptyState icon={ClipboardCheck} title="No sessions recorded">Saved attendance sessions are listed here.</EmptyState>
      </View>
    );
  return (
    <View className="space-y-2.5">
      {sessions.map((s) => {
        const vals = Object.values(s.records);
        const late = vals.filter((v) => v === "late").length;
        const absent = vals.filter((v) => v === "absent").length;
        const present = vals.length - late - absent;
        const isOpen = open === s.id;
        const roster = rosters[s.courseId];
        return (
          <View key={s.id} className={`${cardCls} overflow-hidden`}>
            <Pressable
              aria-expanded={isOpen}
              onPress={() => setOpen(isOpen ? undefined : s.id)}
              className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <View className="min-w-0 flex-1">
                <Text className="block text-[14.5px] font-semibold text-slate-900">{s.label}</Text>
                <Text className="mt-0.5 block text-[12.5px] text-slate-500">{present} present · {late} late · {absent} absent</Text>
                <View className="mt-2 block"><ProgressBar value={present + late} max={total} label={`${s.label} attendance`} color="bg-emerald-500" /></View>
              </View>
              <Text className="text-[14px] font-semibold text-slate-700 tabular-nums">{Math.round(((present + late) / total) * 100)}%</Text>
              <ChevronDown className={`size-4 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden />
            </Pressable>
            {isOpen && (
              <View className="border-t border-slate-100 p-3.5">
                {absent + late === 0 ? (
                  <Text className="text-[13px] text-slate-500">Everyone attended on time.</Text>
                ) : (
                  <View className="space-y-1.5">
                    {roster.filter((st) => s.records[st.id] !== "present").map((st) => (
                      <View key={st.id} className="flex items-center gap-2 text-[13px] text-slate-700">
                        <View className={`size-2 rounded-full ${meta[s.records[st.id] ?? "absent"].dot}`} aria-hidden />
                        <View className="min-w-0 flex-1 truncate">{st.name}</View>
                        <Text className="text-slate-500">{meta[s.records[st.id] ?? "absent"].label}</Text>
                      </View>
                    ))}
                  </View>
                )}
                <Button variant="secondary" className="mt-3 h-11" icon={<Pencil className="size-4" aria-hidden />} onPress={() => onEdit(s)}>
                  Edit this session
                </Button>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

function Summary({ courseId, sessions, onStudent }: { courseId: string; sessions: NxSession[]; onStudent: (id: string) => void }) {
  const roster = rosters[courseId];
  const stats = roster.map((s) => ({ s, ...attendanceStats(sessions, s.id) }));
  const avg = stats.length ? Math.round(stats.reduce((n, x) => n + x.pct, 0) / stats.length) : 0;
  const risk = stats.filter((x) => x.pct < 75).sort((a, b) => a.pct - b.pct);
  const totals = stats.reduce((t, x) => ({ p: t.p + x.present, l: t.l + x.late, a: t.a + x.absent }), { p: 0, l: 0, a: 0 });
  const sum = totals.p + totals.l + totals.a || 1;
  return (
    <>
      <View className="grid grid-cols-3 gap-3">
        <Metric label="Sessions held" value={sessions.length} />
        <Metric label="Average" value={`${avg}%`} />
        <Metric label="Below 75%" value={risk.length} tone={risk.length ? "text-red-600" : undefined} />
      </View>
      <View className={`${cardCls} p-4`} aria-label="Distribution">
        <View className="flex h-2.5 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${totals.p} present, ${totals.l} late, ${totals.a} absent`}>
          <Text className="bg-emerald-500" style={{ width: `${(totals.p / sum) * 100}%` }} />
          <Text className="bg-amber-400" style={{ width: `${(totals.l / sum) * 100}%` }} />
          <Text className="bg-red-500" style={{ width: `${(totals.a / sum) * 100}%` }} />
        </View>
        <View className="mt-2 flex flex-wrap gap-x-4 text-[12.5px] text-slate-500">
          <Text>{totals.p} present</Text><Text>{totals.l} late</Text><Text>{totals.a} absent</Text>
        </View>
      </View>
      <View aria-label="Students to follow up">
        <SectionHeader title="Needs follow-up" meta={String(risk.length)} />
        {risk.length === 0 ? (
          <View className={cardCls}>
            <EmptyState icon={CheckCircle2} title="Everyone is above 75%">No attendance concerns in this course.</EmptyState>
          </View>
        ) : (
          <View className={`${cardCls} divide-y divide-slate-100`}>
            {risk.map((x) => (
              <View key={x.s.id}>
                <Pressable onPress={() => onStudent(x.s.id)} className="flex w-full items-center gap-3 px-3.5 py-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                  <InitialsAvatar name={x.s.name} size={36} />
                  <View className="min-w-0 flex-1">
                    <Text className="block truncate text-[14px] font-semibold text-slate-900">{x.s.name}</Text>
                    <Text className="block text-[12px] text-slate-500">{x.absent} absent · {x.late} late</Text>
                  </View>
                  <View className="flex items-center gap-1 text-[13.5px] font-semibold text-red-600 tabular-nums">
                    <TriangleAlert className="size-4" aria-hidden />{x.pct}%
                  </View>
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
      <View className="flex items-center gap-1.5 text-[12px] text-slate-400"><Users className="size-3.5" aria-hidden />{roster.length} registered students · {courses.length} assigned courses</View>
    </>
  );
}
