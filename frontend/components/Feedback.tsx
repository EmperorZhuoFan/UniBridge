import type { ReactNode } from "react";
import {
  Check,
  CircleAlert,
  CircleCheck,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "@/components/icons";
import { Text, View } from "@/components/native";

type Tone = "error" | "warning" | "success" | "info";

const tones: Record<Tone, { box: string; icon: LucideIcon; iconColor: string }> = {
  error: {
    box: "border-red-200 bg-red-50 text-red-900",
    icon: CircleAlert,
    iconColor: "text-red-600",
  },
  warning: {
    box: "border-amber-200 bg-amber-50 text-amber-950",
    icon: TriangleAlert,
    iconColor: "text-amber-600",
  },
  success: {
    box: "border-emerald-200 bg-emerald-50 text-emerald-950",
    icon: CircleCheck,
    iconColor: "text-emerald-600",
  },
  info: {
    box: "border-brand-100 bg-brand-50 text-brand-950",
    icon: Info,
    iconColor: "text-brand-600",
  },
};

export function Alert({
  tone,
  title,
  children,
  action,
}: {
  tone: Tone;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  const t = tones[tone];
  const Icon = t.icon;
  return (
    <View
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={`flex gap-3 rounded-xl border p-3.5 ${t.box}`}
    >
      <Icon className={`mt-px size-5 shrink-0 ${t.iconColor}`} aria-hidden />
      <View className="min-w-0 text-[13.5px] leading-5">
        <Text className="font-semibold">{title}</Text>
        {children && <View className="mt-0.5 opacity-85">{children}</View>}
        {action && <View className="mt-2">{action}</View>}
      </View>
    </View>
  );
}

/** Large circular icon used at the top of task screens and confirmations. */
export function IconBadge({
  icon: Icon,
  tone = "brand",
  size = "md",
}: {
  icon: LucideIcon;
  tone?: "brand" | "success";
  size?: "md" | "lg";
}) {
  const colors =
    tone === "success"
      ? "bg-emerald-50 text-emerald-600 ring-emerald-100"
      : "bg-brand-50 text-brand-700 ring-brand-100";
  const dims = size === "lg" ? "size-24 ring-[10px]" : "size-14 ring-[6px]";
  return (
    <View
      className={`grid place-items-center rounded-full ring ${colors} ${dims} ${size === "lg" ? "animate-pop-in" : ""}`}
    >
      <Icon
        className={size === "lg" ? "size-11" : "size-6"}
        strokeWidth={size === "lg" ? 1.75 : 2}
        aria-hidden
      />
    </View>
  );
}

export function Toast({
  children,
  className = "bottom-8",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <View
      role="status"
      className={`animate-screen-in absolute inset-x-5 z-40 flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-[14px] text-white shadow-lg ${className}`}
    >
      <View className="grid size-5 place-items-center rounded-full bg-emerald-500">
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
      </View>
      {children}
    </View>
  );
}
