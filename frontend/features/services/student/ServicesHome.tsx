import { useEffect, useState } from "react";
import { ChevronRight, ClipboardList, Plus } from "@/components/icons";
import { HeaderActions, Card, SectionHeader, TabHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { statusMeta } from "@/components/requests";
import { EmptyState, ErrorState } from "@/components/ui";
import { statusOrder, type RequestStatus } from "@/services/mock/requests";
import { categories, isActive, type CategoryId, type StudentRequest } from "@/features/services/student/data";
import { CategoryIcon, RequestItem, Skeleton } from "@/features/services/student/ui";
import { Pressable, Text, View } from "@/components/native";

export type ServicesPreset = "default" | "svcLoading" | "svcError" | "svcEmpty";

export function ServicesHome({
  preset,
  unread,
  requests,
  onModules,
  onNotifications,
  onNewRequest,
  onMyRequests,
  onOpen,
}: {
  preset: string;
  unread: number;
  requests: StudentRequest[];
  onModules: () => void;
  onNotifications: () => void;
  onNewRequest: (category?: CategoryId) => void;
  onMyRequests: (status?: RequestStatus) => void;
  onOpen: (id: string) => void;
}) {
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "svcLoading" ? "loading" : preset === "svcError" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const timer = useState<{ id?: ReturnType<typeof setTimeout> }>(() => ({}))[0];
  useEffect(() => () => clearTimeout(timer.id), [timer]);

  const active = requests.filter(isActive);
  const count = (s: RequestStatus) => requests.filter((r) => r.status === s).length;
  const activeIn = (c: CategoryId) => active.filter((r) => r.category === c).length;
  const recent = [...requests].sort((a, b) => a.age - b.age).slice(0, 3);

  function retry() {
    setRetrying(true);
    timer.id = setTimeout(() => {
      setRetrying(false);
      setState("ready");
    }, 1200);
  }

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">University Services</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-6 [scrollbar-width:none]">
        {state === "loading" ? (
          <View className="animate-pulse space-y-7" role="status" aria-label="Loading services">
            <Skeleton className="h-4 w-64" />
            <View className="h-[212px] rounded-[22px] bg-slate-200/80" />
            <View className="space-y-3">
              <Skeleton className="h-4 w-32" />
              <View className="h-[290px] rounded-2xl border border-slate-200 bg-white" />
            </View>
          </View>
        ) : state === "error" ? (
          <View className="pt-2">
            <ErrorState title="Couldn’t load your requests" retrying={retrying} onRetry={retry}>
              Check your connection and try again. Your submitted requests are safe.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            <Text className="text-[14.5px] leading-[22px] text-slate-600">
              Report a problem or ask the university for help. Your request goes to the right
              department, and you can follow every step here.
            </Text>

            {/* Overview + primary action */}
            <View aria-label="Your requests overview">
              <View className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-5 text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)]">
                <View
                  aria-hidden
                  className="absolute -top-16 -right-12 size-48 rounded-full border-[18px] border-white/[0.06]"
                />
                <Text className="relative text-[13px] font-medium text-white/70">Active requests</Text>
                <View className="relative mt-1 flex items-baseline gap-2">
                  <Text className="text-[40px] leading-none font-bold tracking-tight tabular-nums">
                    {active.length}
                  </Text>
                  <Text className="text-[13.5px] text-white/70">
                    {active.length === 0 ? "Nothing open right now" : "being handled"}
                  </Text>
                </View>
                <View className="relative mt-4 grid grid-cols-3 gap-2">
                  {statusOrder.map((s) => (
                    <View key={s}>
                      <Pressable
                        onPress={() => onMyRequests(s)}
                        className="w-full rounded-xl bg-white/10 px-3 py-2.5 text-left transition-colors hover:bg-white/15 focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
                      >
                        <View className="flex items-center gap-1.5 text-[11.5px] text-white/70">
                          <View
                            className={`size-2 rounded-full ${statusMeta[s].dot}`}
                            aria-hidden
                          />
                          {statusMeta[s].label}
                        </View>
                        <Text className="mt-0.5 block text-[20px] leading-6 font-bold tabular-nums">
                          {count(s)}
                        </Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
                <View className="relative mt-4">
                  <Button
                    variant="inverse"
                    onPress={() => onNewRequest()}
                    icon={<Plus className="size-5" aria-hidden />}
                  >
                    Submit a New Request
                  </Button>
                </View>
              </View>
            </View>

            {/* Categories */}
            <View aria-label="Service and complaint categories">
              <SectionHeader title="What do you need help with?" />
              <Card className="divide-y divide-slate-100 overflow-hidden">
                {categories.map((c) => {
                  const n = activeIn(c.id);
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => onNewRequest(c.id)}
                      aria-label={`${c.label}. ${c.blurb}. Start a request`}
                      className="flex w-full items-center gap-3.5 p-3.5 text-left transition-colors hover:bg-slate-50 active:bg-slate-100 focus-visible:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none focus-visible:ring-inset"
                    >
                      <CategoryIcon category={c} />
                      <View className="min-w-0 flex-1">
                        <Text className="block text-[15px] font-semibold text-slate-900">
                          {c.label}
                        </Text>
                        <Text className="block text-[13px] leading-[18px] text-slate-500">
                          {c.blurb}
                        </Text>
                      </View>
                      {n > 0 && (
                        <View className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[11.5px] font-semibold text-brand-700">
                          {n} open
                        </View>
                      )}
                      <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
                    </Pressable>
                  );
                })}
              </Card>
            </View>

            {/* Recent */}
            <View aria-label="Recently submitted requests">
              <SectionHeader
                title="Recently submitted"
                action={
                  requests.length > 0 ? (
                    <Pressable
                      onPress={() => onMyRequests()}
                      className="rounded-md text-[13.5px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      View all {requests.length}
                    </Pressable>
                  ) : undefined
                }
              />
              {recent.length ? (
                <View className="space-y-2.5">
                  {recent.map((r) => (
                    <View key={r.id}>
                      <RequestItem request={r} onClick={() => onOpen(r.id)} />
                    </View>
                  ))}
                </View>
              ) : (
                <Card>
                  <EmptyState
                    icon={ClipboardList}
                    title="No requests yet"
                    action={
                      <Button
                        onPress={() => onNewRequest()}
                        className="h-11 w-auto"
                        icon={<Plus className="size-[18px]" aria-hidden />}
                      >
                        Submit your first request
                      </Button>
                    }
                  >
                    When you report an issue or ask for a service, you’ll follow its progress here.
                  </EmptyState>
                </Card>
              )}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
