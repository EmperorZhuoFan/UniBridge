import { useEffect, useState } from "react";
import {
  Building2,
  CalendarClock,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Library,
  Lock,
  Mail,
  MapPin,
  Megaphone,
  Presentation,
  Code2,
  Play,
  Link2,
  RotateCw,
  Check,
  LoaderCircle,
  Search,
  SearchX,
} from "@/components/icons";
import { PageLayout, Skeleton } from "@/components/PageLayout";
import { Card } from "@/components/app";
import { TextField } from "@/components/Field";
import { Alert } from "@/components/Feedback";
import { EmptyState, ErrorState, InitialsAvatar, ProgressBar, Segmented } from "@/components/ui";
import { Ring } from "@/features/command/student/ui";
import { daysFromToday, dayLabel, short, time12, withWeekday } from "@/features/command/student/date";
import {
  TODAY,
  announcements,
  attendanceStats,
  courseById,
  courses,
  exams,
  materials,
  nextClass,
  scheduleText,
  semester,
  statusOf,
  unregisteredCourse,
  type Course,
  type Material,
  type MaterialKind,
} from "@/features/nexus/student/data";
import { AssignmentCard, CourseChip, NexusScreen, ReadOnlyNote, dueRelative } from "@/features/nexus/student/ui";
import { useNexus } from "@/features/nexus/student/store";
import { Pressable, Text, View } from "@/components/native";

/** The next thing that needs the student's attention in a course. */
function nextActivity(c: Course, work: ReturnType<typeof useNexus>["assignments"]) {
  const a = work
    .filter((x) => x.courseId === c.id && ["pending", "overdue"].includes(statusOf(x)))
    .sort((x, y) => x.dueDate.localeCompare(y.dueDate))[0];
  const e = exams
    .filter((x) => x.courseId === c.id && x.date >= TODAY)
    .sort((x, y) => x.date.localeCompare(y.date))[0];
  if (a && (!e || a.dueDate <= e.date))
    return {
      text: `${a.title} · ${dueRelative(a).toLowerCase()}`,
      urgent: statusOf(a) === "overdue" || daysFromToday(a.dueDate) <= 1,
    };
  if (e) return { text: `${e.title} · ${dayLabel(e.date)}`, urgent: daysFromToday(e.date) <= 2 };
  const d = nextClass(c);
  return { text: `Next class ${dayLabel(d)} · ${time12(c.start)}`, urgent: false };
}

