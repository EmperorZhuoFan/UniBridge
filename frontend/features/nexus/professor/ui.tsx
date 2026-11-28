import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  Megaphone,
  Presentation,
  Trash2,
  UserCheck,
  Video,
  type LucideIcon,
} from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { PageLayout, Skeleton } from "@/components/PageLayout";
import { Sheet, ToggleChip } from "@/components/Sheet";
import { Button } from "@/components/Button";
import { courseById, courses } from "@/features/professor/data";
import { useNx, type MaterialKind, type NxNav } from "@/features/nexus/professor/store";
import { Pressable, Text, TextInput, View } from "@/components/native";

export * from "@/components/ui";

const sections: { v: NxNav["v"]; label: string; icon: LucideIcon }[] = [
  { v: "dash", label: "Dashboard", icon: LayoutDashboard },
  { v: "courses", label: "Courses", icon: Library },
  { v: "assigns", label: "Assignments", icon: ClipboardList },
  { v: "grades", label: "Grades", icon: GraduationCap },
  { v: "attend", label: "Attendance", icon: UserCheck },
  { v: "news", label: "Announcements", icon: Megaphone },
];

/**
 * Screen shell. At the root of a section it shows the Nexus header and section pills;
 * once the professor drills in, it becomes a pushed page with a back button.
 */
export function Frame({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { root, back, nav, jump, chrome } = useNx();
  if (!root)
    return (
      <PageLayout title={title} onBack={back} footer={footer}>
        {children}
      </PageLayout>
    );
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <View className="min-w-0 truncate text-[22px] font-bold tracking-tight">Academic System</View>
        <HeaderActions {...chrome} />
      </TabHeader>
      <View
        aria-label="Academic System sections"
        className="flex-row shrink-0 gap-2 overflow-x-auto bg-white px-5 pb-3 [scrollbar-width:none]"
      >
        {sections.map((s) => {
          const on = s.v === nav.v;
          const Icon = s.icon;
          return (
            <Pressable
              key={s.v}
              onPress={() => !on && jump(s.v)}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              <Icon className="size-4" aria-hidden />
              {s.label}
            </Pressable>
          );
        })}
      </View>
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-4 pb-8 [scrollbar-width:none]">
        {children}
      </View>
      {footer && <View className="shrink-0 border-t border-slate-100 bg-white px-5 py-3">{footer}</View>}
    </View>
  );
}

/** Pushed pages already pad their body; main pages pad inside Frame. Both want the same stack rhythm. */
export function Stack({ children }: { children: ReactNode }) {
  return <View className="space-y-5">{children}</View>;
}

/** Loading and error presets are held so the states can be reviewed; retry clears the error. */
export function useGate(loadingKey: string, errorKey: string) {
  const { preset } = useNx();
  const [errored, setErrored] = useState(preset === errorKey);
  const [retrying, setRetrying] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return {
    loading: preset === loadingKey,
    errored,
    retrying,
    retry: () => {
      setRetrying(true);
      t.current = setTimeout(() => {
        setRetrying(false);
        setErrored(false);
      }, 900);
    },
  };
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View className="animate-pulse space-y-3" aria-busy aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </View>
      ))}
    </View>
  );
}

export function CourseTag({ id }: { id: string }) {
  const c = courseById[id];
  return (
    <View className={`inline-flex shrink-0 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${c.tint}`}>
      {c.code}
    </View>
  );
}

/** Course filter. Only the courses assigned to this professor are ever offered. */
export function CourseChips({
  value,
  onChange,
  all = true,
}: {
  value: string;
  onChange: (id: string) => void;
  all?: boolean;
}) {
  return (
    <View
      role="group"
      aria-label="Course"
      className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]"
    >
      {all && (
        <ToggleChip on={value === "all"} onClick={() => onChange("all")}>
          All courses
        </ToggleChip>
      )}
      {courses.map((c) => (
        <ToggleChip key={c.id} on={value === c.id} onClick={() => onChange(c.id)}>
          {c.code}
        </ToggleChip>
      ))}
    </View>
  );
}

export const kindMeta: Record<MaterialKind, { label: string; icon: LucideIcon; tone: string }> = {
  slides: { label: "Slides", icon: Presentation, tone: "bg-amber-50 text-amber-600" },
  pdf: { label: "PDF", icon: FileText, tone: "bg-rose-50 text-rose-500" },
  doc: { label: "Document", icon: FileText, tone: "bg-sky-50 text-sky-600" },
  video: { label: "Video", icon: Video, tone: "bg-violet-50 text-violet-600" },
};

export function IconAction({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable
      aria-label={label}
      onPress={onClick}
      className={`grid size-10 shrink-0 place-items-center rounded-full transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${danger ? "text-slate-400 hover:bg-red-50 hover:text-red-600" : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"}`}
    >
      <Icon className="size-[18px]" aria-hidden />
    </Pressable>
  );
}

export function Area({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  rows = 4,
  placeholder,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  rows?: number;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <View>
      <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
        {label}
      </Text>
      <TextInput
        multiline numberOfLines={rows}
        value={value}
        disabled={disabled}
        placeholder={placeholder}
        onChangeText={(text) => onChange(text)}
        className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 ${error ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
      />
      <Text className={`mt-1 text-[13px] ${error ? "text-red-600" : "text-slate-400"}`}>
        {error ?? hint ?? `${value.trim().length} characters`}
      </Text>
    </View>
  );
}

export function ConfirmSheet({
  title,
  confirmLabel,
  busy,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  confirmLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Sheet
      title={title}
      titleId="nx-confirm"
      onClose={onClose}
      dismissible={!busy}
      footer={
        <View className="space-y-2.5">
          <Pressable
            onPress={onConfirm}
            disabled={busy}
            className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:outline-none disabled:opacity-60"
          >
            <Trash2 className="size-[18px]" aria-hidden />
            {busy ? "Removing…" : confirmLabel}
          </Pressable>
          <Button variant="secondary" onPress={onClose} disabled={busy}>
            Cancel
          </Button>
        </View>
      }
    >
      <Text className="text-[14px] leading-[22px] text-slate-600">{children}</Text>
    </Sheet>
  );
}

export function Metric({ label, value, tone = "text-slate-900" }: { label: string; value: ReactNode; tone?: string }) {
  return (
    <View className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <Text className={`text-[22px] leading-7 font-bold tracking-tight tabular-nums ${tone}`}>{value}</Text>
      <Text className="text-[12px] leading-4 text-slate-500">{label}</Text>
    </View>
  );
}

export function Pill({ tone, children }: { tone: "amber" | "red" | "emerald" | "sky" | "slate"; children: ReactNode }) {
  const t = {
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    sky: "bg-sky-50 text-sky-800 ring-sky-200",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
  }[tone];
  return (
    <View className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[11.5px] font-semibold ring-1 ring-inset ${t}`}>
      {children}
    </View>
  );
}

export const cardCls =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]";
export { CalendarDays };
