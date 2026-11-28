import type { ReactNode } from "react";
import {
  Award,
  CalendarDays,
  CircleDashed,
  ChevronRight,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  Lock,
  Send,
  TriangleAlert,
  UserCheck,
  type LucideIcon,
} from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import {
  courseById,
  dueLabel,
  gradePct,
  statusOf,
  type Assignment,
  type AssignmentStatus,
  type Course,
} from "@/features/nexus/student/data";
import { daysFromToday } from "@/features/command/student/date";
import { useNexus, type NexusView } from "@/features/nexus/student/store";
import { Pressable, Text, View } from "@/components/native";

const sections: { id: NexusView; label: string; icon: LucideIcon }[] = [
  { id: "nexus", label: "Dashboard", icon: LayoutDashboard },
  { id: "nxCourses", label: "Courses", icon: Library },
  { id: "nxAssignments", label: "Assignments", icon: ClipboardList },
  { id: "nxGrades", label: "Grades", icon: GraduationCap },
  { id: "nxAttendance", label: "Attendance", icon: UserCheck },
  { id: "nxCalendar", label: "Calendar", icon: CalendarDays },
];

export function NexusNav({ current }: { current: NexusView }) {
  const { jump } = useNexus();
  return (
    <View
      aria-label="Academic System sections"
      className="flex-row shrink-0 gap-2 overflow-x-auto bg-white px-5 pb-3 [scrollbar-width:none]"
    >
      {sections.map((s) => {
        const on = s.id === current;
        const Icon = s.icon;
        return (
          <Pressable
            key={s.id}
            onPress={() => !on && jump(s.id)}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            <Icon className="size-4" aria-hidden />
            {s.label}
          </Pressable>
        );
      })}
    </View>
  );
}

export function NexusScreen({
  title,
  current,
  unread,
  onModules,
  onNotifications,
  children,
}: {
  title: string;
  current: NexusView;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
  children: ReactNode;
}) {
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <View className="min-w-0 truncate text-[22px] font-bold tracking-tight">{title}</View>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <NexusNav current={current} />
      <View className="min-h-0 flex-1 overflow-y-auto bg-slate-50 pb-8 [scrollbar-width:none]">
        {children}
      </View>
    </View>
  );
}

export const assignStatusMeta: Record<
  AssignmentStatus,
  { label: string; icon: LucideIcon; pill: string; dot: string; bar: string }
> = {
  pending: {
    label: "Pending",
    icon: CircleDashed,
    pill: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-400",
    bar: "bg-amber-400",
  },
  submitted: {
    label: "Submitted",
    icon: Send,
    pill: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
    bar: "bg-sky-500",
  },
  overdue: {
    label: "Overdue",
    icon: TriangleAlert,
    pill: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
    bar: "bg-red-500",
  },
  graded: {
    label: "Graded",
    icon: Award,
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
  },
};

export function AssignBadge({
  status,
  size = "sm",
}: {
  status: AssignmentStatus;
  size?: "sm" | "md";
}) {
  const m = assignStatusMeta[status];
  const Icon = m.icon;
  return (
    <View
      className={`inline-flex shrink-0 items-center gap-1 rounded-full font-semibold ring-1 ring-inset ${m.pill} ${size === "md" ? "h-8 px-3 text-[13px]" : "h-6 px-2 text-[11.5px]"}`}
    >
      <Icon className={size === "md" ? "size-4" : "size-3.5"} aria-hidden />
      {m.label}
    </View>
  );
}

export function CourseChip({ course }: { course: Course }) {
  return (
    <View
      className={`inline-flex shrink-0 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${course.tint}`}
    >
      {course.code}
    </View>
  );
}

/** Deadline wording with urgency colour. */
export function dueTone(a: Assignment) {
  const st = statusOf(a);
  const n = daysFromToday(a.dueDate);
  if (st === "graded" || st === "submitted") return "text-slate-500";
  if (st === "overdue") return "text-red-600";
  return n <= 1 ? "text-red-600" : n <= 3 ? "text-amber-700" : "text-slate-600";
}

export function dueRelative(a: Assignment) {
  const n = daysFromToday(a.dueDate);
  if (n < 0) return `${-n} ${-n === 1 ? "day" : "days"} overdue`;
  if (n === 0) return "Due today";
  if (n === 1) return "Due tomorrow";
  return `Due in ${n} days`;
}

export function AssignmentCard({ a, onClick }: { a: Assignment; onClick: () => void }) {
  const c = courseById[a.courseId];
  const st = statusOf(a);
  const pct = gradePct(a);
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${a.title}, ${c.code}, ${assignStatusMeta[st].label}. ${dueLabel(a)}. Open`}
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3.5 pl-4.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`absolute inset-y-0 left-0 w-1 ${assignStatusMeta[st].dot}`}
        aria-hidden
      />
      <View className="flex items-center justify-between gap-2">
        <View className="flex items-center gap-2">
          <CourseChip course={c} />
          <Text className="text-[12px] text-slate-500">{a.type}</Text>
        </View>
        <AssignBadge status={st} />
      </View>
      <Text className="mt-2 block text-[15px] leading-5 font-semibold text-slate-900">
        {a.title}
      </Text>
      <Text className="mt-0.5 block truncate text-[12.5px] text-slate-500">{c.professor.name}</Text>
      <View className="mt-2.5 flex items-center justify-between gap-3 border-t border-slate-100 pt-2.5 text-[12.5px]">
        {st === "graded" ? (
          <Text className="font-semibold text-emerald-700">
            {a.grade!.score}/{a.points} · {pct}%
          </Text>
        ) : (
          <Text className={`font-semibold ${dueTone(a)}`}>
            {st === "submitted"
              ? `Submitted · ${a.submissions[a.submissions.length - 1].at}`
              : dueRelative(a)}
          </Text>
        )}
        <View className="flex shrink-0 items-center gap-1 text-slate-500">
          {dueLabel(a)}
          <ChevronRight className="size-4 text-slate-300" aria-hidden />
        </View>
      </View>
    </Pressable>
  );
}

export function ReadOnlyNote({ children }: { children: ReactNode }) {
  return (
    <View className="flex items-start gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-[12.5px] leading-[18px] text-slate-600">
      <Lock className="mt-px size-3.5 shrink-0 text-slate-400" aria-hidden />
      <Text>{children}</Text>
    </View>
  );
}

export function FileTile({ name, size }: { name: string; size: string }) {
  return (
    <View className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2.5">
      <View className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-rose-500 ring-1 ring-slate-200">
        <FileText className="size-5" aria-hidden />
      </View>
      <View className="min-w-0 flex-1">
        <Text className="block truncate text-[13.5px] font-semibold text-slate-800">{name}</Text>
        <Text className="block text-[12px] text-slate-500">{size}</Text>
      </View>
    </View>
  );
}
