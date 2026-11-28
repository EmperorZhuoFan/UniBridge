import type { SubmitEvent } from "@/components/native";
import type { ReactNode } from "react";
import { ArrowLeft } from "@/components/icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Form, KeyboardShell, Pressable, Text, View } from "@/components/native";

/** Spacer that reserves room for the device status bar. */
export function SafeTop() {
  const insets = useSafeAreaInsets();
  return <View className="shrink-0" style={{ height: Math.max(insets.top, 12) + 4 }} />;
}

export function BackButton({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return (
    <Pressable
      onPress={onClick}
      aria-label={label}
      className="-ml-2 grid size-11 place-items-center rounded-full text-slate-700 hover:bg-slate-100 active:bg-slate-200 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <ArrowLeft className="size-[22px]" aria-hidden />
    </Pressable>
  );
}

/**
 * Shared shell for light auth screens: header with back action, scrollable body,
 * and an optional pinned footer. Renders as a <form> when onSubmit is given.
 */
export function AuthLayout({
  onBack,
  headerTitle,
  children,
  footer,
  onSubmit,
}: {
  onBack?: () => void;
  headerTitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  onSubmit?: (e: SubmitEvent) => void;
}) {
  const body = (
    <>
      <View className="flex-1 overflow-y-auto px-6 pb-6 [scrollbar-width:none]">{children}</View>
      {footer && <View className="shrink-0 px-6 pt-3 pb-8">{footer}</View>}
    </>
  );
  return (
    <KeyboardShell className="relative flex-1 bg-white">
      <View
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(120%_100%_at_100%_0%,var(--color-brand-50),transparent_70%)]"
      />
      <SafeTop />
      <View className="relative flex h-12 shrink-0 items-center gap-2 px-4">
        {onBack && <BackButton onClick={onBack} />}
        {headerTitle && <Text className="text-[15px] font-semibold text-slate-900">{headerTitle}</Text>}
      </View>
      {onSubmit ? (
        <Form onSubmit={onSubmit} className="relative flex min-h-0 flex-1 flex-col">
          {body}
        </Form>
      ) : (
        <View className="relative flex min-h-0 flex-1 flex-col">{body}</View>
      )}
    </KeyboardShell>
  );
}

export function ScreenTitle({ title, subtitle }: { title: string; subtitle: ReactNode }) {
  return (
    <View>
      <Text className="text-[26px] leading-8 font-bold tracking-tight text-slate-900">{title}</Text>
      <Text className="mt-2 text-[15px] leading-6 text-slate-600">{subtitle}</Text>
    </View>
  );
}
