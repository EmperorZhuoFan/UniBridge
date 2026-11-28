import { useId, type ReactNode } from "react";
import { ChevronDown, CircleAlert, RotateCw, type LucideIcon } from "@/components/icons";
import { Pressable, Select, Text, View, type SelectProps } from "@/components/native";

const avatarTints = [
  "bg-brand-100 text-brand-800",
  "bg-teal-100 text-teal-800",
  "bg-violet-100 text-violet-800",
  "bg-amber-100 text-amber-900",
  "bg-rose-100 text-rose-800",
  "bg-sky-100 text-sky-800",
  "bg-emerald-100 text-emerald-800",
];

export function InitialsAvatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  const tint =
    avatarTints[[...name].reduce((n, ch) => n + ch.charCodeAt(0), 0) % avatarTints.length];
  return (
    <View
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full font-semibold ${tint}`}
      style={{ width: size, height: size }}
    >
      <Text style={{ fontSize: size * 0.36, lineHeight: size * 0.36 * 1.25 }}>{initials}</Text>
    </View>
  );
}

/** Segmented control for switching sub-views within one screen. */
export function Segmented<T extends string>({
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
    <View role="tablist" aria-label={label} className="flex rounded-xl bg-slate-100 p-1">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            role="tab"
            aria-selected={on}
            onPress={() => onChange(o.id)}
            className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg text-[13.5px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none ${on ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
          >
            {o.label}
            {o.count !== undefined && (
              <View
                className={`rounded-full px-1.5 text-[11px] ${on ? "bg-brand-50 text-brand-700" : "bg-slate-200/70 text-slate-500"}`}
              >
                {o.count}
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatTile({
  label,
  value,
  icon: Icon,
  tone = "slate",
}: {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  tone?: "slate" | "rose";
}) {
  return (
    <View className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <View
        className={`grid size-8 place-items-center rounded-lg ${tone === "rose" ? "bg-rose-50 text-rose-600" : "bg-slate-100 text-slate-600"}`}
      >
        <Icon className="size-4" aria-hidden />
      </View>
      <Text className="mt-2.5 text-[22px] leading-7 font-bold tracking-tight text-slate-900">
        {value}
      </Text>
      <Text className="text-[12px] leading-4 text-slate-500">{label}</Text>
    </View>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <View className="flex flex-col items-center px-6 py-10 text-center">
      <View className="grid size-16 place-items-center rounded-full bg-slate-100 text-slate-400 ring-8 ring-slate-50">
        <Icon className="size-7" strokeWidth={1.75} aria-hidden />
      </View>
      <Text className="mt-5 text-[16px] font-semibold text-slate-900">{title}</Text>
      {children && <Text className="mt-1.5 text-[13.5px] leading-5 text-slate-500">{children}</Text>}
      {action && <View className="mt-5">{action}</View>}
    </View>
  );
}

export function ErrorState({
  title,
  children,
  onRetry,
  retrying,
}: {
  title: string;
  children: ReactNode;
  onRetry: () => void;
  retrying?: boolean;
}) {
  return (
    <View
      role="alert"
      className="flex flex-col items-center rounded-2xl border border-red-200 bg-white px-6 py-8 text-center"
    >
      <View className="grid size-12 place-items-center rounded-full bg-red-50 text-red-600">
        <CircleAlert className="size-6" aria-hidden />
      </View>
      <Text className="mt-3 text-[15px] font-semibold text-slate-900">{title}</Text>
      <Text className="mt-1 text-[13.5px] leading-5 text-slate-500">{children}</Text>
      <Pressable
        onPress={onRetry}
        className="mt-4 flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
      >
        <RotateCw className={`size-4 ${retrying ? "animate-spin" : ""}`} aria-hidden />
        {retrying ? "Retrying…" : "Try again"}
      </Pressable>
    </View>
  );
}

/** Native select styled to match TextField; native pickers suit mobile best. */
export function SelectField({
  label,
  error,
  hint,
  icon: Icon,
  children,
  id: idProp,
  onChangeText,
  ...rest
}: Omit<SelectProps, "children" | "onValueChange"> & {
  id?: string;
  onChangeText?: (value: string) => void;
  children?: ReactNode;
  label: string;
  error?: string;
  hint?: ReactNode;
  icon?: LucideIcon;
}) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  return (
    <View>
      <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
        {label}
      </Text>
      <View
        className={`relative flex h-[52px] items-center gap-2.5 rounded-[10px] border bg-white px-3.5 transition focus-within:ring-4 ${error ? "border-red-500 focus-within:ring-red-100" : "border-slate-300 focus-within:border-brand-600 focus-within:ring-brand-100"}`}
      >
        {Icon && (
          <Icon
            className={`size-[18px] shrink-0 ${error ? "text-red-500" : "text-slate-400"}`}
            aria-hidden
          />
        )}
        <Select
          className="h-full min-w-0 flex-1 flex-row items-center bg-transparent pr-6 text-[15px] text-slate-900"
          onValueChange={onChangeText}
          {...rest}
        >
          {children}
        </Select>
        <ChevronDown
          className="pointer-events-none absolute right-3.5 size-[18px] text-slate-400"
          aria-hidden
        />
      </View>
      {error ? (
        <View
          className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-[18px] text-red-600"
        >
          <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
          {error}
        </View>
      ) : hint ? (
        <View className="mt-1.5 text-[13px] leading-[18px] text-slate-500">
          {hint}
        </View>
      ) : null}
    </View>
  );
}

export function ProgressBar({
  value,
  max,
  color = "bg-brand-600",
  label,
}: {
  value: number;
  max: number;
  color?: string;
  label: string;
}) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <View
      className="h-1.5 overflow-hidden rounded-full bg-slate-100"
      role="progressbar"
      aria-label={label}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <View className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
    </View>
  );
}
