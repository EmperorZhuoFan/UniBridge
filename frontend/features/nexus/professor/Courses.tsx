import { useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileStack,
  Library,
  MapPin,
  Megaphone,
  Search,
  SearchX,
  Users,
} from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { TextField } from "@/components/Field";
import { ErrorState, InitialsAvatar, ProgressBar } from "@/components/ui";
import { courseById, courses, pendingReview, rosters } from "@/features/professor/data";
import {
  attendanceStats,
  courseAbout,
  courseAverage,
  creditHours,
  sessionsOf,
  subState,
  useNx,
} from "@/features/nexus/professor/store";
import { CourseTag, EmptyState, Frame, ListSkeleton, Metric, Pill, Stack, cardCls, useGate } from "@/features/nexus/professor/ui";
import { Pressable, Text, View } from "@/components/native";

export function CoursesScreen() {
  const { go, assignments, materials, preset } = useNx();
  const gate = useGate("coursesLoading", "coursesError");
  const list = preset === "coursesEmpty" ? [] : courses;
  return (
    <Frame title="Courses">
      <Stack>
        <Text className="text-[13.5px] leading-5 text-slate-500">
          Courses assigned to you this semester. Open one to manage its students, materials,
          assignments and attendance.
        </Text>
        {gate.loading ? (
          <ListSkeleton />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load your courses" onRetry={gate.retry} retrying={gate.retrying}>
            Check your connection and try again.
          </ErrorState>
        ) : list.length === 0 ? (
          <View className={cardCls}>
            <EmptyState icon={Library} title="No assigned courses">
              Courses appear here once the registrar assigns them to you.
            </EmptyState>
          </View>
        ) : (
          <View className="space-y-3">
            {list.map((c) => {
              const pending = assignments
                .filter((a) => a.courseId === c.id)
                .reduce((n, a) => n + pendingReview(a), 0);
              const files = materials.filter((m) => m.courseId === c.id).length;
              return (
                <View key={c.id}>
                  <View className={`${cardCls} relative overflow-hidden`}>
                    <View className={`absolute inset-y-0 left-0 w-1 ${c.accent}`} aria-hidden />
                    <Pressable
                      onPress={() => go({ v: "course", courseId: c.id })}
                      className="w-full p-4 pl-5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className="flex items-center justify-between gap-2">
                        <CourseTag id={c.id} />
                        {pending > 0 && <Pill tone="amber">{pending} to grade</Pill>}
                      </View>
                      <Text className="mt-2 block text-[16px] leading-5 font-semibold text-slate-900">{c.name}</Text>
                      <Text className="mt-0.5 block text-[12.5px] text-slate-500">{c.section} · {c.schedule}</Text>
                      <View className="mt-3 flex items-center gap-4 text-[12.5px] text-slate-600">
                        <View className="flex items-center gap-1.5">
                          <Users className="size-4 text-slate-400" aria-hidden />
                          {c.enrolled} students
                        </View>
                        <Text>{creditHours[c.id]} credit hours</Text>
                        <ChevronRight className="ml-auto size-4 text-slate-300" aria-hidden />
                      </View>
                    </Pressable>
                    <View className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 text-[12.5px] font-semibold text-brand-700">
                      {[
                        { l: `Materials · ${files}`, to: { v: "materials", courseId: c.id } as const },
                        { l: "Assignments", to: { v: "assigns", courseId: c.id } as const },
                        { l: "Attendance", to: { v: "attend", courseId: c.id } as const },
                      ].map((x) => (
                        <Pressable
                          key={x.l}
                          onPress={() => go(x.to)}
                          className="h-11 hover:bg-brand-50 focus-visible:bg-brand-50 focus-visible:outline-none"
                        >
                          {x.l}
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </Stack>
    </Frame>
  );
}

export function CourseScreen({ courseId }: { courseId: string }) {
  const { go, assignments, materials, announcements, sessions, preset } = useNx();
  const gate = useGate("courseLoading", "courseError");
  const c = courseById[courseId];
  const [q, setQ] = useState(preset === "rosterNoResults" ? "zzz" : "");

  const mine = assignments.filter((a) => a.courseId === courseId);
  const pending = mine.reduce((n, a) => n + pendingReview(a), 0);
  const sess = sessionsOf(sessions, courseId);
  const avgAtt = Math.round(
    rosters[courseId].reduce((n, s) => n + attendanceStats(sess, s.id).pct, 0) / rosters[courseId].length,
  );
  const roster = rosters[courseId].filter(
    (s) => !q.trim() || s.name.toLowerCase().includes(q.toLowerCase()) || s.id.includes(q.trim()),
  );

  const manage = [
    { l: "Materials", n: `${materials.filter((m) => m.courseId === courseId).length} files`, icon: FileStack, to: { v: "materials", courseId } as const },
    { l: "Assignments", n: pending ? `${pending} to grade` : `${mine.length} total`, icon: ClipboardList, to: { v: "assigns", courseId } as const },
    { l: "Attendance", n: `${avgAtt}% average`, icon: ClipboardCheck, to: { v: "attend", courseId } as const },
    { l: "Announcements", n: `${announcements.filter((a) => a.courseId === courseId).length} posted`, icon: Megaphone, to: { v: "news", courseId } as const },
  ];

  return (
    <Frame title={c.code}>
      <Stack>
        {gate.loading ? (
          <ListSkeleton rows={3} />
        ) : gate.errored ? (
          <ErrorState title="Couldn’t load this course" onRetry={gate.retry} retrying={gate.retrying}>
            The roster and records for {c.code} didn’t load.
          </ErrorState>
        ) : (
          <>
            <View className={`${cardCls} overflow-hidden`}>
              <View className={`h-1.5 ${c.accent}`} aria-hidden />
              <View className="p-4">
                <CourseTag id={c.id} />
                <Text className="mt-1.5 text-[19px] leading-6 font-bold tracking-tight text-slate-900">{c.name}</Text>
                <Text className="mt-2 text-[13.5px] leading-5 text-slate-600">{courseAbout[c.id]}</Text>
                <View className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 border-t border-slate-100 pt-3 text-[13px]">
                  {[
                    ["Section", c.section],
                    ["Credit hours", String(creditHours[c.id])],
                    ["Schedule", c.schedule],
                    ["Room", c.room],
                  ].map(([k, v]) => (
                    <View key={k}>
                      <View className="text-[12px] text-slate-400">{k}</View>
                      <View className="font-medium text-slate-800">{v}</View>
                    </View>
                  ))}
                </View>
                <View className="mt-3 flex items-center gap-2 text-[12.5px] text-slate-500">
                  <CalendarDays className="size-4 text-slate-400" aria-hidden />
                  Next class {c.nextSession}
                  <MapPin className="ml-1 size-4 text-slate-400" aria-hidden />
                  {c.room}
                </View>
              </View>
            </View>

            <View className="grid grid-cols-3 gap-3">
              <Metric label="Students" value={c.enrolled} />
              <Metric label="To grade" value={pending} tone={pending ? "text-amber-700" : undefined} />
              <Metric label="Attendance" value={`${avgAtt}%`} />
            </View>

            <View aria-label="Manage course">
              <SectionHeader title="Manage" />
              <View className="grid grid-cols-2 gap-3">
                {manage.map((m) => {
                  const Icon = m.icon;
                  return (
                    <Pressable
                      key={m.l}
                      onPress={() => go(m.to)}
                      className={`${cardCls} flex items-center gap-3 p-3.5 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                    >
                      <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                        <Icon className="size-5" aria-hidden />
                      </View>
                      <View className="min-w-0">
                        <Text className="block text-[14px] font-semibold text-slate-900">{m.l}</Text>
                        <Text className="block truncate text-[12px] text-slate-500">{m.n}</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View aria-label="Registered students">
              <SectionHeader title="Registered students" meta={String(c.enrolled)} />
              <TextField
                label="Search students"
                icon={Search}
                placeholder="Name or university ID"
                value={q}
                onChangeText={(text) => setQ(text)}
              />
              <View className={`${cardCls} mt-3`}>
                {roster.length === 0 ? (
                  <EmptyState icon={SearchX} title="No matching students">
                    Only students registered in {c.code} are listed. Try a different name or ID.
                  </EmptyState>
                ) : (
                  <View className="divide-y divide-slate-100">
                    {roster.map((s) => {
                      const att = attendanceStats(sess, s.id).pct;
                      return (
                        <View key={s.id}>
                          <Pressable
                            onPress={() => go({ v: "student", courseId, studentId: s.id })}
                            className="flex w-full items-center gap-3 px-3.5 py-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                          >
                            <InitialsAvatar name={s.name} size={40} />
                            <View className="min-w-0 flex-1">
                              <Text className="block truncate text-[14.5px] font-semibold text-slate-900">{s.name}</Text>
                              <Text className="block text-[12.5px] text-slate-500 tabular-nums">ID {s.id}</Text>
                            </View>
                            <Text className={`text-[12.5px] font-semibold tabular-nums ${att < 75 ? "text-red-600" : "text-slate-600"}`}>
                              {att}%
                            </Text>
                            <ChevronRight className="size-4 text-slate-300" aria-hidden />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            </View>
          </>
        )}
      </Stack>
    </Frame>
  );
}

const stateLabel = {
  graded: { t: "Graded", tone: "emerald" },
  toGrade: { t: "Submitted", tone: "sky" },
  missing: { t: "Not submitted", tone: "slate" },
} as const;

export function StudentRecordScreen({ courseId, studentId }: { courseId: string; studentId: string }) {
  const { go, assignments, sessions } = useNx();
  const c = courseById[courseId];
  const s = rosters[courseId].find((x) => x.id === studentId);
  if (!s)
    return (
      <Frame title="Student">
        <EmptyState icon={SearchX} title="Student not found">
          This student isn’t registered in a course you teach.
        </EmptyState>
      </Frame>
    );
  const sess = sessionsOf(sessions, courseId);
  const att = attendanceStats(sess, studentId);
  const avg = courseAverage(assignments, courseId, studentId);
  const mine = assignments.filter((a) => a.courseId === courseId);
  const recent = sess.slice(0, 6);
  const dot = { present: "bg-emerald-500", late: "bg-amber-500", absent: "bg-red-500" };

  return (
    <Frame title="Student record">
      <Stack>
        <View className={`${cardCls} flex items-center gap-3 p-4`}>
          <InitialsAvatar name={s.name} size={56} />
          <View className="min-w-0">
            <Text className="truncate text-[18px] font-bold tracking-tight text-slate-900">{s.name}</Text>
            <Text className="text-[13px] text-slate-500 tabular-nums">University ID {s.id}</Text>
            <View className="mt-1 flex items-center gap-2">
              <CourseTag id={courseId} />
              <Text className="truncate text-[12.5px] text-slate-500">{c.name}</Text>
            </View>
          </View>
        </View>
        <View className="grid grid-cols-3 gap-3">
          <Metric label="Attendance" value={`${att.pct}%`} tone={att.pct < 75 ? "text-red-600" : undefined} />
          <Metric label="Course average" value={avg === undefined ? "—" : `${avg}%`} />
          <Metric label="Absences" value={att.absent} />
        </View>

        <View aria-label="Attendance in this course">
          <SectionHeader title="Attendance" meta={`${att.held} sessions`} />
          <View className={`${cardCls} p-4`}>
            <ProgressBar value={att.present + att.late} max={att.held} label="Attendance" color={att.pct < 75 ? "bg-red-500" : "bg-emerald-500"} />
            <Text className="mt-2 text-[12.5px] text-slate-500">
              {att.present} present · {att.late} late · {att.absent} absent
            </Text>
            <View className="mt-3 flex flex-wrap gap-2">
              {recent.map((r) => (
                <View key={r.id} className="flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[12px] text-slate-600 ring-1 ring-slate-200 ring-inset">
                  <View className={`size-2 rounded-full ${dot[r.records[studentId]]}`} aria-hidden />
                  {r.label.replace(/^\w+ /, "")}
                  <Text className="sr-only"> {r.records[studentId]}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View aria-label="Assignments and grades">
          <SectionHeader title="Assignments & grades" />
          {mine.length === 0 ? (
            <View className={cardCls}>
              <EmptyState icon={ClipboardList} title="No assignments yet">
                Grades appear here once you publish assignments for {c.code}.
              </EmptyState>
            </View>
          ) : (
            <View className={`${cardCls} divide-y divide-slate-100`}>
              {mine.map((a) => {
                const st = subState(a, studentId);
                const sub = a.submissions.find((x) => x.studentId === studentId);
                const m = stateLabel[st];
                return (
                  <View key={a.id}>
                    <Pressable
                      disabled={!sub}
                      onPress={() => go({ v: "grade", id: a.id, studentId })}
                      className="flex w-full items-center gap-3 p-3.5 text-left enabled:hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className="min-w-0 flex-1">
                        <Text className="block truncate text-[14.5px] font-semibold text-slate-900">{a.title}</Text>
                        <Text className="block text-[12.5px] text-slate-500">
                          {sub ? `${sub.late ? "Late · " : ""}Submitted ${sub.submittedAt}` : a.status === "closed" ? "Closed without a submission" : `Due ${a.due}`}
                        </Text>
                      </View>
                      {sub?.grade !== undefined ? (
                        <Text className="text-[14px] font-semibold text-emerald-700 tabular-nums">
                          {sub.grade}/{a.points}
                        </Text>
                      ) : (
                        <Pill tone={m.tone}>{m.t}</Pill>
                      )}
                      {sub && <ChevronRight className="size-4 text-slate-300" aria-hidden />}
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </Stack>
    </Frame>
  );
}
