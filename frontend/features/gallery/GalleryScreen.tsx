import { useState } from "react";
import { useRouter } from "expo-router";
import { LogoMark } from "@/components/Logo";
import { BackButton, SafeTop } from "@/components/AuthLayout";
import { Pressable, Text, View } from "@/components/native";
import { GalleryNote } from "./GalleryNote";
import { hrefFor, tasks, type TaskId } from "./screens";

/**
 * Design-review index of every screen and state. Pick a module, then a state to open the
 * real screen with that state seeded. Mirrors the side panel of the original prototype.
 */
export function GalleryScreen() {
  const router = useRouter();
  const [task, setTask] = useState<TaskId>("auth");
  const current = tasks[task];

  return (
    <View className="flex-1 bg-white">
      <SafeTop />
      <View className="flex h-12 shrink-0 items-center gap-2 px-4">
        <BackButton onClick={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))} />
        <LogoMark size={30} />
        <View className="min-w-0 flex-1">
          <Text className="text-[15px] font-bold tracking-tight">UniBridge</Text>
          <Text className="text-[12px] text-slate-500" numberOfLines={1}>
            {current.label} · {current.title}
          </Text>
        </View>
      </View>

      <View
        role="tablist"
        aria-label="Design segments"
        className="shrink-0 flex-row gap-2 overflow-x-auto px-4 py-3"
      >
        {(Object.keys(tasks) as TaskId[]).map((id) => (
          <Pressable
            key={id}
            role="tab"
            aria-selected={task === id}
            onPress={() => setTask(id)}
            className={`h-9 items-center justify-center rounded-full border px-3.5 ${task === id ? "border-brand-700 bg-brand-700" : "border-slate-200 bg-white"}`}
          >
            <Text className={`text-[12.5px] font-semibold ${task === id ? "text-white" : "text-slate-600"}`}>
              {tasks[id].short}
            </Text>
          </Pressable>
        ))}
      </View>

      <View className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-4 pt-4 pb-10">
        <View className="space-y-5">
          {current.groups.map((group) => (
            <View key={group.title}>
              <Text className="mb-1.5 px-1 text-[11px] font-semibold tracking-[0.12em] text-slate-400 uppercase">
                <Text className="text-brand-600">{group.number}</Text> {group.title}
              </Text>
              <View className="overflow-hidden rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
                {group.items.map((item) => (
                  <Pressable
                    key={item.label}
                    onPress={() => router.push(hrefFor(item.route))}
                    className="min-h-11 flex-row items-center gap-3 px-4 py-2.5 active:bg-slate-50"
                  >
                    <View className="size-1.5 rounded-full bg-slate-300" />
                    <Text className="flex-1 text-[14px] text-slate-700">{item.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ))}
          <GalleryNote note={current.note} />
        </View>
      </View>
    </View>
  );
}
