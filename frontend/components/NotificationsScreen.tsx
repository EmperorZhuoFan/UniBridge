import { useState } from "react";
import { BellOff, BellRing, CheckCheck, type LucideIcon } from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Pressable, Text, View } from "@/components/native";

export type NotificationsPreset = "default" | "allRead" | "empty" | "filtered";

export type AppNotification<C extends string = string> = {
  id: string;
  category: C;
  title: string;
  body: string;
  time: string;
  group: "Today" | "Yesterday" | "Earlier";
  read: boolean;
};

/** Role-specific notification categories: filter chip label + row icon style. */
export type NotificationConfig<C extends string> = {
  categories: Record<C, { icon: LucideIcon; tint: string; label: string; filterLabel: string }>;
  /** Category preselected by the "filtered" review preset. */
  sampleFilter: C;
  emptyText: string;
};

const groups = ["Today", "Yesterday", "Earlier"] as const;

export function NotificationsScreen<C extends string>({
  config,
  preset,
  items,
  onBack,
  onMarkRead,
  onMarkAllRead,
}: {
  config: NotificationConfig<C>;
  preset: NotificationsPreset;
  items: AppNotification<C>[];
  onBack: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  type Filter = "all" | C;
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...(Object.keys(config.categories) as C[]).map((id) => ({
      id,
      label: config.categories[id].filterLabel,
    })),
  ];
  const [filter, setFilter] = useState<Filter>(preset === "filtered" ? config.sampleFilter : "all");
  const unread = items.filter((n) => !n.read).length;
  const visible = filter === "all" ? items : items.filter((n) => n.category === filter);

  return (
    <AuthLayout onBack={onBack} headerTitle="Notifications">
      <View className="-mx-6 flex min-h-full flex-col">
        <View className="flex items-center justify-between px-6 pt-1">
          <Text className="text-[14px] text-slate-500">
            {unread ? (
              <>
                You have <Text className="font-semibold text-slate-900">{unread} unread</Text>
              </>
            ) : (
              "No unread notifications"
            )}
          </Text>
          <Pressable
            onPress={onMarkAllRead}
            disabled={!unread}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13.5px] font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:text-slate-300 disabled:hover:bg-transparent"
          >
            <CheckCheck className="size-4" aria-hidden />
            Mark all read
          </Pressable>
        </View>

        {items.length > 0 && (
          <View
            role="tablist"
            aria-label="Filter notifications"
            className="mt-3 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none]"
          >
            {filters.map((f) => {
              const on = f.id === filter;
              const count = (
                f.id === "all" ? items : items.filter((n) => n.category === f.id)
              ).filter((n) => !n.read).length;
              return (
                <Pressable
                  key={f.id}
                  role="tab"
                  aria-selected={on}
                  onPress={() => setFilter(f.id)}
                  className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
                >
                  {f.label}
                  {count > 0 && (
                    <View
                      className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                    >
                      {count}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}

        {visible.length === 0 ? (
          <EmptyState
            emptyText={config.emptyText}
            filtered={items.length > 0}
            label={filters.find((f) => f.id === filter)?.label ?? ""}
          />
        ) : (
          <View className="mt-2">
            {groups.map((g) => {
              const list = visible.filter((n) => n.group === g);
              if (!list.length) return null;
              return (
                <View key={g} aria-label={g}>
                  <Text className="px-6 pt-4 pb-1.5 text-[12px] font-semibold tracking-[0.08em] text-slate-400 uppercase">
                    {g}
                  </Text>
                  <View>
                    {list.map((n) => (
                      <NotificationRow
                        key={n.id}
                        n={n}
                        style={config.categories[n.category]}
                        onClick={() => onMarkRead(n.id)}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </AuthLayout>
  );
}

function NotificationRow({
  n,
  style: s,
  onClick,
}: {
  n: AppNotification;
  style: { icon: LucideIcon; tint: string; label: string };
  onClick: () => void;
}) {
  const Icon = s.icon;
  return (
    <View>
      <Pressable
        onPress={onClick}
        className={`relative flex w-full gap-3 px-6 py-3.5 text-left transition-colors focus-visible:bg-slate-50 focus-visible:outline-none ${n.read ? "hover:bg-slate-50" : "bg-brand-50/60 hover:bg-brand-50"}`}
      >
        <View className={`grid size-11 shrink-0 place-items-center rounded-full ${s.tint}`}>
          <Icon className="size-5" aria-hidden />
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex items-center justify-between gap-2">
            <Text className="text-[11.5px] font-medium text-slate-500">{s.label}</Text>
            <View className="shrink-0 text-[11.5px] text-slate-400">{n.time}</View>
          </View>
          <Text
            className={`mt-0.5 block text-[14.5px] leading-5 ${n.read ? "font-medium text-slate-700" : "font-semibold text-slate-900"}`}
          >
            {n.title}
          </Text>
          <Text className="mt-0.5 line-clamp-2 block text-[13.5px] leading-5 text-slate-500">
            {n.body}
          </Text>
        </View>
        {!n.read && (
          <View className="absolute top-1/2 right-2.5 size-2 -translate-y-1/2 rounded-full bg-brand-600">
            <Text className="sr-only">Unread</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

function EmptyState({
  filtered,
  label,
  emptyText,
}: {
  filtered: boolean;
  label: string;
  emptyText: string;
}) {
  const Icon = filtered ? BellOff : BellRing;
  return (
    <View className="flex flex-1 flex-col items-center justify-center px-10 py-16 text-center">
      <View className="grid size-20 place-items-center rounded-full bg-slate-100 text-slate-400 ring-8 ring-slate-50">
        <Icon className="size-9" strokeWidth={1.75} aria-hidden />
      </View>
      <Text className="mt-6 text-[17px] font-semibold text-slate-900">
        {filtered ? `No ${label.toLowerCase()} notifications` : "No notifications yet"}
      </Text>
      <Text className="mt-1.5 text-[14px] leading-5 text-slate-500">
        {filtered ? "When something new arrives in this category, you’ll see it here." : emptyText}
      </Text>
    </View>
  );
}
