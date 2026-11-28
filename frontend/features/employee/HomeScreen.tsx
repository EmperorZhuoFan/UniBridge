import { useEffect, useState } from "react";
import { ChevronRight, ClipboardList, ShieldCheck, Siren } from "@/components/icons";
import { Avatar, Card, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { TextLink } from "@/components/Button";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  employee,
  priorityRank,
  statusOrder,
  type RequestStatus,
  type ServiceRequest,
} from "@/features/employee/data";
import { RequestCard, StatusBadge, statusMeta } from "@/components/requests";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export type EmpHomePreset = "default" | "boot" | "loading" | "error" | "calm" | "empty" | "modules";

export function EmployeeHomeScreen({
  preset,
  unread,
  requests,
  onProfile,
  onModules,
  onNotifications,
  onOpenRequest,
  onFilter,
}: {
  preset: EmpHomePreset;
  unread: number;
  requests: ServiceRequest[];
  onProfile: () => void;
  onModules: () => void;
  onNotifications: () => void;
  onOpenRequest: (id: string) => void;
  onFilter: (status?: RequestStatus) => void;
}) {
  const { user } = useSession();
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" || preset === "boot" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (preset !== "boot") return;
    const t = setTimeout(() => setState("ready"), 1100);
    return () => clearTimeout(t);
  }, [preset]);

  const list = preset === "empty" ? [] : requests;
  const counts = Object.fromEntries(
    statusOrder.map((s) => [s, list.filter((r) => r.status === s).length]),
  ) as Record<RequestStatus, number>;
  const open = counts.pending + counts.in_progress;
  const attention =
    preset === "calm"
      ? []
      : list
          .filter((r) => r.attention && r.status !== "resolved")
          .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
  const recent = [...list]
    .filter((r) => r.status !== "resolved")
    .sort((a, b) => a.age - b.age)
    .slice(0, 3);
  const total = list.length || 1;

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Pressable
          onPress={onProfile}
          aria-label="Open profile"
          className="flex min-w-0 items-center gap-3 rounded-full text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
        >
          <Avatar src={user?.profilePhoto ? { uri: user.profilePhoto } : undefined} size={44} />
          <View className="min-w-0">
            <Text className="block text-[13px] text-slate-500">Good morning,</Text>
            <Text className="block truncate text-[18px] leading-6 font-bold tracking-tight text-slate-900">
              {user?.fullName ?? employee.name}
            </Text>
          </View>
        </Pressable>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-6 [scrollbar-width:none]">
        {state === "loading" ? (
          <HomeSkeleton />
        ) : state === "error" ? (
          <View className="pt-6">
            <ErrorState
              title="Couldn’t load your requests"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              The service desk didn’t respond. Check your connection and try again.
            </ErrorState>
          </View>
        ) : list.length === 0 ? (
          <View className="pt-6">
            <Card>
              <EmptyState icon={ClipboardList} title="No requests assigned yet">
                When Facilities & Campus Services routes a complaint or service request to you, it
                will appear here.
              </EmptyState>
            </Card>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            {/* Overview */}
            <View aria-label="Assigned requests overview">
              <View className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-5 text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)]">
                <View
                  aria-hidden
                  className="absolute -top-16 -right-12 size-48 rounded-full border-[18px] border-white/[0.06]"
                />
                <View className="relative flex items-center justify-between">
                  <Text className="text-[13px] font-medium text-white/70">Assigned to you</Text>
                  <View className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/85">
                    {employee.unit}
                  </View>
                </View>
                <Text className="relative mt-2 text-[34px] leading-10 font-bold tracking-tight">
                  {open}
                  <Text className="ml-2 text-[15px] font-medium text-white/70">open requests</Text>
                </Text>
                <View
                  className="relative mt-4 flex h-2 overflow-hidden rounded-full bg-white/10"
                  aria-hidden
                >
                  {statusOrder.map((s) => (
                    <Text
                      key={s}
                      className={statusMeta[s].bar}
                      style={{ width: `${(counts[s] / total) * 100}%` }}
                    />
                  ))}
                </View>
                <View className="relative mt-4 grid grid-cols-3 gap-2">
                  {statusOrder.map((s) => (
                    <Pressable
                      key={s}
                      onPress={() => onFilter(s)}
                      className="rounded-xl bg-white/[0.07] px-2.5 py-2 text-left transition-colors hover:bg-white/[0.12] focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
                    >
                      <View className="text-[22px] leading-7 font-bold tabular-nums">{counts[s]}</View>
                      <View className="flex items-center gap-1.5 text-[12px] text-white/70">
                        <View
                          className={`size-1.5 rounded-full ${statusMeta[s].dot}`}
                          aria-hidden
                        />
                        {statusMeta[s].label}
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>

            {/* Attention */}
            <View aria-label="Requests requiring immediate attention">
              <SectionHeader
                title="Needs immediate attention"
                meta={attention.length ? String(attention.length) : undefined}
              />
              {attention.length ? (
                <View className="space-y-2.5">
                  {attention.map((r) => (
                    <View key={r.id}>
                      <Pressable
                        onPress={() => onOpenRequest(r.id)}
                        className="flex w-full items-start gap-3 rounded-2xl border border-red-200 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-red-300 focus-visible:ring-4 focus-visible:ring-red-100 focus-visible:outline-none"
                      >
                        <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
                          <Siren className="size-5" aria-hidden />
                        </View>
                        <View className="min-w-0 flex-1">
                          <View className="flex items-center gap-2 text-[12px] text-slate-500">
                            <Text className="font-semibold tabular-nums">{r.id}</Text>
                            <Text aria-hidden>·</Text>
                            {r.category}
                          </View>
                          <Text className="mt-0.5 block text-[14.5px] leading-5 font-semibold text-slate-900">
                            {r.title}
                          </Text>
                          <View className="mt-2 flex items-center gap-2">
                            <View className="rounded-md bg-red-600 px-1.5 py-0.5 text-[11.5px] font-semibold text-white">
                              {r.attention}
                            </View>
                            <StatusBadge status={r.status} />
                          </View>
                        </View>
                        <ChevronRight
                          className="mt-3 size-4 shrink-0 text-slate-300"
                          aria-hidden
                        />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : (
                <Card className="flex items-center gap-3 p-4">
                  <View className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="size-5" aria-hidden />
                  </View>
                  <Text className="text-[13.5px] leading-5 text-slate-600">
                    <Text className="block font-semibold text-slate-900">
                      Nothing urgent right now
                    </Text>
                    All open requests are within their response time.
                  </Text>
                </Card>
              )}
            </View>

            {/* Recent */}
            <View aria-label="Recently assigned requests">
              <SectionHeader
                title="Recently assigned"
                action={<TextLink onPress={() => onFilter(undefined)}>See all</TextLink>}
              />
              <View className="space-y-2.5">
                {recent.map((r) => (
                  <View key={r.id}>
                    <RequestCard request={r} onClick={() => onOpenRequest(r.id)} />
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

function HomeSkeleton() {
  const bar = "rounded-md bg-slate-200/80";
  return (
    <View className="animate-pulse space-y-7" role="status" aria-label="Loading your requests">
      <View className="h-[226px] rounded-[22px] bg-slate-200/80" />
      <View>
        <View className={`h-4 w-48 ${bar}`} />
        <View className="mt-3 space-y-2.5">
          {[0, 1].map((i) => (
            <View key={i} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
              <View className="size-10 rounded-xl bg-slate-200/80" />
              <View className="flex-1 space-y-2">
                <View className={`h-3 w-24 ${bar}`} />
                <View className={`h-4 w-52 ${bar}`} />
                <View className={`h-5 w-32 ${bar}`} />
              </View>
            </View>
          ))}
        </View>
      </View>
      <View>
        <View className={`h-4 w-36 ${bar}`} />
        <View className="mt-3 h-36 rounded-2xl border border-slate-200 bg-white" />
      </View>
    </View>
  );
}