export function CoursesScreen({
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
  const { assignments, go } = useNexus();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "coursesLoading" ? "loading" : preset === "coursesError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const [query, setQuery] = useState(preset === "coursesNoResults" ? "chemistry" : "");
  const list = preset === "nexusEmpty" ? [] : courses;
  const q = query.trim().toLowerCase();
  const visible = list.filter(
    (c) => !q || [c.name, c.code, c.professor.name].some((v) => v.toLowerCase().includes(q)),
  );
  const credits = list.reduce((n, c) => n + c.credits, 0);
  return (
    <NexusScreen
      title="My courses"
      current="nxCourses"
      unread={unread}
      onModules={onModules}
      onNotifications={onNotifications}
    >
      <View className="px-5 pt-3">
        <TextField
          label="Search courses"
          icon={Search}
          type="search"
          placeholder="Course, code or professor"
          value={query}
          disabled={state !== "ready"}
          onChangeText={(text) => setQuery(text)}
        />
        {state === "ready" && list.length > 0 && (
          <Text className="mt-3 text-[12.5px] text-slate-500">
            {list.length} courses · {credits} credit hours · {semester.name}
          </Text>
        )}
      </View>
      <View className="px-5 pt-3">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading courses">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[148px] rounded-2xl" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load your courses"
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
        ) : list.length === 0 ? (
          <EmptyState icon={Library} title="No registered courses">
            You’re not registered in any courses for {semester.name}. Contact your advisor if this
            looks wrong.
          </EmptyState>
        ) : visible.length === 0 ? (
          <EmptyState icon={SearchX} title="No matching courses">
            Nothing matches “{query.trim()}”.
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-2.5">
            {visible.map((c) => {
              const act = nextActivity(c, assignments);
              return (
                <View key={c.id}>
                  <Pressable
                    onPress={() => go("nxCourse", { courseId: c.id })}
                    aria-label={`${c.code} ${c.name}, ${c.professor.name}, ${c.credits} credit hours. Open course`}
                    className="relative block w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <View
                      className={`absolute inset-y-0 left-0 w-1 ${c.accent}`}
                      aria-hidden
                    />
                    <View className="flex items-center justify-between gap-2">
                      <CourseChip course={c} />
                      <Text className="text-[12px] font-medium text-slate-500">
                        {c.credits} credit hours
                      </Text>
                    </View>
                    <Text className="mt-2 block text-[16px] leading-5 font-semibold text-slate-900">
                      {c.name}
                    </Text>
                    <Text className="mt-0.5 block truncate text-[12.5px] text-slate-500">
                      {c.professor.name} · {scheduleText(c)}
                    </Text>
                    <View className="mt-3 flex items-center justify-between text-[12.5px]">
                      <Text className="text-slate-500">{c.progress}% of syllabus covered</Text>
                      <Text className="font-semibold text-slate-700">
                        {c.standing.letter} · {c.standing.pct}%
                      </Text>
                    </View>
                    <View className="mt-1.5 block">
                      <ProgressBar
                        value={c.progress}
                        max={100}
                        color={c.bar}
                        label={`${c.name} progress`}
                      />
                    </View>
                    <View
                      className={`mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2.5 text-[12.5px] font-medium ${act.urgent ? "text-red-600" : "text-slate-600"}`}
                    >
                      <CalendarClock className="size-3.5 shrink-0" aria-hidden />
                      <View className="min-w-0 flex-1 truncate">{act.text}</View>
                      <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </NexusScreen>
  );
}

type Tab = "overview" | "materials" | "work" | "news";

export function CourseDetailScreen({ preset }: { preset: string }) {
  const { sel, back, go, assignments } = useNexus();
  const c = sel.courseId ? courseById[sel.courseId] : undefined;
  const [tab, setTab] = useState<Tab>(
    preset === "courseMaterials"
      ? "materials"
      : preset === "courseWork"
        ? "work"
        : preset === "courseNews"
          ? "news"
          : "overview",
  );
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "courseLoading" ? "loading" : preset === "courseError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);

  // Only courses the student is registered in can be opened.
  if (!c)
    return (
      <PageLayout title={unregisteredCourse.code} onBack={() => back()} backLabel="Back">
        <View className="pt-8">
          <EmptyState icon={Lock} title="You’re not registered in this course">
            {unregisteredCourse.code} · {unregisteredCourse.name} with{" "}
            {unregisteredCourse.professor} isn’t on your timetable, so its materials, assignments
            and announcements aren’t available to you.
          </EmptyState>
          <View className="mx-auto mt-2 w-fit">
            <Pressable
              onPress={() => back()}
              className="h-11 rounded-xl border border-slate-300 bg-white px-5 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              Back to my courses
            </Pressable>
          </View>
        </View>
      </PageLayout>
    );

  const work = assignments
    .filter((a) => a.courseId === c.id)
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
  const mats = materials
    .filter((m) => m.courseId === c.id)
    .sort((a, b) => b.uploaded.localeCompare(a.uploaded));
  const news = announcements
    .filter((n) => n.courseId === c.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const att = attendanceStats(c.id);
  const upcoming = [
    ...work
      .filter((a) => ["pending", "overdue"].includes(statusOf(a)))
      .map((a) => ({
        k: a.id,
        d: a.dueDate,
        t: a.dueTime,
        title: a.title,
        tag: "Due",
        tone: "bg-amber-400",
        open: () => go("nxAssignment", { assignmentId: a.id }),
      })),
    ...exams
      .filter((e) => e.courseId === c.id && e.date >= TODAY)
      .map((e) => ({
        k: e.id,
        d: e.date,
        t: e.time,
        title: e.title,
        tag: "Exam",
        tone: "bg-red-500",
        open: () => go("nxCalendar"),
      })),
  ]
    .sort((a, b) => a.d.localeCompare(b.d))
    .slice(0, 4);

  return (
    <PageLayout title={c.code} onBack={() => back()} backLabel="Back to courses">
      {state === "loading" ? (
        <View className="animate-pulse space-y-4" role="status" aria-label="Loading course">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </View>
      ) : state === "error" ? (
        <ErrorState
          title="Couldn’t load this course"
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
        <View className="animate-[fade-in_0.3s_ease-out] space-y-4">
          <Card className="relative overflow-hidden p-4 pt-5">
            <View className={`absolute inset-x-0 top-0 h-1.5 ${c.accent}`} aria-hidden />
            <View className="flex items-center gap-2">
              <CourseChip course={c} />
              <Text className="text-[12.5px] text-slate-500">
                {c.credits} credit hours · {c.section}
              </Text>
            </View>
            <Text className="mt-2 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
              {c.name}
            </Text>
            <View className="mt-1 flex items-center gap-2 text-[13.5px] text-slate-600">
              <InitialsAvatar name={c.professor.name.replace("Dr. ", "")} size={24} />
              {c.professor.name}
            </View>
            <View className="mt-3.5 flex items-center gap-3 border-t border-slate-100 pt-3.5 text-[12.5px] text-slate-500">
              <View className="flex-1">
                <View className="flex justify-between">
                  <Text>{c.progress}% of syllabus covered</Text>
                </View>
                <View className="mt-1.5 block">
                  <ProgressBar
                    value={c.progress}
                    max={100}
                    color={c.bar}
                    label="Syllabus progress"
                  />
                </View>
              </View>
            </View>
          </Card>

          <Segmented<Tab>
            label="Course sections"
            value={tab}
            onChange={setTab}
            options={[
              { id: "overview", label: "Overview" },
              { id: "materials", label: "Materials" },
              {
                id: "work",
                label: "Work",
                count:
                  work.filter((a) => ["pending", "overdue"].includes(statusOf(a))).length ||
                  undefined,
              },
              { id: "news", label: "News" },
            ]}
          />

          {tab === "overview" && (
            <View className="space-y-4">
              <Card className="p-4">
                <Text className="text-[15px] font-semibold text-slate-900">About this course</Text>
                <Text className="mt-2 text-[14px] leading-[22px] text-slate-700">{c.description}</Text>
                <View className="mt-3 divide-y divide-slate-100 border-t border-slate-100">
                  {[
                    [Clock, "Schedule", scheduleText(c)],
                    [MapPin, "Room", c.room],
                    [
                      Building2,
                      "Semester",
                      `${semester.name} · Week ${semester.week} of ${semester.weeks}`,
                    ],
                  ].map(([I, k, v]) => {
                    const Icon = I as typeof Clock;
                    return (
                      <View
                        key={k as string}
                        className="flex items-center gap-3 py-2.5 text-[13.5px]"
                      >
                        <Icon className="size-4 shrink-0 text-slate-400" aria-hidden />
                        <View className="w-20 shrink-0 text-slate-500">{k as string}</View>
                        <View className="min-w-0 flex-1 font-medium text-slate-900">{v as string}</View>
                      </View>
                    );
                  })}
                </View>
              </Card>

              <Card className="p-4">
                <Text className="text-[15px] font-semibold text-slate-900">Professor</Text>
                <View className="mt-3 flex items-center gap-3">
                  <InitialsAvatar name={c.professor.name.replace("Dr. ", "")} size={48} />
                  <View className="min-w-0">
                    <Text className="text-[15px] font-semibold text-slate-900">{c.professor.name}</Text>
                    <Text className="text-[13px] text-slate-500">{c.professor.rank}</Text>
                  </View>
                </View>
                <View className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-[13.5px]">
                  <View className="flex gap-3">
                    <View className="w-20 shrink-0 text-slate-500">Office</View>
                    <View className="font-medium text-slate-900">{c.professor.office}</View>
                  </View>
                  <View className="flex gap-3">
                    <View className="w-20 shrink-0 text-slate-500">Hours</View>
                    <View className="font-medium text-slate-900">{c.professor.hours}</View>
                  </View>
                  <View className="flex gap-3">
                    <View className="w-20 shrink-0 text-slate-500">Email</View>
                    <View className="flex items-center gap-1.5 font-medium break-all text-brand-700">
                      <Mail className="size-3.5 shrink-0" aria-hidden />
                      {c.professor.email}
                    </View>
                  </View>
                </View>
              </Card>

              <View className="grid grid-cols-2 gap-2.5">
                <Pressable
                  onPress={() => go("nxGrades")}
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <View className="flex items-center gap-3">
                    <Ring
                      pct={c.standing.pct}
                      size={52}
                      stroke={8}
                      color="var(--color-emerald-500)"
                      label={`Current grade ${c.standing.pct}%`}
                    >
                      <Text className="text-[12px] font-bold">{c.standing.letter}</Text>
                    </Ring>
                    <Text>
                      <Text className="block text-[17px] leading-6 font-bold tabular-nums">
                        {c.standing.pct}%
                      </Text>
                      <Text className="text-[12px] text-slate-500">Current grade</Text>
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => go("nxAttendanceCourse", { courseId: c.id })}
                  className="rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <View className="flex items-center gap-3">
                    <Ring
                      pct={att.pct}
                      size={52}
                      stroke={8}
                      color={`var(--color-${att.pct >= 90 ? "emerald-500" : att.pct >= 83 ? "amber-400" : "red-500"})`}
                      label={`${att.pct}% attendance`}
                    >
                      <Text className="text-[11px] font-bold">{att.absent}</Text>
                    </Ring>
                    <Text>
                      <Text className="block text-[17px] leading-6 font-bold tabular-nums">
                        {att.pct}%
                      </Text>
                      <Text className="text-[12px] text-slate-500">Attendance</Text>
                    </Text>
                  </View>
                </Pressable>
              </View>

              <Card className="p-4">
                <Text className="text-[15px] font-semibold text-slate-900">Upcoming activities</Text>
                {upcoming.length ? (
                  <View className="mt-2 divide-y divide-slate-100">
                    {upcoming.map((u) => (
                      <View key={u.k}>
                        <Pressable
                          onPress={u.open}
                          className="flex w-full items-center gap-3 py-3 text-left focus-visible:outline-none"
                        >
                          <View
                            className={`size-2.5 shrink-0 rounded-full ${u.tone}`}
                            aria-hidden
                          />
                          <View className="min-w-0 flex-1">
                            <Text className="block truncate text-[14px] font-semibold text-slate-900">
                              {u.title}
                            </Text>
                            <Text className="text-[12.5px] text-slate-500">
                              {u.tag} · {withWeekday(u.d)} · {time12(u.t)}
                            </Text>
                          </View>
                          <ChevronRight className="size-4 text-slate-300" aria-hidden />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className="mt-2 text-[13.5px] text-slate-500">
                    Nothing due in this course right now.
                  </Text>
                )}
              </Card>
            </View>
          )}

          {tab === "materials" && (
            <View className="space-y-3">
              {mats.length === 0 ? (
                <EmptyState icon={FolderOpen} title="No materials yet">
                  {c.professor.name} hasn’t uploaded anything for this course.
                </EmptyState>
              ) : (
                <>
                  <View className="space-y-2">
                    {mats.slice(0, 3).map((m) => (
                      <View key={m.id}>
                        <MaterialRow m={m} compact />
                      </View>
                    ))}
                  </View>
                  <Pressable
                    onPress={() => go("nxMaterials", { courseId: c.id })}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white text-[14.5px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <FolderOpen className="size-[18px]" aria-hidden />
                    View all {mats.length} materials
                  </Pressable>
                </>
              )}
            </View>
          )}

          {tab === "work" &&
            (work.length ? (
              <View className="space-y-2.5">
                {work.map((a) => (
                  <View key={a.id}>
                    <AssignmentCard
                      a={a}
                      onClick={() => go("nxAssignment", { assignmentId: a.id })}
                    />
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState icon={FolderOpen} title="No assignments yet">
                Assignments from {c.professor.name} appear here.
              </EmptyState>
            ))}

          {tab === "news" &&
            (news.length ? (
              <View className="space-y-2.5">
                {news.map((n) => (
                  <View
                    key={n.id}
                    className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgb(15_23_42/0.04)]"
                  >
                    <View className="flex items-center gap-2 text-[12px] text-slate-500">
                      <Megaphone className="size-3.5" aria-hidden />
                      {n.author} · {n.date === TODAY ? "Today" : short(n.date)}
                      {n.important && (
                        <View className="ml-auto rounded-md bg-brand-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-700">
                          Important
                        </View>
                      )}
                    </View>
                    <Text className="mt-1.5 text-[15px] leading-5 font-semibold text-slate-900">
                      {n.title}
                    </Text>
                    <Text className="mt-1 text-[13.5px] leading-5 text-slate-600">{n.body}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState icon={Megaphone} title="No announcements">
                Course announcements appear here.
              </EmptyState>
            ))}
        </View>
      )}
    </PageLayout>
  );
}

const kindIcon: Record<MaterialKind, typeof FileText> = {
  slides: Presentation,
  pdf: FileText,
  video: Play,
  doc: FileText,
  link: Link2,
  code: Code2,
};
const kindTint: Record<MaterialKind, string> = {
  slides: "bg-amber-50 text-amber-700",
  pdf: "bg-rose-50 text-rose-600",
  video: "bg-violet-50 text-violet-700",
  doc: "bg-sky-50 text-sky-700",
  link: "bg-teal-50 text-teal-700",
  code: "bg-slate-100 text-slate-700",
};
const kindLabel: Record<MaterialKind, string> = {
  slides: "Slides",
  pdf: "PDF",
  video: "Video",
  doc: "Document",
  link: "Link",
  code: "Code",
};

export function MaterialRow({
  m,
  compact,
  failOnce,
}: {
  m: Material;
  compact?: boolean;
  failOnce?: boolean;
}) {
  const { downloads, startDownload, toast } = useNexus();
  const d = downloads[m.id];
  const Icon = kindIcon[m.kind];
  return (
    <View className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <View className="flex items-start gap-3">
        <View className={`grid size-11 shrink-0 place-items-center rounded-xl ${kindTint[m.kind]}`}>
          <Icon className="size-5" aria-hidden />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[14.5px] leading-5 font-semibold text-slate-900">{m.title}</Text>
          {!compact && (
            <Text className="mt-0.5 text-[13px] leading-[18px] text-slate-500">{m.description}</Text>
          )}
          <Text className="mt-1 text-[12px] text-slate-400">
            {kindLabel[m.kind]} · {m.size} · Uploaded{" "}
            {m.uploaded === TODAY ? "today" : short(m.uploaded)}
          </Text>
        </View>
      </View>
      <View className="mt-2.5 flex gap-2">
        <Pressable
          onPress={() => toast(`Opening “${m.title}”`)}
          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand-50 text-[13.5px] font-semibold text-brand-800 hover:bg-brand-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <ExternalLink className="size-4" aria-hidden />
          Open
        </Pressable>
        {m.kind !== "link" && (
          <Pressable
            disabled={d === "downloading"}
            onPress={() => startDownload(m.id, failOnce && d === undefined)}
            aria-label={
              d === "done"
                ? `Downloaded ${m.title}`
                : d === "failed"
                  ? `Retry download of ${m.title}`
                  : `Download ${m.title}`
            }
            className={`flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border text-[13.5px] font-semibold focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${d === "done" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : d === "failed" ? "border-red-200 bg-red-50 text-red-700" : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"}`}
          >
            {d === "downloading" ? (
              <LoaderCircle className="size-4 animate-spin" aria-hidden />
            ) : d === "done" ? (
              <Check className="size-4" aria-hidden />
            ) : d === "failed" ? (
              <RotateCw className="size-4" aria-hidden />
            ) : (
              <Download className="size-4" aria-hidden />
            )}
            {d === "downloading"
              ? "Downloading…"
              : d === "done"
                ? "Downloaded"
                : d === "failed"
                  ? "Retry"
                  : "Download"}
          </Pressable>
        )}
      </View>
      {d === "failed" && (
        <Text role="alert" className="mt-2 text-[12.5px] text-red-600">
          The download didn’t finish. Check your connection and retry.
        </Text>
      )}
    </View>
  );
}

export function MaterialsScreen({ preset }: { preset: string }) {
  const { sel, back } = useNexus();
  const [courseId, setCourseId] = useState(
    sel.courseId && courseById[sel.courseId] ? sel.courseId : courses[0].id,
  );
  const [query, setQuery] = useState(preset === "matsNoResults" ? "organic" : "");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "matsLoading" ? "loading" : preset === "matsError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const c = courseById[courseId];
  const all = preset === "matsEmpty" ? [] : materials.filter((m) => m.courseId === courseId);
  const q = query.trim().toLowerCase();
  const list = all.filter(
    (m) => !q || [m.title, m.description, m.topic].some((v) => v.toLowerCase().includes(q)),
  );
  const topics = [
    ...new Set(list.sort((a, b) => b.uploaded.localeCompare(a.uploaded)).map((m) => m.topic)),
  ];
  useEffect(() => {
    if (sel.courseId && courseById[sel.courseId]) setCourseId(sel.courseId);
  }, [sel.courseId]);

  return (
    <PageLayout title="Course materials" onBack={() => back()} backLabel="Back">
      <View className="space-y-3">
        <View
          aria-label="Choose a course"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {courses.map((x) => {
            const on = x.id === courseId;
            return (
              <View key={x.id} className="shrink-0">
                <Pressable
                  aria-selected={on}
                  onPress={() => setCourseId(x.id)}
                  className={`h-9 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                >
                  {x.code}
                </Pressable>
              </View>
            );
          })}
        </View>
        <Text className="text-[13.5px] text-slate-600">
          <Text className="font-semibold text-slate-900">{c.name}</Text> · {c.professor.name}
        </Text>
        <TextField
          label="Search materials"
          icon={Search}
          type="search"
          placeholder="Title, topic or description"
          value={query}
          disabled={state !== "ready"}
          onChangeText={(text) => setQuery(text)}
        />
        {preset === "matsFail" && (
          <Alert tone="info" title="Try a download">
            The first download in this review state fails so you can see the retry.
          </Alert>
        )}
      </View>
      <View className="pt-4">
        {state === "loading" ? (
          <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading materials">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[128px] rounded-2xl" />
            ))}
          </View>
        ) : state === "error" ? (
          <ErrorState
            title="Couldn’t load materials"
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
        ) : all.length === 0 ? (
          <EmptyState icon={FolderOpen} title="No materials yet">
            {c.professor.name} hasn’t uploaded anything for {c.code}. New files will show here.
          </EmptyState>
        ) : list.length === 0 ? (
          <EmptyState icon={SearchX} title="No matching materials">
            Nothing in {c.code} matches “{query.trim()}”.
          </EmptyState>
        ) : (
          <View className="animate-[fade-in_0.25s_ease-out] space-y-6">
            {topics.map((t) => (
              <View key={t} aria-label={t}>
                <Text className="mb-2.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
                  {t}
                </Text>
                <View className="space-y-2.5">
                  {list
                    .filter((m) => m.topic === t)
                    .map((m) => (
                      <View key={m.id}>
                        <MaterialRow m={m} failOnce={preset === "matsFail"} />
                      </View>
                    ))}
                </View>
              </View>
            ))}
            <ReadOnlyNote>
              Materials are uploaded by your professor. You can open and download them but not
              change them.
            </ReadOnlyNote>
          </View>
        )}
      </View>
    </PageLayout>
  );
}
