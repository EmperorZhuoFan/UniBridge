import type { ReactNode } from "react";
import type { ImageSourcePropType } from "react-native";
import { useBackPress } from "@/hooks/useBackPress";
import { Bell, ChevronRight, LayoutGrid, X } from "@/components/icons";
import { SafeTop } from "@/components/AuthLayout";
import { modules, type Module, type ModuleId } from "@/services/mock/modules";
import { Image, Pressable, Text, View } from "@/components/native";

export function Avatar({
  src,
  size = 40,
  ring = false,
}: {
  src?: ImageSourcePropType;
  size?: number;
  ring?: boolean;
}) {
  return (
    <View
      className={`shrink-0 overflow-hidden rounded-full ${ring ? "ring-4 ring-white" : ""}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image source={src} alt="" className="size-full" />
      ) : (
        <View className="size-full bg-slate-200" />
      )}
    </View>
  );
}

export function IconButton({
  label,
  onClick,
  children,
  badge,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  badge?: number;
}) {
  return (
    <Pressable
      onPress={onClick}
      aria-label={badge ? `${label}, ${badge} unread` : label}
      className="relative grid size-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      {children}
      {badge ? (
        <View className="absolute -top-0.5 -right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-rose-500 px-1 text-[10.5px] font-bold text-white ring-2 ring-white">
          {badge > 9 ? "9+" : badge}
        </View>
      ) : null}
    </Pressable>
  );
}

/** Modules launcher + notifications, shown in the header of every tab. */
export function HeaderActions({
  unread,
  onModules,
  onNotifications,
}: {
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  return (
    <View className="flex items-center gap-2">
      <IconButton label="All modules" onClick={onModules}>
        <LayoutGrid className="size-5" aria-hidden />
      </IconButton>
      <IconButton label="Notifications" onClick={onNotifications} badge={unread}>
        <Bell className="size-5" aria-hidden />
      </IconButton>
    </View>
  );
}

/** Fixed top area for tab screens; content scrolls beneath it. */
export function TabHeader({ children }: { children: ReactNode }) {
  return (
    <View className="shrink-0 bg-white">
      <SafeTop />
      <View className="flex h-16 items-center justify-between gap-3 px-5">{children}</View>
    </View>
  );
}

export function SectionHeader({
  title,
  meta,
  action,
}: {
  title: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <View className="mb-3 flex items-end justify-between gap-3">
      <Text className="text-[17px] font-semibold tracking-tight text-slate-900">
        {title}
        {meta && <Text className="ml-2 text-[13px] font-medium text-slate-400">{meta}</Text>}
      </Text>
      {action}
    </View>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <View
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)] ${className}`}
    >
      {children}
    </View>
  );
}

export function Chip({ children, onRemove }: { children: ReactNode; onRemove?: () => void }) {
  return (
    <View className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200 bg-slate-50 pr-1 pl-3 text-[13px] font-medium text-slate-700">
      {children}
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          aria-label={`Remove ${children}`}
          className="grid size-6 place-items-center rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
        >
          <X className="size-3.5" aria-hidden />
        </Pressable>
      ) : (
        <View className="w-2" />
      )}
    </View>
  );
}

export function ModuleIcon({ module, size = "md" }: { module: Module; size?: "sm" | "md" | "lg" }) {
  const Icon = module.icon;
  const dims =
    size === "lg"
      ? "size-16 rounded-[20px]"
      : size === "md"
        ? "size-12 rounded-2xl"
        : "size-10 rounded-xl";
  return (
    <View className={`grid shrink-0 place-items-center ${dims} ${module.tint}`}>
      <Icon
        className={size === "lg" ? "size-7" : size === "md" ? "size-[22px]" : "size-5"}
        aria-hidden
      />
    </View>
  );
}

/** Secondary navigation: bottom sheet listing all five UniBridge modules. */
export function ModulesSheet({
  open,
  onClose,
  onSelect,
  current,
  available,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (id: ModuleId) => void;
  current?: string;
  /** Modules the signed-in role can open. Defaults to all five. */
  available?: ModuleId[];
}) {
  useBackPress(onClose, open);

  if (!open) return null;
  return (
    <View className="absolute inset-0 z-50 flex flex-col justify-end">
      <Pressable
        aria-label="Close modules"
        onPress={onClose}
        className="animate-[fade-in_0.2s_ease-out] absolute inset-0 bg-slate-950/45"
      />
      <View
        role="dialog"
        aria-modal
        className="animate-[sheet-up_0.32s_cubic-bezier(0.2,0.8,0.2,1)] relative rounded-t-[28px] bg-white px-5 pt-2.5 pb-9 shadow-2xl outline-none"
      >
        <View className="mx-auto h-1.5 w-10 rounded-full bg-slate-300" aria-hidden />
        <View className="mt-4 flex items-center justify-between">
          <View>
            <Text className="text-[19px] font-bold tracking-tight">
              UniBridge modules
            </Text>
            <Text className="text-[13px] text-slate-500">
              {available && available.length < modules.length ? "The modules available to your role" : "Everything your university offers, in one place"}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            <X className="size-5" aria-hidden />
          </Pressable>
        </View>
        <View className="mt-4 space-y-1">
          {modules.filter((m) => !available || available.includes(m.id)).map((m) => {
            const active = current === m.id;
            return (
              <View key={m.id}>
                <Pressable
                  onPress={() => onSelect(m.id)}
                  className={`flex w-full items-center gap-3.5 rounded-2xl p-2.5 text-left transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${active ? "bg-brand-50" : "hover:bg-slate-50 active:bg-slate-100"}`}
                >
                  <ModuleIcon module={m} />
                  <View className="min-w-0 flex-1">
                    <Text className="block text-[15px] font-semibold text-slate-900">{m.name}</Text>
                    <Text className="block truncate text-[13px] text-slate-500">
                      {m.description}
                    </Text>
                  </View>
                  <ChevronRight className="size-5 text-slate-400" aria-hidden />
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}
