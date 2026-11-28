import type { LucideIcon } from "@/components/icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pressable, Text, View } from "@/components/native";

export type NavTab<T extends string> = { id: T; label: string; icon: LucideIcon; badge?: number };

/** Primary role navigation. Destinations beyond five live in secondary patterns. */
export function BottomNav<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: NavTab<T>[];
  active?: T;
  onChange: (id: T) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      aria-label="Main"
      className="shrink-0 border-t border-slate-200 bg-white px-2 pt-1.5"
      style={{ paddingBottom: Math.max(insets.bottom, 12) + 4 }}
    >
      <View className="flex flex-row">
        {tabs.map(({ id, label, icon: Icon, badge }) => {
          const on = active === id;
          return (
            <View key={id} className="min-w-0 flex-1">
              <Pressable
                onPress={() => onChange(id)}
                aria-label={badge ? `${label}, ${badge} pending` : undefined}
                className="group flex w-full flex-col items-center gap-1 rounded-xl py-1 focus-visible:outline-none"
              >
                <View
                  className={`grid h-8 w-14 place-items-center rounded-full transition-colors group-focus-visible:ring-4 group-focus-visible:ring-brand-100 ${on ? "bg-brand-100 text-brand-800" : "text-slate-500 group-hover:text-slate-800"}`}
                >
                  <View className="relative">
                    <Icon className="size-[22px]" strokeWidth={on ? 2.4 : 1.9} aria-hidden />
                    {badge ? (
                      <View className="absolute -top-1.5 left-3 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                        {badge > 9 ? "9+" : badge}
                      </View>
                    ) : null}
                  </View>
                </View>
                <Text
                  className={`text-[11.5px] ${on ? "font-semibold text-brand-800" : "font-medium text-slate-500"}`}
                >
                  {label}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
