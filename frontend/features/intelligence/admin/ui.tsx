import { useEffect, useRef, useState, type ReactNode } from "react";
import { ClipboardCheck, GraduationCap, LayoutDashboard, Lock, Radar, ScrollText, Target, Users, type LucideIcon } from "@/components/icons";
import { HeaderActions, TabHeader } from "@/components/app";
import { PageLayout, Skeleton } from "@/components/PageLayout";
import { InitialsAvatar } from "@/components/ui";
import { academicShort, completionOf, scopeSummary, type AStudent } from "@/features/intelligence/admin/data";
import { useSx, type SxNav } from "@/features/intelligence/admin/store";
import { Pressable, Text, View } from "@/components/native";

export * from "@/components/ui";
// Pure presentational pieces shared with the student side so verified/unverified looks identical.
export { Area, CompletionRing, LevelBar, LockedNote, Ring, VerifyBadge } from "@/features/intelligence/student/ui";

const sections: { v: SxNav["v"]; label: string; icon: LucideIcon }[] = [
  { v: "dash", label: "Overview", icon: LayoutDashboard },
  { v: "students", label: "Students", icon: Users },
  { v: "verify", label: "Verification", icon: ClipboardCheck },
  { v: "assessments", label: "Assessments", icon: ScrollText },
  { v: "matching", label: "Matching", icon: Target },
  { v: "reports", label: "Reports", icon: Radar },
];

/** Section shell at the root; pushed page with a back button once drilled in. */
export function Frame({
  title,
  children,
  footer,
  badge,
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Pending verification count shown on the Verification pill. */
  badge?: number;
}) {
  const { root, back, nav, jump, chrome } = useSx();
  if (!root)
    return (
      <PageLayout title={title} onBack={back} footer={footer}>
        <View className="space-y-5">{children}</View>
      </PageLayout>
    );
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <View className="min-w-0 truncate text-[22px] font-bold tracking-tight">Performance Score</View>
        <HeaderActions {...chrome} />
      </TabHeader>
      <View aria-label="Performance Score sections" className="flex-row shrink-0 gap-2 overflow-x-auto bg-white px-5 pb-3 [scrollbar-width:none]">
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
              {s.v === "verify" && badge ? (
                <View className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white text-brand-800" : "bg-rose-500 text-white"}`}>{badge}</View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <View className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-5 pt-4 pb-8 [scrollbar-width:none]">
        <View className="space-y-5">{children}</View>
      </View>
      {footer && <View className="shrink-0 border-t border-slate-100 bg-white px-5 py-3">{footer}</View>}
    </View>
  );
}

export const card = "rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]";

/** Loading and error presets are held for review; retry clears the error. */
export function useGate(loadingKey: string, errorKey: string) {
  const { preset } = useSx();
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

export function Metric({ label, value, tone = "text-slate-900", hint, onClick }: { label: string; value: ReactNode; tone?: string; hint?: string; onClick?: () => void }) {
  const body = (
    <>
      <Text className={`text-[22px] leading-7 font-bold tracking-tight tabular-nums ${tone}`}>{value}</Text>
      <Text className="text-[12px] leading-4 text-slate-500">{label}</Text>
      {hint && <Text className="mt-0.5 text-[11.5px] text-slate-400">{hint}</Text>}
    </>
  );
  return onClick ? (
    <Pressable onPress={onClick} className={`${card} p-3 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none`}>
      {body}
    </Pressable>
  ) : (
    <View className={`${card} p-3`}>{body}</View>
  );
}

export function Pill({ tone, children }: { tone: "amber" | "red" | "emerald" | "sky" | "slate" | "brand"; children: ReactNode }) {
  const t = {
    amber: "bg-amber-50 text-amber-800 ring-amber-200",
    red: "bg-red-50 text-red-700 ring-red-200",
    emerald: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    sky: "bg-sky-50 text-sky-800 ring-sky-200",
    slate: "bg-slate-100 text-slate-600 ring-slate-200",
    brand: "bg-brand-50 text-brand-800 ring-brand-200",
  }[tone];
  return <View className={`inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[11.5px] font-semibold ring-1 ring-inset ${t}`}>{children}</View>;
}

/** Horizontal bar chart rows. Colour is passed per row so verified / unverified can be told apart. */
export function BarRow({ label, value, max = 100, display, color = "bg-brand-500", note }: { label: string; value: number; max?: number; display?: string; color?: string; note?: string }) {
  return (
    <View>
      <View className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px]">
        <View className="min-w-0 truncate font-semibold text-slate-800">{label}</View>
        <View className="shrink-0 tabular-nums text-slate-500">{display ?? value}</View>
      </View>
      <View className="h-2 overflow-hidden rounded-full bg-slate-100" role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <View className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, (value / (max || 1)) * 100)}%` }} />
      </View>
      {note && <Text className="mt-1 text-[12px] text-slate-500">{note}</Text>}
    </View>
  );
}

/** Small column chart for distributions. */
export function Columns({ items, label, color = "bg-brand-500" }: { items: { label: string; value: number }[]; label: string; color?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <View role="img" aria-label={`${label}: ${items.map((i) => `${i.label} ${i.value}`).join(", ")}`}>
      <View className="flex h-24 items-end gap-2">
        {items.map((i) => (
          <View key={i.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <Text className="text-[11.5px] font-semibold tabular-nums text-slate-600">{i.value}</Text>
            <View className={`w-full rounded-t-md ${color}`} style={{ height: `${(i.value / max) * 100}%`, minHeight: i.value ? 4 : 2 }} />
          </View>
        ))}
      </View>
      <View className="mt-1.5 flex gap-2">
        {items.map((i) => (
          <View key={i.label} className="flex-1 text-center text-[11px] text-slate-500">{i.label}</View>
        ))}
      </View>
    </View>
  );
}

export function StudentRow({ s, onClick, right, sub }: { s: AStudent; onClick: () => void; right?: ReactNode; sub?: ReactNode }) {
  const c = completionOf(s).pct;
  return (
    <Pressable onPress={onClick} className="flex w-full items-center gap-3 px-3.5 py-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
      <InitialsAvatar name={s.name} size={40} />
      <View className="min-w-0 flex-1">
        <Text className="block truncate text-[14.5px] font-semibold text-slate-900">{s.name}</Text>
        <Text className="block truncate text-[12.5px] text-slate-500 tabular-nums">{sub ?? `ID ${s.id} · ${academicShort(s.academic)}`}</Text>
      </View>
      {right ?? <Text className={`text-[12.5px] font-semibold tabular-nums ${c >= 70 ? "text-emerald-700" : "text-slate-500"}`}>{c}%</Text>}
    </Pressable>
  );
}

export function ScopeNote() {
  return (
    <View className="flex items-start gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-[12.5px] leading-[18px] text-slate-600">
      <Lock className="mt-px size-3.5 shrink-0 text-slate-400" aria-hidden />
      <Text>
        Scope: {scopeSummary}. Records outside your authorized scope aren’t shown.
      </Text>
    </View>
  );
}

export function GuidanceNote() {
  return (
    <View className="flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-[12.5px] leading-[18px] text-brand-900">
      <GraduationCap className="mt-px size-3.5 shrink-0 text-brand-600" aria-hidden />
      <Text>Match scores are guidance to help you find candidates. They don’t guarantee selection and can’t be edited.</Text>
    </View>
  );
}
