import type { ReactNode } from "react";
import { LoaderCircle } from "@/components/icons";
import { Pressable, Text, type PressableProps } from "@/components/native";

type Variant = "primary" | "secondary" | "ghost" | "inverse" | "inverseOutline";

const variants: Record<Variant, string> = {
  primary:
    "bg-brand-700 text-white shadow-[0_1px_2px_rgb(14_20_51/0.2)] hover:bg-brand-800 active:bg-brand-900 focus-visible:ring-brand-200 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none",
  secondary:
    "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-brand-100 disabled:text-slate-400",
  ghost: "text-brand-700 hover:bg-brand-50 active:bg-brand-100 focus-visible:ring-brand-100",
  inverse:
    "bg-white text-brand-900 hover:bg-brand-50 active:bg-brand-100 focus-visible:ring-white/40",
  inverseOutline:
    "border border-white/35 bg-white/5 text-white backdrop-blur-sm hover:bg-white/10 active:bg-white/15 focus-visible:ring-white/30",
};

type ButtonProps = PressableProps & {
  variant?: Variant;
  loading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
};

export function Button({
  variant = "primary",
  loading = false,
  loadingText,
  icon,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <Pressable
      type={type}
      aria-busy={loading || undefined}
      className={`inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl px-5 text-[15px] font-semibold transition-colors focus-visible:ring-4 focus-visible:outline-none disabled:cursor-not-allowed ${loading ? "pointer-events-none" : ""} ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading ? (
        <>
          <LoaderCircle className="size-[18px] animate-spin" aria-hidden />
          <Text>{loadingText ?? children}</Text>
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </Pressable>
  );
}

export function TextLink({
  children,
  className = "",
  ...rest
}: PressableProps) {
  return (
    <Pressable
      className={`rounded-md text-[14px] font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${className}`}
      {...rest}
    >
      {children}
    </Pressable>
  );
}
