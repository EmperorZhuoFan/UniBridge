import { useRef, type ReactNode } from "react";
import { useBackPress } from "@/hooks/useBackPress";
import { Pressable, Text, View } from "@/components/native";

/** Bottom sheet shell shared by filter and confirmation sheets. */
export function Sheet({
  title,
  titleId,
  onClose,
  action,
  children,
  footer,
  dismissible = true,
}: {
  title: string;
  titleId: string;
  onClose: () => void;
  action?: ReactNode;
  children: ReactNode;
  footer: ReactNode;
  /** When false, the scrim and Escape do nothing (e.g. while sending). */
  dismissible?: boolean;
}) {
  const closeRef = useRef(dismissible ? onClose : () => {});
  closeRef.current = dismissible ? onClose : () => {};
  // Android back dismisses the sheet unless it is locked (e.g. while sending).
  useBackPress(() => closeRef.current());
  return (
    <View className="absolute inset-0 z-50 flex flex-col justify-end">
      <View className="absolute inset-0 animate-[fade-in_0.2s_ease-out] bg-slate-950/45">
        <Pressable
          aria-label={`Close ${title.toLowerCase()}`}
          onPress={() => closeRef.current()}
          className="absolute inset-0"
        />
      </View>
      <View
        role="dialog"
        aria-modal
        className="relative flex max-h-[88%] animate-[sheet-up_0.32s_cubic-bezier(0.2,0.8,0.2,1)] flex-col rounded-t-[28px] bg-white shadow-2xl outline-none"
      >
        <View className="px-5 pt-2.5">
          <View className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" aria-hidden />
          <View className="mt-4 flex items-center justify-between">
            <Text className="text-[19px] font-bold tracking-tight">
              {title}
            </Text>
            {action}
          </View>
        </View>
        <View className="flex-1 space-y-5 overflow-y-auto px-5 pt-4 pb-4 [scrollbar-width:none]">
          {children}
        </View>
        <View className="border-t border-slate-100 px-5 pt-3 pb-8">{footer}</View>
      </View>
    </View>
  );
}

export function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <Text className="mb-2.5 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
        {title}
      </Text>
      <View className="flex flex-wrap gap-2">{children}</View>
    </View>
  );
}

export function ToggleChip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      aria-selected={on}
      onPress={onClick}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
    >
      {children}
    </Pressable>
  );
}
