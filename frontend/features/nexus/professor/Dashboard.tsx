import {
  BookOpen,
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  Library,
  Users,
  type LucideIcon,
} from "@/components/icons";
import { SectionHeader } from "@/components/app";
import { semester } from "@/features/nexus/student/data";
import { ErrorState } from "@/components/ui";
import { Skeleton } from "@/components/PageLayout";
import {
  courseById,
  courses,
  pendingReview,
  professor,
  recentActivity,
  todaySchedule,
  totalStudents,
  upcoming,
} from "@/features/professor/data";
import { useNx } from "@/features/nexus/professor/store";
import { CourseTag, EmptyState, Frame, Metric, Stack, cardCls, useGate } from "@/features/nexus/professor/ui";
import { Pressable, Text, View } from "@/components/native";

const kindBar = {
  lecture: "bg-brand-500",
  office: "bg-teal-500",
  meeting: "bg-violet-500",
  deadline: "bg-amber-500",
};

export function Dashboard() {
  const { go, jump, assignments, preset } = useNx();
  const gate = useGate("dashLoading", "dashError");
  const empty = preset === "dashEmpty";

  const open = assignments.filter((a) => a.status === "open");
  const toReview = assignments
    .map((a) => ({ a, n: pendingReview(a) }))
    .filter((x) => x.n > 0)
    .sort((x, y) => Number(y.a.status === "open") - Number(x.a.status === "open") || y.n - x.n);
  const totalPending = toReview.reduce((n, x) => n + x.n, 0);

  const quick: { label: string; hint: string; icon: LucideIcon; onClick: () => void }[] = [
    { label: "Courses", hint: `${courses.length} assigned`, icon: Library, onClick: () => jump("courses") },
    { label: "Assignments", hint: `${open.length} open`, icon: ClipboardList, onClick: () => jump("assigns") },
    { label: "Attendance", hint: "Record today", icon: ClipboardCheck, onClick: () => jump("attend") },
    { label: "Grades", hint: `${totalPending} to grade`, icon: GraduationCap, onClick: () => jump("grades") },
  ];

  return (
    <Frame title="Academic System">
      {gate.loading ? (
        <View className="animate-pulse space-y-4" aria-busy aria-label="Loading">
          <Skeleton className="h-28 rounded-2xl" />
          <View className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </View>
          <Skeleton className="h-40 rounded-2xl" />
        </View>
      ) : gate.errored ? (
        <ErrorState title="Couldn’t load the Academic System" onRetry={gate.retry} retrying={gate.retrying}>
          We couldn’t reach the academic system. Your courses and records are safe.
        </ErrorState>
      ) : empty ? (
        <View className={cardCls}>
          <EmptyState icon={BookOpen} title="No courses assigned yet">
            Courses appear here once the registrar assigns them to you for {semester.name}. Contact
            your department if you expect to see one.
          </EmptyState>
        </View>
      ) : (
        <Stack>
          <View className="rounded-2xl bg-brand-800 p-4 text-white">
            <Text className="text-[13px] text-brand-200">Good morning</Text>
            <Text className="text-[21px] leading-7 font-bold tracking-tight">
              {professor.title} {professor.lastName}
            </Text>
            <Text className="mt-1 text-[13.5px] text-brand-100">
              {semester.name} · Week {semester.week} of {semester.weeks}
            </Text>
            <Text className="mt-3 text-[13.5px] leading-5 text-white/85">
              {totalPending
                ? `${totalPending} submissions are waiting for your review across ${toReview.length} assignments.`
                : "You’re all caught up on grading."}
            </Text>
          </View>

          <View className="grid grid-cols-3 gap-3">
            <Metric label="Courses" value={courses.length} />
            <Metric label="Students" value={totalStudents} />
            <Metric label="To grade" value={totalPending} tone={totalPending ? "text-amber-700" : undefined} />
          </View>

          <View aria-label="Quick access">
            <SectionHeader title="Quick access" />
            <View className="grid grid-cols-2 gap-3">
              {quick.map((q) => {
                const Icon = q.icon;
                return (
                  <Pressable
                    key={q.label}
                    onPress={q.onClick}
                    className={`${cardCls} flex items-center gap-3 p-3.5 text-left transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                  >
                    <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon className="size-5" aria-hidden />
                    </View>
                    <View className="min-w-0">
                      <Text className="block text-[14px] font-semibold text-slate-900">{q.label}</Text>
                      <Text className="block truncate text-[12px] text-slate-500">{q.hint}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View aria-label="Pending submissions">
            <SectionHeader
              title="Pending submissions"
              action={
                <Pressable onPress={() => jump("grades")} className="text-[13px] font-semibold text-brand-700">
                  Gradebook
                </Pressable>
              }
            />
            <View className={`${cardCls} divide-y divide-slate-100`}>
              {toReview.slice(0, 4).map(({ a, n }) => (
                <View key={a.id}>
                  <Pressable
                    onPress={() => go({ v: "assign", id: a.id })}
                    className="flex w-full items-center gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <View className="min-w-0 flex-1">
                      <View className="flex items-center gap-2">
                        <CourseTag id={a.courseId} />
                        <Text className="truncate text-[12px] text-slate-500">{a.type}</Text>
                      </View>
                      <Text className="mt-1 block truncate text-[14.5px] font-semibold text-slate-900">{a.title}</Text>
                      <Text className="block text-[12.5px] text-slate-500">{a.due}</Text>
                    </View>
                    <View className="grid h-8 min-w-8 place-items-center rounded-full bg-amber-50 px-2 text-[13px] font-semibold text-amber-800 ring-1 ring-amber-200 ring-inset">
                      {n}
                    </View>
                    <ChevronRight className="size-4 text-slate-300" aria-hidden />
                  </Pressable>
                </View>
              ))}
              {toReview.length === 0 && (
                <View>
                  <EmptyState icon={FileCheck2} title="Nothing to review">
                    New submissions will show up here.
                  </EmptyState>
                </View>
              )}
            </View>
          </View>

          <View aria-label="My courses">
            <SectionHeader
              title="My courses"
              action={
                <Pressable onPress={() => jump("courses")} className="text-[13px] font-semibold text-brand-700">
                  See all
                </Pressable>
              }
            />
            <View className="space-y-2.5">
              {courses.map((c) => (
                <View key={c.id}>
                  <Pressable
                    onPress={() => go({ v: "course", courseId: c.id })}
                    className={`${cardCls} relative flex w-full items-center gap-3 overflow-hidden p-3.5 pl-4.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}
                  >
                    <View className={`absolute inset-y-0 left-0 w-1 ${c.accent}`} aria-hidden />
                    <View className="min-w-0 flex-1">
                      <CourseTag id={c.id} />
                      <Text className="mt-1 block truncate text-[14.5px] font-semibold text-slate-900">{c.name}</Text>
                      <Text className="block truncate text-[12.5px] text-slate-500">{c.schedule}</Text>
                    </View>
                    <View className="flex items-center gap-1 text-[12.5px] text-slate-500">
                      <Users className="size-4" aria-hidden />
                      {c.enrolled}
                    </View>
                  </Pressable>
                </View>
              ))}
            </View>
          </View>

          <View aria-label="Upcoming classes and activities">
            <SectionHeader title="Upcoming" />
            <View className={`${cardCls} divide-y divide-slate-100`}>
              {[...todaySchedule.slice(0, 3), ...upcoming].map((s) => (
                <View key={s.id} className="flex items-center gap-3 p-3.5">
                  <View className="w-12 shrink-0 text-right">
                    <Text className="text-[14px] font-semibold text-slate-900 tabular-nums">{s.time}</Text>
                    <Text className="text-[11px] text-slate-400">{s.end}</Text>
                  </View>
                  <View className={`h-9 w-1 shrink-0 rounded-full ${kindBar[s.kind]}`} aria-hidden />
                  <View className="min-w-0 flex-1">
                    <Text className="truncate text-[14px] font-semibold text-slate-900">{s.title}</Text>
                    <Text className="truncate text-[12.5px] text-slate-500">{s.detail}</Text>
                  </View>
                  {s.kind === "deadline" && <CalendarClock className="size-4 text-amber-600" aria-hidden />}
                </View>
              ))}
            </View>
          </View>

          <View aria-label="Recent activity">
            <SectionHeader title="Recent activity" />
            <View className={`${cardCls} divide-y divide-slate-100`}>
              {recentActivity.map((r) => (
                <View key={r.id} className="p-3.5">
                  <Text className="text-[13.5px] leading-5 text-slate-700">
                    <Text className="font-semibold text-slate-900">{r.who}</Text> {r.text}
                  </Text>
                  <Text className="mt-0.5 text-[12px] text-slate-400">{r.time}</Text>
                </View>
              ))}
            </View>
          </View>
          <Text className="text-center text-[12px] text-slate-400">
            You can manage only the {courses.length} courses assigned to you. {courseById.cs341.code} to {courseById.cs499.code}.
          </Text>
        </Stack>
      )}
    </Frame>
  );
}
