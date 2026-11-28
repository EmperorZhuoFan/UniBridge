import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  CircleAlert,
  Clock,
  FileText,
  LayoutDashboard,
  Lock,
  Radar,
  ScrollText,
  Sparkles,
  Target,
  Trophy,
  UserRound,
  Wrench,
  type LucideIcon,
} from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { Skeleton } from "@/components/PageLayout";
import { verifyMeta, type Level, type Verify, levelLabels, type View } from "@/features/intelligence/student/data";
import { useSS } from "@/features/intelligence/student/store";
import { Circle, Pressable, Svg, Text, TextInput, View as NView } from "@/components/native";

export * from "@/components/ui";
export { PageLayout } from "@/components/PageLayout";

const sections: { id: View; label: string; icon: LucideIcon }[] = [
  { id: "ss", label: "Overview", icon: LayoutDashboard },
  { id: "ssProfile", label: "Profile", icon: UserRound },
  { id: "ssSkills", label: "Skills", icon: Wrench },
  { id: "ssProjects", label: "Projects", icon: Trophy },
  { id: "ssAssess", label: "Assessments", icon: ScrollText },
  { id: "ssMatches", label: "Matches", icon: Target },
  { id: "ssReport", label: "Report", icon: Radar },
];

export function SSScreen({
  current,
  unread,
  onModules,
  onNotifications,
  footer,
  children,
}: {
  current: View;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const { jump } = useSS();
  return (
    <NView className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <NView className="min-w-0 truncate text-[22px] font-bold tracking-tight">Performance Score</NView>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <NView aria-label="Performance Score sections" className="flex-row shrink-0 gap-2 overflow-x-auto bg-white px-5 pb-3 [scrollbar-width:none]">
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
      </NView>
      <NView className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-5 pt-4 pb-8 [scrollbar-width:none]">
        <NView className="space-y-5">{children}</NView>
      </NView>
      {footer && <NView className="shrink-0 border-t border-slate-100 bg-white px-5 py-3">{footer}</NView>}
    </NView>
  );
}

export const card =
  "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]";

/** Loading and error presets are held for review; retry clears the error. */
export function useGate(loadingKey: string, errorKey: string) {
  const { preset } = useSS();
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
    <NView className="animate-pulse space-y-3" aria-busy aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <NView key={i} className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </NView>
      ))}
    </NView>
  );
}

const verifyStyle: Record<Verify, { pill: string; icon: LucideIcon }> = {
  verified: { pill: "bg-emerald-50 text-emerald-800 ring-emerald-200", icon: BadgeCheck },
  pending: { pill: "bg-sky-50 text-sky-800 ring-sky-200", icon: Clock },
  unverified: { pill: "bg-slate-100 text-slate-600 ring-slate-200", icon: FileText },
  rejected: { pill: "bg-red-50 text-red-700 ring-red-200", icon: CircleAlert },
};

export function VerifyBadge({ status, size = "sm" }: { status: Verify; size?: "sm" | "md" }) {
  const v = verifyStyle[status];
  const Icon = v.icon;
  return (
    <NView
      className={`inline-flex shrink-0 items-center gap-1 rounded-full font-semibold ring-1 ring-inset ${v.pill} ${size === "md" ? "h-8 px-3 text-[13px]" : "h-6 px-2 text-[11.5px]"}`}
    >
      <Icon className={size === "md" ? "size-4" : "size-3.5"} aria-hidden />
      {verifyMeta[status].label}
    </NView>
  );
}

const levelColor: Record<Verify, string> = {
  verified: "bg-emerald-500",
  pending: "bg-sky-500",
  unverified: "bg-slate-400",
  rejected: "bg-red-400",
};

/** Four-step proficiency bar. Colour follows verification so the two read together. */
export function LevelBar({ level, status }: { level: Level; status: Verify }) {
  return (
    <NView className="flex items-center gap-2" role="img" aria-label={`${levelLabels[level - 1]}, level ${level} of 4`}>
      <NView className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <NView key={i} className={`h-1.5 w-6 rounded-full ${i <= level ? levelColor[status] : "bg-slate-200"}`} />
        ))}
      </NView>
      <Text className="text-[12px] font-medium text-slate-600">{levelLabels[level - 1]}</Text>
    </NView>
  );
}

