import { useBackPress } from "@/hooks/useBackPress";
import type { ViewRef } from "@/components/native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  BookOpenCheck,
  BriefcaseBusiness,
  Crown,
  GraduationCap,
  Search,
  ShieldCheck,
  X,
  type LucideIcon,
} from "@/components/icons";
import { IconButton, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import type { Department, Role, User, UserStatus } from "@/features/superadmin/data";
import { Circle, Defs, Image, Line, LinearGradient, Path, Pressable, Stop, Svg, Text, TextInput, View } from "@/components/native";

/* ---------- identity: roles, status, super-admin marker ---------- */

export const roleMeta: Record<
  Role,
  { label: string; plural: string; badge: string; tile: string; bar: string; icon: LucideIcon }
> = {
  student: {
    label: "Student",
    plural: "Students",
    badge: "bg-sky-50 text-sky-700",
    tile: "bg-sky-50 text-sky-700",
    bar: "bg-sky-500",
    icon: GraduationCap,
  },
  professor: {
    label: "Professor",
    plural: "Professors",
    badge: "bg-violet-50 text-violet-700",
    tile: "bg-violet-50 text-violet-700",
    bar: "bg-violet-500",
    icon: BookOpenCheck,
  },
  employee: {
    label: "Employee",
    plural: "Employees",
    badge: "bg-teal-50 text-teal-700",
    tile: "bg-teal-50 text-teal-700",
    bar: "bg-teal-500",
    icon: BriefcaseBusiness,
  },
  admin: {
    label: "Admin",
    plural: "Admins",
    badge: "bg-amber-50 text-amber-800",
    tile: "bg-amber-50 text-amber-700",
    bar: "bg-amber-500",
    icon: ShieldCheck,
  },
  super: {
    label: "Super Admin",
    plural: "Super admins",
    badge: "bg-brand-900 text-accent-300",
    tile: "bg-brand-900 text-accent-300",
    bar: "bg-brand-900",
    icon: Crown,
  },
};

export function RoleBadge({ role }: { role: Role }) {
  const m = roleMeta[role];
  const Icon = m.icon;
  return (
    <View
      className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${m.badge}`}
    >
      {(role === "super" || role === "admin") && <Icon className="size-3" aria-hidden />}
      {m.label}
    </View>
  );
}

const statusMeta: Record<UserStatus, { label: string; cls: string; dot: string }> = {
  active: { label: "Active", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  inactive: { label: "Deactivated", cls: "bg-slate-100 text-slate-600", dot: "bg-slate-400" },
  pending: { label: "Invited", cls: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
};

export function StatusPill({ status }: { status: UserStatus }) {
  const m = statusMeta[status];
  return (
    <View
      className={`inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${m.cls}`}
    >
      <View className={`size-1.5 rounded-full ${m.dot}`} aria-hidden />
      {m.label}
    </View>
  );
}

/** Marks controls that exist only for the Super Admin and never appear for regular admins. */
export function SuperOnlyTag({ className = "" }: { className?: string }) {
  return (
    <View
      className={`inline-flex shrink-0 items-center gap-1 rounded-md bg-brand-900 px-1.5 py-0.5 text-[10.5px] font-semibold tracking-wide text-accent-300 uppercase ${className}`}
    >
      <Crown className="size-3" aria-hidden />
      Super admin only
    </View>
  );
}

export function UserAvatar({ size = 44 }: { user: Pick<User, "name">; size?: number }) {
  return <View className="shrink-0 rounded-full bg-slate-200" style={{ width: size, height: size }} />;
}

export function DeptBadge({ dept }: { dept?: Department }) {
  if (!dept)
    return (
      <View className="inline-flex rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-semibold text-slate-500">
        Unassigned
      </View>
    );
  return (
    <View
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${dept.tint}`}
    >
      {dept.short}
    </View>
  );
}

/* ---------- inputs ---------- */

export function SearchField({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <View className="flex h-12 items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-3.5 focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-100">
      <Search className="size-[18px] shrink-0 text-slate-400" aria-hidden />
      <TextInput
        aria-label={label}
        value={value}
        onChangeText={(text) => onChange(text)}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <Pressable
          onPress={() => onChange("")}
          aria-label="Clear search"
          className="grid size-7 place-items-center rounded-full text-slate-400 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
        >
          <X className="size-4" aria-hidden />
        </Pressable>
      )}
    </View>
  );
}

