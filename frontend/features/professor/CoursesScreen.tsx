import { useFilePicker, type PickedFile } from "@/hooks/useFilePicker";
import type { TextInputRef } from "@/components/native";
import { useRef, useState } from "react";
import {
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileText,
  Link2,
  MapPin,
  PlayCircle,
  Plus,
  Presentation,
  Search,
  SearchX,
  Upload,
  Users,
  FolderOpen,
  FilePlus2,
  Percent,
  type LucideIcon,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { TextField } from "@/components/Field";
import { Toast } from "@/components/Feedback";
import {
  courseById,
  courses,
  materials as initialMaterials,
  pendingReview,
  rosters,
  totalStudents,
  type Assignment,
  type Course,
  type Material,
} from "@/features/professor/data";
import { CourseCode, EmptyState, InitialsAvatar, Segmented, StatTile } from "@/features/professor/ui";
import { Pressable, Text, View } from "@/components/native";

export type CourseTab = "students" | "materials" | "assignments";

function avgAttendance(courseId: string) {
  const r = rosters[courseId];
  return Math.round(r.reduce((n, s) => n + s.attendance, 0) / r.length);
}

/* ---------------- list ---------------- */

export function CoursesScreen({
  preset,
  unread,
  assignments,
  onOpen,
  onModules,
  onNotifications,
}: {
  preset: string;
  unread: number;
  assignments: Assignment[];
  onOpen: (id: string) => void;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const loading = preset === "loading";
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">My courses</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pb-6 [scrollbar-width:none]">
        <Text className="pt-1 pb-3 text-[13.5px] text-slate-500">
          Fall 2025 · {courses.length} assigned courses · {totalStudents} students
        </Text>
        {loading ? (
          <View className="animate-pulse space-y-3" role="status" aria-label="Loading courses">
            {courses.map((c) => (
              <View key={c.id} className="h-[132px] rounded-2xl border border-slate-200 bg-white" />
            ))}
          </View>
        ) : (
          <View className="space-y-3">
            {courses.map((c) => {
              const pending = assignments
                .filter((a) => a.courseId === c.id)
                .reduce((n, a) => n + pendingReview(a), 0);
              return (
                <View key={c.id}>
                  <Pressable
                    onPress={() => onOpen(c.id)}
                    className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 pl-5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <View
                      className={`absolute inset-y-0 left-0 w-1 ${c.accent}`}
                      aria-hidden
                    />
                    <View className="flex items-start gap-3">
                      <View className="min-w-0 flex-1">
                        <View className="flex items-center gap-2 text-[12px] text-slate-500">
                          <CourseCode course={c} />
                          {c.section}
                        </View>
                        <Text className="mt-1.5 text-[16px] font-semibold text-slate-900">{c.name}</Text>
                        <View className="mt-1 flex items-center gap-3 text-[12.5px] text-slate-500">
                          <View className="flex items-center gap-1">
                            <CalendarDays className="size-3.5" aria-hidden />
                            {c.schedule}
                          </View>
                          <View className="flex items-center gap-1">
                            <MapPin className="size-3.5" aria-hidden />
                            {c.room}
                          </View>
                        </View>
                      </View>
                      <ChevronRight
                        className="mt-1 size-5 shrink-0 text-slate-300"
                        aria-hidden
                      />
                    </View>
                    <View className="mt-3.5 flex items-center gap-2 border-t border-slate-100 pt-3 text-[12.5px]">
                      <View className="flex items-center gap-1.5 font-medium text-slate-700">
                        <Users className="size-3.5 text-slate-400" aria-hidden />
                        {c.enrolled} enrolled
                      </View>
                      <Text className="text-slate-300" aria-hidden>
                        ·
                      </Text>
                      <Text className="text-slate-500">{avgAttendance(c.id)}% attendance</Text>
                      {pending > 0 && (
                        <View className="ml-auto rounded-md bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700">
                          {pending} to review
                        </View>
                      )}
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </View>
  );
}

/* ---------------- detail ---------------- */

const materialIcon: Record<Material["kind"], { icon: LucideIcon; tint: string }> = {
  pdf: { icon: FileText, tint: "bg-rose-50 text-rose-600" },
  slides: { icon: Presentation, tint: "bg-amber-50 text-amber-700" },
  link: { icon: Link2, tint: "bg-sky-50 text-sky-700" },
  video: { icon: PlayCircle, tint: "bg-violet-50 text-violet-700" },
};

export function CourseDetailScreen({
  courseId,
  initialTab = "students",
  preset,
  assignments,
  onBack,
  onOpenAssignment,
  onCreateAssignment,
}: {
  courseId: string;
  initialTab?: CourseTab;
  preset: string;
  assignments: Assignment[];
  onBack: () => void;
  onOpenAssignment: (id: string) => void;
  onCreateAssignment: (courseId: string) => void;
}) {
  const course = courseById[courseId];
  const [tab, setTab] = useState<CourseTab>(initialTab);
  const [query, setQuery] = useState(preset === "noResults" ? "Zeinab" : "");
  const [files, setFiles] = useState<Material[]>(initialMaterials[courseId] ?? []);
  const [toast, setToast] = useState<string>();
  const pickFile = useFilePicker({
    types: ["application/pdf", "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  });
  const upload = async () => {
    const [f] = await pickFile();
    if (f) onUpload(f);
  };
  const roster = rosters[courseId];
  const courseAssignments = assignments.filter((a) => a.courseId === courseId);

  const q = query.trim().toLowerCase();
  const visible = q
    ? roster.filter((s) => s.name.toLowerCase().includes(q) || s.id.includes(q))
    : roster;

  function onUpload(file: PickedFile) {
    const kb = Math.max(1, Math.round(file.size / 1024));
    setFiles((list) => [
      {
        id: `u-${Date.now()}`,
        title: file.name,
        kind: file.name.endsWith(".pdf") ? "pdf" : "slides",
        meta: `Uploaded just now · ${kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`}`,
      },
      ...list,
    ]);
    setToast(`Shared with ${course.enrolled} registered students`);
    setTimeout(() => setToast(undefined), 2600);
  }

  return (
    <AuthLayout onBack={onBack} headerTitle={`${course.code} · ${course.section}`}>
      <CourseHero course={course} />
      <View className="mt-4 grid grid-cols-3 gap-2.5">
        <StatTile icon={Users} label="Students" value={course.enrolled} />
        <StatTile icon={Percent} label="Avg attendance" value={`${avgAttendance(courseId)}%`} />
        <StatTile icon={ClipboardList} label="Assignments" value={courseAssignments.length} />
      </View>

      <View className="sticky top-0 z-10 -mx-6 mt-5 bg-white px-6 pb-3">
        <Segmented
          label="Course sections"
          value={tab}
          onChange={setTab}
          options={[
            { id: "students", label: "Students" },
            { id: "materials", label: "Materials" },
            { id: "assignments", label: "Assignments" },
          ]}
        />
      </View>

      {tab === "students" && (
        <View>
          <TextField
            label="Search registered students"
            icon={Search}
            placeholder="Name or university ID"
            value={query}
            onChangeText={(text) => setQuery(text)}
          />
          <Text
            className="mt-4 mb-1 text-[12px] font-semibold tracking-[0.08em] text-slate-400 uppercase"
          >
            {q
              ? `${visible.length} of ${roster.length} students`
              : `${roster.length} registered students`}
          </Text>
          {visible.length ? (
            <View className="divide-y divide-slate-100">
              {visible.map((s) => {
                const risk = s.attendance < 75;
                return (
                  <View key={s.id} className="flex items-center gap-3 py-3">
                    <InitialsAvatar name={s.name} />
                    <View className="min-w-0 flex-1">
                      <Text className="truncate text-[14.5px] font-semibold text-slate-900">
                        {s.name}
                      </Text>
                      <Text className="text-[12.5px] text-slate-500 tabular-nums">{s.id}</Text>
                    </View>
                    <View className="text-right">
                      <Text
                        className={`text-[14px] font-semibold tabular-nums ${risk ? "text-red-600" : "text-slate-800"}`}
                      >
                        {s.attendance}%
                      </Text>
                      <Text
                        className={`text-[11.5px] ${risk ? "font-medium text-red-600" : "text-slate-400"}`}
                      >
                        {risk ? "At risk" : "Attendance"}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <EmptyState icon={SearchX} title="No matching students">
              No one registered in {course.code} matches “{query.trim()}”. Check the spelling or
              search by ID.
            </EmptyState>
          )}
        </View>
      )}

      {tab === "materials" && (
        <View>
          {files.length ? (
            <>
              <Button
                variant="secondary"
                icon={<Upload className="size-[18px]" aria-hidden />}
                onPress={upload}
              >
                Upload material
              </Button>
              <View className="mt-3 divide-y divide-slate-100">
                {files.map((m) => {
                  const s = materialIcon[m.kind];
                  const Icon = s.icon;
                  return (
                    <View key={m.id}>
                      <Pressable
                        className="flex items-center gap-3 rounded-xl py-3 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        <View
                          className={`grid size-10 shrink-0 place-items-center rounded-xl ${s.tint}`}
                        >
                          <Icon className="size-[18px]" aria-hidden />
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="block truncate text-[14.5px] font-semibold text-slate-900">
                            {m.title}
                          </Text>
                          <Text className="block text-[12.5px] text-slate-500">{m.meta}</Text>
                        </View>
                        <ChevronRight
                          className="size-4 shrink-0 text-slate-300"
                          aria-hidden
                        />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            </>
          ) : (
            <EmptyState
              icon={FolderOpen}
              title="No materials yet"
              action={
                <Button
                  className="w-auto px-5"
                  icon={<Upload className="size-[18px]" aria-hidden />}
                  onPress={upload}
                >
                  Upload material
                </Button>
              }
            >
              Share slides, readings, and links with the {course.enrolled} students registered in{" "}
              {course.code}.
            </EmptyState>
          )}
        </View>
      )}

      {tab === "assignments" && (
        <View>
          {courseAssignments.length ? (
            <>
              <Button
                icon={<Plus className="size-[18px]" aria-hidden />}
                onPress={() => onCreateAssignment(courseId)}
              >
                New assignment
              </Button>
              <View className="mt-3 space-y-2.5">
                {courseAssignments.map((a) => (
                  <View key={a.id}>
                    <AssignmentRow
                      assignment={a}
                      enrolled={course.enrolled}
                      onClick={() => onOpenAssignment(a.id)}
                    />
                  </View>
                ))}
              </View>
            </>
          ) : (
            <EmptyState
              icon={FilePlus2}
              title="No assignments yet"
              action={
                <Button
                  className="w-auto px-5"
                  icon={<Plus className="size-[18px]" aria-hidden />}
                  onPress={() => onCreateAssignment(courseId)}
                >
                  New assignment
                </Button>
              }
            >
              Create an assignment for the students registered in {course.code}.
            </EmptyState>
          )}
        </View>
      )}
      {toast && <Toast>{toast}</Toast>}
    </AuthLayout>
  );
}

export function CourseHero({ course }: { course: Course }) {
  return (
    <View className="pt-1">
      <View className="flex items-center gap-2 text-[12.5px] text-slate-500">
        <CourseCode course={course} />
        Fall 2025
      </View>
      <Text className="mt-2 text-[24px] leading-8 font-bold tracking-tight text-slate-900">
        {course.name}
      </Text>
      <View className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500">
        <View className="flex items-center gap-1">
          <CalendarDays className="size-3.5" aria-hidden />
          {course.schedule}
        </View>
        <View className="flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden />
          {course.room}
        </View>
      </View>
    </View>
  );
}

export function AssignmentRow({
  assignment: a,
  enrolled,
  onClick,
  showCourse,
}: {
  assignment: Assignment;
  enrolled: number;
  onClick: () => void;
  showCourse?: boolean;
}) {
  const pending = pendingReview(a);
  const course = courseById[a.courseId];
  return (
    <Pressable
      onPress={onClick}
      className="w-full rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View className="flex items-center gap-2 text-[12px] text-slate-500">
        {showCourse && <CourseCode course={course} />}
        <Text>{a.type}</Text>
        <View
          className={`ml-auto rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${a.status === "open" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
        >
          {a.status === "open" ? "Open" : "Closed"}
        </View>
      </View>
      <Text className="mt-1.5 truncate text-[15px] font-semibold text-slate-900">{a.title}</Text>
      <View className="mt-2.5 flex items-center gap-3 text-[12.5px] text-slate-500">
        <Text>
          <Text className="font-semibold text-slate-800">{a.submissions.length}</Text>/{enrolled}{" "}
          submitted
        </Text>
        <Text className="text-slate-300" aria-hidden>
          ·
        </Text>
        <Text className="truncate">
          {a.status === "open" ? `Due ${a.due}` : `Closed ${a.due.split(" · ")[0]}`}
        </Text>
        {pending > 0 ? (
          <View className="ml-auto shrink-0 rounded-md bg-rose-50 px-1.5 py-0.5 font-semibold text-rose-700">
            {pending} to review
          </View>
        ) : a.submissions.length > 0 ? (
          <View className="ml-auto shrink-0 rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
            All graded
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