/**
 * Circular progress ring. Geometry is expressed in viewBox units so the ring scales to any size;
 * pass `className` (e.g. responsive size utilities) to override the fixed `size`.
 * The track sits behind the arc and children are centred inside the inner circle.
 */
export function Ring({
  pct,
  size = 72,
  stroke = 7,
  tone = "stroke-brand-500",
  track = "stroke-slate-200",
  className,
  children,
  label,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  tone?: string;
  track?: string;
  className?: string;
  children?: ReactNode;
  label: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  return (
    <NView
      className={`relative shrink-0 ${className ?? ""}`}
      style={className ? undefined : { width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <Svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={track} />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped / 100)}
          className={tone}
        />
      </Svg>
      <NView className="absolute inset-0 flex items-center justify-center text-center">{children}</NView>
    </NView>
  );
}

/**
 * Profile completion donut: the percentage is centred inside the ring and the "complete" caption
 * sits beneath it, so nothing competes for the space inside the circle. Scales with the viewport.
 */
export function CompletionRing({
  pct,
  tone = "stroke-brand-500",
  track = "stroke-slate-200",
  valueClass = "text-slate-900",
  captionClass = "text-slate-500",
  label = `Profile ${pct}% complete`,
}: {
  pct: number;
  tone?: string;
  track?: string;
  valueClass?: string;
  captionClass?: string;
  label?: string;
}) {
  return (
    <NView className="flex shrink-0 flex-col items-center gap-1.5">
      <Ring pct={pct} size={100} stroke={10} tone={tone} track={track} label={label} className="size-[76px] min-[390px]:size-[88px]">
        <Text className={`text-[20px] leading-none font-bold tracking-tight tabular-nums min-[390px]:text-[23px] ${valueClass}`}>{pct}%</Text>
      </Ring>
      <Text className={`text-[11.5px] leading-none font-medium ${captionClass}`}>complete</Text>
    </NView>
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
  max,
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
  max?: number;
}) {
  return (
    <NView>
      <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
        {label}
      </Text>
      <TextInput
        multiline numberOfLines={rows}
        value={value}
        maxLength={max}
        disabled={disabled}
        placeholder={placeholder}
        onChangeText={(text) => onChange(text)}
        className={`w-full resize-none rounded-[10px] border px-3.5 py-3 text-[15px] leading-[22px] outline-none transition placeholder:text-slate-400 focus:ring-4 disabled:bg-slate-50 ${error ? "border-red-500 focus:ring-red-100" : "border-slate-300 focus:border-brand-600 focus:ring-brand-100"}`}
      />
      <Text className={`mt-1 text-[13px] ${error ? "text-red-600" : "text-slate-400"}`}>
        {error ?? hint ?? `${value.trim().length}${max ? ` / ${max}` : ""} characters`}
      </Text>
    </NView>
  );
}

export function LockedNote({ children }: { children: ReactNode }) {
  return (
    <NView className="flex items-start gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-[12.5px] leading-[18px] text-slate-600">
      <Lock className="mt-px size-3.5 shrink-0 text-slate-400" aria-hidden />
      <Text>{children}</Text>
    </NView>
  );
}

export function Metric({ label, value, tone = "text-slate-900", hint }: { label: string; value: ReactNode; tone?: string; hint?: string }) {
  return (
    <NView className={`${card} p-3`}>
      <Text className={`text-[22px] leading-7 font-bold tracking-tight tabular-nums ${tone}`}>{value}</Text>
      <Text className="text-[12px] leading-4 text-slate-500">{label}</Text>
      {hint && <Text className="mt-0.5 text-[11.5px] text-slate-400">{hint}</Text>}
    </NView>
  );
}

export function GuidanceNote() {
  return (
    <NView className="flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-[12.5px] leading-[18px] text-brand-900">
      <Sparkles className="mt-px size-3.5 shrink-0 text-brand-600" aria-hidden />
      <Text>Match scores are guidance based on your profile. They don’t guarantee selection; every decision is made by the organizer.</Text>
    </NView>
  );
}
