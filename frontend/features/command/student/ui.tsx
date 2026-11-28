import { type ReactNode } from "react";
import {
  Activity,
  CalendarDays,
  Check,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Paperclip,
  Sparkles,
  StickyNote,
  Target,
  Trash2,
} from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { Sheet } from "@/components/Sheet";
import { ProgressBar } from "@/components/ui";
import {
  healthMeta,
  priorityMeta,
  projectHealth,
  projectProgress,
  taskStatusMeta,
  type Health,
  type Project,
  type Task,
  type Workspace,
} from "@/features/command/student/data";
import { dueInfo, short, WEEKDAYS, weekday, daysFromToday } from "@/features/command/student/date";
import { useCommand, type CommandView } from "@/features/command/student/workspace";
import { Circle, Pressable, Svg, Text, View } from "@/components/native";

const sections: { id: CommandView; label: string; icon: typeof ListTodo }[] = [
  { id: "assistant", label: "Home", icon: LayoutDashboard },
  { id: "tasks", label: "Tasks", icon: ListTodo },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "goals", label: "Goals", icon: Target },
  { id: "insights", label: "Insights", icon: Activity },
];

/** Switcher that makes the six areas feel like one workspace. */
export function WorkspaceNav({ current }: { current: CommandView }) {
  const { jump } = useCommand();
  return (
    <View
      aria-label="Command Center sections"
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

/** Shell for the section screens: header, workspace switcher, grey scrolling body. */
export function SectionScreen({
  title,
  current,
  unread,
  onModules,
  onNotifications,
  children,
  fab = true,
}: {
  title: string;
  current: CommandView;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
  children: ReactNode;
  fab?: boolean;
}) {
  const { go } = useCommand();
  return (
    <View className="relative flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <View className="min-w-0 truncate text-[20px] font-bold tracking-tight">{title}</View>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <WorkspaceNav current={current} />
      <View className="min-h-0 flex-1 overflow-y-auto bg-slate-50 pb-24 [scrollbar-width:none]">
        {children}
      </View>
      {fab && current !== "assistant" && (
        <Pressable
          onPress={() => go("ai")}
          aria-label="Ask the assistant"
          className="absolute right-5 bottom-4 flex h-12 items-center gap-2 rounded-full bg-brand-700 pr-4 pl-3.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_-6px_rgb(24_34_83/0.7)] hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
        >
          <Sparkles className="size-[18px]" aria-hidden />
          Ask AI
        </Pressable>
      )}
    </View>
  );
}

export function TaskCheck({ task, onToggle }: { task: Task; onToggle: () => void }) {
  const done = task.status === "done";
  return (
    <Pressable
      onPress={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      role="checkbox"
      aria-checked={done}
      aria-label={`${done ? "Mark not done" : "Mark done"}: ${task.title}`}
      className="grid size-11 shrink-0 place-items-center rounded-full focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View
        className={`grid size-[22px] place-items-center rounded-full border-2 transition-colors ${done ? "border-emerald-500 bg-emerald-500 text-white" : task.status === "in_progress" ? "border-sky-500 bg-sky-50" : "border-slate-300 bg-white"}`}
      >
        {done ? (
          <Check className="size-3.5" strokeWidth={3.5} aria-hidden />
        ) : task.status === "in_progress" ? (
          <View className="size-2 rounded-full bg-sky-500" aria-hidden />
        ) : null}
      </View>
    </Pressable>
  );
}

export function PriorityDot({ priority }: { priority: Task["priority"] }) {
  const m = priorityMeta[priority];
  return (
    <View className={`inline-flex items-center gap-1 text-[12px] font-semibold ${m.text}`}>
      <View className={`size-2 rounded-full ${m.dot}`} aria-hidden />
      {m.label}
      <Text className="sr-only"> priority</Text>
    </View>
  );
}

export function TaskRow({
  task,
  project,
  showProject = true,
  onOpen,
  onToggle,
}: {
  task: Task;
  project?: Project;
  showProject?: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  const due = dueInfo(task.due, task.status === "done");
  const done = task.status === "done";
  return (
    <View
      className={`flex items-start rounded-2xl border bg-white pr-1 shadow-[0_1px_2px_rgb(15_23_42/0.04)] ${due.overdue ? "border-red-200" : "border-slate-200/80"}`}
    >
      <TaskCheck task={task} onToggle={onToggle} />
      <Pressable
        onPress={onOpen}
        aria-label={`${task.title}. ${due.text}. Open details`}
        className="min-w-0 flex-1 rounded-xl py-3 pr-2 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
      >
        <Text
          className={`block text-[15px] leading-5 font-semibold ${done ? "text-slate-400 line-through" : "text-slate-900"}`}
        >
          {task.title}
        </Text>
        <View className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
          <Text className={`font-semibold ${due.tone}`}>{due.text}</Text>
          {!done && <PriorityDot priority={task.priority} />}
          {showProject && project && (
            <View className="max-w-[150px] truncate text-slate-500">{project.name}</View>
          )}
        </View>
      </Pressable>
      <ChevronRight className="mt-4 mr-2 size-4 shrink-0 text-slate-300" aria-hidden />
    </View>
  );
}

export function HealthBadge({ health, size = "sm" }: { health: Health; size?: "sm" | "md" }) {
  const m = healthMeta[health];
  return (
    <View
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold ring-1 ring-inset ${m.pill} ${size === "md" ? "h-8 px-3 text-[13px]" : "h-6 px-2 text-[11.5px]"}`}
    >
      <View className={`size-1.5 rounded-full ${m.dot}`} aria-hidden />
      {m.label}
    </View>
  );
}

export function ProjectCard({
  project: p,
  ws,
  onClick,
  compact,
}: {
  project: Project;
  ws: Workspace;
  onClick: () => void;
  compact?: boolean;
}) {
  const { done, total, pct } = projectProgress(ws, p);
  const { health } = projectHealth(ws, p);
  const days = daysFromToday(p.target);
  const left =
    p.status === "completed"
      ? undefined
      : {
          text: days < 0 ? `${-days} days overdue` : days === 0 ? "today" : `${days} days left`,
          tone: days < 0 ? "text-red-600" : days <= 7 ? "text-amber-700" : "text-slate-600",
        };
  return (
    <Pressable
      onPress={onClick}
      aria-label={`${p.name}, ${pct}% complete, ${healthMeta[health].label}. Open project`}
      className={`block rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-colors hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${compact ? "w-[252px] shrink-0 snap-start" : "w-full"}`}
    >
      <View className="flex items-start justify-between gap-2">
        <Text className="line-clamp-2 text-[14.5px] leading-5 font-semibold text-slate-900">
          {p.name}
        </Text>
        <HealthBadge health={health} />
      </View>
      <View className="mt-3 flex items-baseline justify-between text-[12.5px] text-slate-500">
        <Text>
          {done} of {total} tasks
        </Text>
        <Text className="font-semibold text-slate-800 tabular-nums">{pct}%</Text>
      </View>
      <View className="mt-1.5 block">
        <ProgressBar
          value={done}
          max={Math.max(total, 1)}
          color={healthMeta[health].bar}
          label={`${p.name} progress`}
        />
      </View>
      <Text className="mt-2.5 block text-[12.5px] text-slate-500">
        {left ? (
          <>
            Target {short(p.target)} ·{" "}
            <Text className={`font-semibold ${left.tone}`}>{left.text.replace("Due ", "")}</Text>
          </>
        ) : (
          `Finished · target was ${short(p.target)}`
        )}
      </Text>
    </Pressable>
  );
}

/** One row in the unified agenda (tasks, events, deadlines, goals). */
export function AgendaRow({
  date,
  title,
  meta,
  tone,
  tag,
  onClick,
}: {
  date: string;
  title: string;
  meta: string;
  tone: string;
  tag?: string;
  onClick?: () => void;
}) {
  const body = (
    <>
      <View className="grid w-11 shrink-0 place-items-center rounded-xl bg-slate-100 py-1.5 text-center leading-none">
        <Text className="text-[10.5px] font-semibold tracking-wide text-slate-500 uppercase">
          {WEEKDAYS[weekday(date)]}
        </Text>
        <Text className="mt-0.5 text-[16px] font-bold text-slate-900 tabular-nums">
          {date.slice(8).replace(/^0/, "")}
        </Text>
      </View>
      <View className="min-w-0 flex-1">
        <Text className="block truncate text-[14.5px] font-semibold text-slate-900">{title}</Text>
        <View className="mt-0.5 flex items-center gap-2 text-[12.5px] text-slate-500">
          <View className={`size-2 shrink-0 rounded-full ${tone}`} aria-hidden />
          <Text className="truncate">{meta}</Text>
        </View>
      </View>
      {tag && (
        <View className="shrink-0 rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-semibold text-red-700">
          {tag}
        </View>
      )}
    </>
  );
  const cls = "flex w-full items-center gap-3 p-3 text-left";
  return onClick ? (
    <Pressable
      onPress={onClick}
      className={`${cls} hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none`}
    >
      {body}
    </Pressable>
  ) : (
    <View className={cls}>{body}</View>
  );
}

export function StatusPill({ status }: { status: Task["status"] }) {
  const m = taskStatusMeta[status];
  return (
    <View
      className={`inline-flex h-6 shrink-0 items-center rounded-full px-2 text-[11.5px] font-semibold ring-1 ring-inset ${m.pill}`}
    >
      {m.label}
    </View>
  );
}

export function Group({
  title,
  count,
  children,
  action,
}: {
  title: string;
  count: number;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <View aria-label={title}>
      <View className="mb-2.5 flex items-center gap-2 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
        <View className="rounded-full bg-slate-200/70 px-1.5 py-px text-[11px] tracking-normal text-slate-600">
          {count}
        </View>
        {action && <Text className="ml-auto tracking-normal normal-case">{action}</Text>}
      </View>
      {children}
    </View>
  );
}

/** Confirmation sheet for destructive actions. */
export function DeleteSheet({
  title,
  name,
  children,
  failed,
  sending,
  onConfirm,
  onClose,
}: {
  title: string;
  name: string;
  children: ReactNode;
  failed?: boolean;
  sending?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet
      title={title}
      titleId="delete-title"
      onClose={onClose}
      dismissible={!sending}
      footer={
        <View className="space-y-2.5">
          <Button
            onPress={onConfirm}
            loading={sending}
            loadingText="Deleting…"
            icon={<Trash2 className="size-[18px]" aria-hidden />}
          >
            {failed ? "Try again" : "Delete"}
          </Button>
          <Button variant="secondary" disabled={sending} onPress={onClose}>
            Cancel
          </Button>
        </View>
      }
    >
      {failed && (
        <Alert tone="error" title="Couldn’t delete">
          Something went wrong and nothing was deleted. Try again in a moment.
        </Alert>
      )}
      <View className="rounded-2xl border border-slate-200 p-3.5 text-[15px] leading-5 font-semibold text-slate-900">
        {name}
      </View>
      <View className="text-[13.5px] leading-5 text-slate-600">{children}</View>
    </Sheet>
  );
}

export function DocChip({ name, size }: { name: string; size?: string }) {
  return (
    <View className="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-slate-100 px-2 py-1 text-[12px] font-medium text-slate-700">
      <Paperclip className="size-3 shrink-0 text-slate-400" aria-hidden />
      <Text className="truncate">{name}</Text>
      {size && <View className="shrink-0 text-slate-400">{size}</View>}
    </View>
  );
}

export { Alert };

/** Circular progress with a centred label. */
export function Ring({
  pct,
  size = 72,
  stroke = 8,
  color = "var(--color-brand-600)",
  label,
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
  label: string;
  children?: ReactNode;
}) {
  const r = 50 - stroke / 2;
  const c = 2 * Math.PI * r;
  return (
    <View className="relative shrink-0" style={{ width: size, height: size }}>
      <Svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={label}>
        <Circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--color-slate-100)"
          strokeWidth={stroke}
        />
        <Circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(Math.min(100, pct) / 100) * c} ${c}`}
        />
      </Svg>
      <View className="absolute inset-0 grid place-items-center text-center">{children}</View>
    </View>
  );
}
