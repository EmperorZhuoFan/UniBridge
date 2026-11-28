import { Layers } from "@/components/icons";
import { moduleById, type ModuleId } from "@/services/mock/modules";
import { HeaderActions, ModuleIcon, TabHeader } from "@/components/app";
import { Text, View } from "@/components/native";

/**
 * Entry point for a module. Module internals are designed in later segments,
 * so this renders the module header and a neutral placeholder.
 */
export function ModuleScreen({
  id,
  unread,
  onModules,
  onNotifications,
}: {
  id: ModuleId;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const m = moduleById[id];
  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <View className="flex min-w-0 items-center gap-3">
          <ModuleIcon module={m} size="sm" />
          <Text className="truncate text-[19px] font-bold tracking-tight">{m.name}</Text>
        </View>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex flex-1 flex-col items-center justify-center bg-slate-50 px-10 text-center">
        <ModuleIcon module={m} size="lg" />
        <Text className="mt-5 text-[17px] font-semibold text-slate-900">{m.name}</Text>
        <Text className="mt-1.5 text-[14px] leading-5 text-slate-500">{m.description}</Text>
        <View className="mt-6 inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 px-3.5 py-1.5 text-[12.5px] font-medium text-slate-500">
          <Layers className="size-3.5" aria-hidden />
          Not available for your role
        </View>
      </View>
    </View>
  );
}
