import type { ReactNode } from "react";
import { BackButton, SafeTop } from "@/components/AuthLayout";
import { KeyboardShell, View } from "@/components/native";

/** Pushed-screen shell: back header, scrollable grey body, optional pinned footer. */
export function PageLayout({
  title,
  onBack,
  backLabel,
  children,
  footer,
  tone = "grey",
}: {
  title?: string;
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
  footer?: ReactNode;
  tone?: "grey" | "white";
}) {
  return (
    <KeyboardShell className="flex min-h-0 flex-1 flex-col bg-white">
      <SafeTop />
      <View className="flex h-12 shrink-0 items-center gap-2 px-4">
        {onBack && <BackButton onClick={onBack} label={backLabel} />}
        {title && (
          <View className="min-w-0 truncate text-[17px] font-semibold tracking-tight text-slate-900">
            {title}
          </View>
        )}
      </View>
      <View
        className={`min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-6 [scrollbar-width:none] ${tone === "grey" ? "bg-slate-50" : "bg-white"}`}
      >
        {children}
      </View>
      {footer && (
        <View className="shrink-0 border-t border-slate-100 bg-white px-5 pt-3 pb-8">{footer}</View>
      )}
    </KeyboardShell>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <View className={`rounded-md bg-slate-200/80 ${className}`} />;
}