export function FilterChips<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { id: T; label: string; count?: number }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <View
      role="tablist"
      aria-label={label}
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-0.5 [scrollbar-width:none]"
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            role="tab"
            aria-selected={on}
            onPress={() => onChange(o.id)}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            {o.label}
            {o.count !== undefined && (
              <Text className={`text-[12px] tabular-nums ${on ? "text-white/70" : "text-slate-400"}`}>
                {o.count}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      className={`flex items-start gap-3 py-3 ${disabled ? "opacity-60" : ""}`}
    >
      <View
        aria-hidden
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100 ${checked ? "border-brand-700 bg-brand-700" : "border-slate-300 bg-white"}`}
      >
        {checked && (
          <Svg viewBox="0 0 12 12" className="size-3" fill="none">
            <Path d="M2.5 6.2l2.3 2.3 4.7-5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        )}
      </View>
      <Text>
        <Text className="block text-[14.5px] font-medium text-slate-900">{label}</Text>
        {description && (
          <Text className="block text-[12.5px] leading-[18px] text-slate-500">{description}</Text>
        )}
      </Text>
    </Pressable>
  );
}

/* ---------- sheets ---------- */

export function Sheet({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  // Android back dismisses the sheet (the native counterpart of Escape).
  useBackPress(() => onClose());
  return (
    <View className="absolute inset-0 z-50 flex flex-col justify-end">
      <Pressable
        aria-label="Close"
        onPress={onClose}
        className="animate-[fade-in_0.2s_ease-out] absolute inset-0 bg-slate-950/45"
      />
      <View
        role="dialog"
        aria-modal
        aria-label={title}
        className="animate-[sheet-up_0.32s_cubic-bezier(0.2,0.8,0.2,1)] relative max-h-[86%] overflow-y-auto rounded-t-[28px] bg-white px-5 pt-2.5 pb-9 shadow-2xl outline-none [scrollbar-width:none]"
      >
        <View className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" aria-hidden />
        <View className="mt-4 flex items-start justify-between gap-3">
          <View>
            <Text className="text-[19px] font-bold tracking-tight">{title}</Text>
            {subtitle && <Text className="mt-0.5 text-[13px] leading-5 text-slate-500">{subtitle}</Text>}
          </View>
          <Pressable
            onPress={onClose}
            aria-label="Close"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            <X className="size-5" aria-hidden />
          </Pressable>
        </View>
        <View className="mt-4">{children}</View>
      </View>
    </View>
  );
}

/** Confirmation for sensitive super-admin actions, with loading and failure states. */
export function ConfirmSheet({
  title,
  body,
  confirmLabel,
  loadingLabel,
  danger,
  loading,
  error,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  body: ReactNode;
  confirmLabel: string;
  loadingLabel: string;
  danger?: boolean;
  loading?: boolean;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <Sheet title={title} onClose={onClose}>
      <Text className="text-[14.5px] leading-6 text-slate-600">{body}</Text>
      {children}
      {error && (
        <View className="mt-4">
          <Alert tone="error" title="Couldn’t complete the action">
            {error}
          </Alert>
        </View>
      )}
      <View className="mt-6 flex gap-3">
        <Button variant="secondary" onPress={onClose} disabled={loading} className="flex-1">
          Cancel
        </Button>
        <Button
          onPress={onConfirm}
          loading={loading}
          loadingText={loadingLabel}
          className={`flex-[1.4] ${danger ? "bg-red-600 hover:bg-red-700 active:bg-red-800 focus-visible:ring-red-100" : ""}`}
        >
          {error ? "Try again" : confirmLabel}
        </Button>
      </View>
    </Sheet>
  );
}

/* ---------- misc ---------- */

export function useTimeout() {
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return (fn: () => void, ms: number) => {
    clearTimeout(t.current);
    t.current = setTimeout(fn, ms);
  };
}

export function useLoadState(preset: string, loadingPresets = ["loading"], errorPresets = ["error"]) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    loadingPresets.includes(preset) ? "loading" : errorPresets.includes(preset) ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const later = useTimeout();
  return {
    state,
    retrying,
    retry() {
      setRetrying(true);
      later(() => {
        setRetrying(false);
        setState("ready");
      }, 1200);
    },
  };
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <View
          key={i}
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5"
        >
          <View className="size-11 rounded-full bg-slate-200" />
          <View className="flex-1 space-y-2">
            <View className="block h-3.5 w-2/3 rounded bg-slate-200" />
            <View className="block h-3 w-1/2 rounded bg-slate-100" />
          </View>
        </View>
      ))}
    </View>
  );
}

export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <View className="flex items-start justify-between gap-4 py-2.5 text-[14px]">
      <View className="shrink-0 text-slate-500">{label}</View>
      <View className="min-w-0 text-right font-medium break-words text-slate-900">{value}</View>
    </View>
  );
}

export function Kpi({
  icon: Icon,
  label,
  value,
  note,
  tone = "slate",
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note?: string;
  tone?: "slate" | "brand" | "amber" | "emerald" | "rose";
  onClick?: () => void;
}) {
  const tones = {
    slate: "bg-slate-100 text-slate-600",
    brand: "bg-brand-50 text-brand-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-600",
  };
  const className = `rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] ${onClick ? "hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none" : ""}`;
  const content = (
    <>
      <View className={`grid size-8 place-items-center rounded-lg ${tones[tone]}`}>
        <Icon className="size-4" aria-hidden />
      </View>
      <Text className="mt-2.5 text-[23px] leading-7 font-bold tracking-tight text-slate-900 tabular-nums">
        {value}
      </Text>
      <Text className="text-[12px] leading-4 text-slate-500">{label}</Text>
      {note && <Text className="mt-1 text-[11.5px] leading-4 text-slate-400">{note}</Text>}
    </>
  );
  return onClick ? (
    <Pressable onPress={onClick} className={className}>
      {content}
    </Pressable>
  ) : (
    <View className={className}>{content}</View>
  );
}

/* ---------- charts ---------- */

export function Donut({
  segments,
  center,
  sub,
  label,
  size = 124,
}: {
  segments: { value: number; color: string }[];
  center: string;
  sub: string;
  label: string;
  size?: number;
}) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  const r = 38;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <View className="relative shrink-0" style={{ width: size, height: size }}>
      <Svg viewBox="0 0 100 100" className="size-full -rotate-90" role="img" aria-label={label}>
        <Circle cx="50" cy="50" r={r} fill="none" stroke="var(--color-slate-100)" strokeWidth="12" />
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const el = (
            <Circle
              key={i}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={s.color}
              strokeWidth="12"
              strokeDasharray={`${Math.max(len - 1.5, 0)} ${c - Math.max(len - 1.5, 0)}`}
              strokeDashoffset={-offset}
            />
          );
          offset += len;
          return el;
        })}
      </Svg>
      <View className="absolute inset-0 flex flex-col items-center justify-center">
        <Text className="text-[21px] leading-none font-bold tracking-tight tabular-nums">{center}</Text>
        <Text className="mt-1 text-[11px] text-slate-500">{sub}</Text>
      </View>
    </View>
  );
}

export function StackBar({
  parts,
  className = "h-2",
}: {
  parts: { value: number; className: string }[];
  className?: string;
}) {
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  return (
    <View className={`flex gap-0.5 overflow-hidden rounded-full ${className}`} aria-hidden>
      {parts.map((p, i) => (
        <Text key={i} className={p.className} style={{ width: `${(p.value / total) * 100}%` }} />
      ))}
    </View>
  );
}

export function BarChart({
  data,
}: {
  data: { label: string; submitted: number; resolved: number }[];
}) {
  const max = Math.max(...data.flatMap((d) => [d.submitted, d.resolved]));
  const step = max > 100 ? 100 : 10;
  const top = Math.ceil(max / step) * step;
  return (
    <View>
      <View
        className="relative h-40"
        role="img"
        aria-label={data
          .map((d) => `${d.label}: ${d.submitted} submitted, ${d.resolved} resolved`)
          .join("; ")}
      >
        {[0, 0.5, 1].map((t) => (
          <View
            key={t}
            className="absolute inset-x-0 flex items-center gap-2"
            style={{ bottom: `${t * 100}%` }}
            aria-hidden
          >
            <View className="w-8 -translate-y-1/2 text-right text-[10.5px] text-slate-400 tabular-nums">
              {Math.round(top * t)}
            </View>
            <View className="h-px flex-1 -translate-y-1/2 bg-slate-100" />
          </View>
        ))}
        <View
          className="absolute inset-y-0 right-0 left-10 flex items-end justify-around gap-1"
          aria-hidden
        >
          {data.map((d) => (
            <View key={d.label} className="flex h-full flex-1 items-end justify-center gap-0.5">
              <View
                className="w-full max-w-3 rounded-t-[4px] bg-brand-600"
                style={{ height: `${(d.submitted / top) * 100}%` }}
              />
              <View
                className="w-full max-w-3 rounded-t-[4px] bg-emerald-400"
                style={{ height: `${(d.resolved / top) * 100}%` }}
              />
            </View>
          ))}
        </View>
      </View>
      <View className="mt-2 ml-10 flex justify-around" aria-hidden>
        {data.map((d) => (
          <View key={d.label} className="flex-1 text-center text-[11px] text-slate-500">
            {d.label}
          </View>
        ))}
      </View>
    </View>
  );
}

/** Smooth-edged area chart for a single series. */
export function AreaChart({ data }: { data: { label: string; value: number }[] }) {
  const W = 300;
  const H = 120;
  const min = Math.min(...data.map((d) => d.value)) * 0.85;
  const max = Math.max(...data.map((d) => d.value)) * 1.05;
  const pts = data.map((d, i) => [
    (i / (data.length - 1)) * W,
    H - ((d.value - min) / (max - min)) * (H - 12) - 6,
  ]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <View>
      <Svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-32 w-full overflow-visible"
        preserveAspectRatio="none"
        role="img"
        aria-label={data.map((d) => `${d.label}: ${d.value.toLocaleString()} active users`).join("; ")}
      >
        <Defs>
          <LinearGradient id="area-fill" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor="var(--color-brand-500)" stopOpacity="0.28" />
            <Stop offset="1" stopColor="var(--color-brand-500)" stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {[0.25, 0.5, 0.75].map((t) => (
          <Line key={t} x1="0" x2={W} y1={H * t} y2={H * t} stroke="var(--color-slate-100)" strokeWidth="1" />
        ))}
        <Path d={`${line} L${W} ${H} L0 ${H} Z`} fill="url(#area-fill)" />
        <Path
          d={line}
          fill="none"
          stroke="var(--color-brand-600)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </Svg>
      <View className="mt-2 flex justify-between" aria-hidden>
        {data.map((d) => (
          <Text key={d.label} className="text-[11px] text-slate-500">
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export function Sparkbars({ values, label }: { values: number[]; label: string }) {
  const max = Math.max(...values, 1);
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  return (
    <View role="img" aria-label={label}>
      <View className="flex h-16 items-end gap-1.5" aria-hidden>
        {values.map((v, i) => (
          <View
            key={i}
            className={`flex-1 rounded-t-md ${v ? "bg-brand-500" : "bg-slate-200"}`}
            style={{ height: `${Math.max((v / max) * 100, 6)}%` }}
          />
        ))}
      </View>
      <View className="mt-1.5 flex gap-1.5" aria-hidden>
        {days.map((d, i) => (
          <View key={i} className="flex-1 text-center text-[10.5px] text-slate-400">
            {d}
          </View>
        ))}
      </View>
    </View>
  );
}

export function useToastState(initial?: string) {
  const [toast, setToast] = useState<string | undefined>(initial);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(undefined), 2800);
    return () => clearTimeout(t);
  }, [toast]);
  return [toast, setToast] as const;
}

export function TitleHeader({
  title,
  unread,
  onNotifications,
}: {
  title: string;
  unread: number;
  onNotifications: () => void;
}) {
  return (
    <TabHeader>
      <View className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight">
        {title}
        <View className="grid size-6 place-items-center rounded-md bg-brand-900 text-accent-300">
          <Crown className="size-3.5" aria-label="Super admin area" />
        </View>
      </View>
      <IconButton label="Notifications" onClick={onNotifications} badge={unread}>
        <Bell className="size-5" aria-hidden />
      </IconButton>
    </TabHeader>
  );
}
