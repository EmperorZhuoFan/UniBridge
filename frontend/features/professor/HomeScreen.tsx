import { useEffect, useState } from "react";
import {
  ChevronRight,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileUp,
  Inbox,
  MapPin,
  Users,
  type LucideIcon,
} from "@/components/icons";
import { Avatar, Card, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { TextLink } from "@/components/Button";
import {
  courseById,
  courses,
  pendingReview,
  professor,
  recentActivity,
  todaySchedule,
  totalStudents,
  upcoming,
  type Activity,
  type Assignment,
  type ScheduleItem,
} from "@/features/professor/data";
import { CourseCode, EmptyState, ErrorState, ProgressBar } from "@/features/professor/ui";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export type ProfHomePreset = "default" | "boot" | "loading" | "error" | "emptyReview" | "modules";

const kindStyle: Record<ScheduleItem["kind"], string> = {
  lecture: "bg-brand-600",
  office: "bg-teal-500",
  meeting: "bg-slate-400",
  deadline: "bg-rose-500",
};

const activityIcon: Record<Activity["kind"], { icon: LucideIcon; tint: string }> = {
  submission: { icon: FileCheck2, tint: "bg-emerald-50 text-emerald-700" },
  attendance: { icon: ClipboardCheck, tint: "bg-sky-50 text-sky-700" },
  grades: { icon: ClipboardCheck, tint: "bg-brand-50 text-brand-700" },
  material: { icon: FileUp, tint: "bg-violet-50 text-violet-700" },
};

export function ProfessorHomeScreen({
  preset,
  unread,
  assignments,
  onProfile,
  onModules,
  onNotifications,
  onOpenAssignment,
  onOpenCourse,
  onAllAssignments,
  onAllCourses,
  onTakeAttendance,
}: {
  preset: ProfHomePreset;
  unread: number;
  assignments: Assignment[];
  onProfile: () => void;
  onModules: () => void;
  onNotifications: () => void;
  onOpenAssignment: (id: string) => void;
  onOpenCourse: (id: string) => void;
  onAllAssignments: () => void;
  onAllCourses: () => void;
  onTakeAttendance: (courseId: string) => void;
}) {
  const { user } = useSession();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" || preset === "boot" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (preset !== "boot") return;
    const t = setTimeout(() => setState("ready"), 1100);
    return () => clearTimeout(t);
  }, [preset]);

  const toReview =
    preset === "emptyReview"
      ? []
      : assignments
          .filter((a) => pendingReview(a) > 0)
          .sort((a, b) => pendingReview(b) - pendingReview(a));
  const totalPending = toReview.reduce((n, a) => n + pendingReview(a), 0);

  function retry() {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      setState("ready");
    }, 1200);
  }

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Pressable
          onPress={onProfile}
          aria-label="Open profile"
          className="flex min-w-0 items-center gap-3 rounded-full text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <Avatar src={user?.profilePhoto ? { uri: user.profilePhoto } : undefined} size={44} />
          <View className="min-w-0">
            <Text className="block text-[13px] text-slate-500">Good morning,</Text>
            <Text className="block truncate text-[18px] leading-6 font-bold tracking-tight text-slate-900">
              {user?.fullName ?? professor.fullName}
            </Text>
          </View>
        </Pressable>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-6 [scrollbar-width:none]">
        {state === "loading" ? (
          <ProfHomeSkeleton />
        ) : state === "error" ? (
          <View className="pt-6">
            <ErrorState title="Couldn’t load your dashboard" onRetry={retry} retrying={retrying}>
              We couldn’t reach the university servers. Check your connection and try again.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            {/* Today summary */}
            <View aria-label="Today at a glance">
              <View className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-5 text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)]">
                <View
                  aria-hidden
                  className="absolute -top-16 -right-12 size-48 rounded-full border-[18px] border-white/[0.06]"
                />
                <View className="relative flex items-center justify-between">
                  <Text className="text-[13px] font-medium text-white/70">Monday, 24 November</Text>
                  <View className="rounded-full bg-accent-400 px-2.5 py-1 text-[11.5px] font-semibold text-brand-950">
                    Next in 30 min
                  </View>
                </View>
                <Text className="relative mt-3 text-[20px] leading-7 font-bold tracking-tight">
                  CS 205 · Data Structures
                </Text>
                <View className="relative mt-1 flex items-center gap-3 text-[13px] text-white/75">
                  <View className="flex items-center gap-1">
                    <Clock className="size-3.5" aria-hidden />
                    9:00–10:15 AM
                  </View>
                  <View className="flex items-center gap-1">
                    <MapPin className="size-3.5" aria-hidden />
                    Room C-118
                  </View>
                </View>
                <Pressable
                  onPress={() => onTakeAttendance("cs205")}
                  className="relative mt-4 flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[14px] font-semibold text-brand-900 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-white/40 focus-visible:outline-none"
                >
                  <ClipboardCheck className="size-4" aria-hidden />
                  Take attendance
                </Pressable>
                <View className="relative mt-5 grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-4">
                  <Stat label="Courses" value={courses.length} />
                  <Stat label="Students" value={totalStudents} />
                  <Stat label="To review" value={totalPending} highlight={totalPending > 0} />
                </View>
              </View>
            </View>

            {/* Needs review */}
            <View aria-label="Submissions needing review">
              <SectionHeader
                title="Needs review"
                meta={totalPending ? `${totalPending} submissions` : undefined}
                action={
                  toReview.length ? (
                    <TextLink onPress={onAllAssignments}>See all</TextLink>
                  ) : undefined
                }
              />
              {toReview.length ? (
                <View className="space-y-2.5">
                  {toReview.slice(0, 3).map((a) => {
                    const c = courseById[a.courseId];
                    const pending = pendingReview(a);
                    const graded = a.submissions.length - pending;
                    return (
                      <View key={a.id}>
                        <Pressable
                          onPress={() => onOpenAssignment(a.id)}
                          className="w-full rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                        >
                          <View className="flex items-start gap-3">
                            <View className="min-w-0 flex-1">
                              <View className="flex items-center gap-2 text-[12px] text-slate-500">
                                <CourseCode course={c} />
                                {a.type}
                              </View>
                              <Text className="mt-1.5 truncate text-[15px] font-semibold text-slate-900">
                                {a.title}
                              </Text>
                            </View>
                            <View className="shrink-0 rounded-lg bg-rose-50 px-2 py-1 text-center">
                              <Text className="block text-[17px] leading-5 font-bold text-rose-700">
                                {pending}
                              </Text>
                              <Text className="block text-[10.5px] font-medium text-rose-600">
                                to review
                              </Text>
                            </View>
                          </View>
                          <View className="mt-3">
                            <ProgressBar
                              value={graded}
                              max={a.submissions.length}
                              label={`${a.title} grading progress`}
                            />
                            <View className="mt-1.5 flex justify-between text-[12px] text-slate-500">
                              <Text>
                                {graded} of {a.submissions.length} graded
                              </Text>
                              <Text
                                className={
                                  a.status === "closed" ? "font-medium text-slate-600" : ""
                                }
                              >
                                {a.status === "closed" ? "Closed" : `Due ${a.due}`}
                              </Text>
                            </View>
                          </View>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <Card>
                  <EmptyState icon={Inbox} title="You’re all caught up">
                    No submissions are waiting for review. New ones will appear here.
                  </EmptyState>
                </Card>
              )}
            </View>

            {/* Schedule */}
            <View aria-label="Upcoming classes and activities">
              <SectionHeader title="Today’s schedule" meta={`${todaySchedule.length} activities`} />
              <Card className="p-1.5">
                <View>
                  {todaySchedule.map((s) => (
                    <ScheduleRow key={s.id} item={s} />
                  ))}
                </View>
                <Text className="px-3 pt-2 pb-1 text-[11.5px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                  Tomorrow
                </Text>
                <View>
                  {upcoming.map((s) => (
                    <ScheduleRow key={s.id} item={s} />
                  ))}
                </View>
              </Card>
            </View>

            {/* Courses */}
            <View aria-label="My courses">
              <SectionHeader
                title="My courses"
                meta="Fall 2025"
                action={<TextLink onPress={onAllCourses}>See all</TextLink>}
              />
              <View className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none]">
                {courses.map((c) => (
                  <View key={c.id} className="snap-start">
                    <Pressable
                      onPress={() => onOpenCourse(c.id)}
                      className="relative flex h-[136px] w-[164px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View
                        className={`absolute inset-x-0 top-0 h-1 ${c.accent}`}
                        aria-hidden
                      />
                      <CourseCode course={c} />
                      <Text className="mt-2 line-clamp-2 text-[14.5px] leading-5 font-semibold text-slate-900">
                        {c.name}
                      </Text>
                      <View className="mt-auto flex items-center gap-1.5 text-[12.5px] text-slate-500">
                        <Users className="size-3.5" aria-hidden />
                        {c.enrolled} students
                      </View>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>

            {/* Activity */}
            <View aria-label="Recent academic activity">
              <SectionHeader title="Recent activity" />
              <Card className="divide-y divide-slate-100">
                {recentActivity.map((a) => {
                  const s = activityIcon[a.kind];
                  const Icon = s.icon;
                  return (
                    <View key={a.id} className="flex items-center gap-3 p-3.5">
                      <View
                        className={`grid size-9 shrink-0 place-items-center rounded-full ${s.tint}`}
                      >
                        <Icon className="size-4" aria-hidden />
                      </View>
                      <View className="min-w-0 flex-1 text-[13.5px] leading-5 text-slate-600">
                        <Text className="font-semibold text-slate-900">{a.who}</Text> {a.text}
                      </View>
                      <View className="shrink-0 text-[12px] text-slate-400">{a.time}</View>
                    </View>
                  );
                })}
              </Card>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <View className="px-2 text-center first:pl-0 last:pr-0">
      <View
        className={`text-[22px] leading-7 font-bold tracking-tight ${highlight ? "text-accent-300" : ""}`}
      >
        {value}
      </View>
      <View className="text-[12px] text-white/60">{label}</View>
    </View>
  );
}

function ScheduleRow({ item }: { item: ScheduleItem }) {
  return (
    <View
      className={`flex items-center gap-3 rounded-xl px-2.5 py-2.5 ${item.status === "next" ? "bg-brand-50/70" : ""}`}
    >
      <View className="w-12 shrink-0 text-right">
        <Text className="text-[14px] font-semibold text-slate-900 tabular-nums">{item.time}</Text>
        <Text className="text-[11px] text-slate-400">{item.end}</Text>
      </View>
      <View
        className={`h-9 w-1 shrink-0 rounded-full ${kindStyle[item.kind]}`}
        aria-hidden
      />
      <View className="min-w-0 flex-1">
        <Text className="truncate text-[14px] font-semibold text-slate-900">{item.title}</Text>
        <Text className="truncate text-[12.5px] text-slate-500">{item.detail}</Text>
      </View>
      {item.status === "next" ? (
        <View className="shrink-0 rounded-md bg-brand-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
          Next
        </View>
      ) : (
        <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
      )}
    </View>
  );
}

function ProfHomeSkeleton() {
  const bar = "rounded-md bg-slate-200/80";
  return (
    <View className="animate-pulse space-y-7" role="status" aria-label="Loading your dashboard">
      <View className="h-[262px] rounded-[22px] bg-slate-200/80" />
      <View>
        <View className={`h-4 w-32 ${bar}`} />
        <View className="mt-3 space-y-2.5">
          {[0, 1].map((i) => (
            <View key={i} className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-3.5">
              <View className={`h-3 w-24 ${bar}`} />
              <View className={`h-4 w-48 ${bar}`} />
              <View className={`h-1.5 w-full ${bar}`} />
            </View>
          ))}
        </View>
      </View>
      <View>
        <View className={`h-4 w-40 ${bar}`} />
        <View className="mt-3 h-48 rounded-2xl border border-slate-200 bg-white" />
      </View>
    </View>
  );
}
