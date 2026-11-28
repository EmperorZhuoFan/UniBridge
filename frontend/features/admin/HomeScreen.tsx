import { useEffect, useState } from "react";
import { ChevronRight, ShieldCheck, Siren, UserRoundX } from "@/components/icons";
import { Avatar, Card, HeaderActions, SectionHeader, TabHeader } from "@/components/app";
import { TextLink } from "@/components/Button";
import { PriorityLabel, StatusBadge, statusMeta } from "@/components/requests";
import { ErrorState } from "@/components/ui";
import { priorityRank, statusOrder, type RequestStatus } from "@/services/mock/requests";
import { admin, departments, isUnassigned, openLoad, staff, type AdminRequest } from "@/features/admin/data";
import { AdminRequestCard, DeptBadge, StaffAvatar, WorkloadBar, loadTone } from "@/features/admin/ui";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

export type AdminHomePreset = "default" | "boot" | "loading" | "error" | "calm" | "modules";

export function AdminHomeScreen({
  preset,
  unread,
  requests,
  onProfile,
  onModules,
  onNotifications,
  onOpenRequest,
  onAssign,
  onFilter,
  onEmployees,
  onOpenEmployee,
}: {
  preset: AdminHomePreset;
  unread: number;
  requests: AdminRequest[];
  onProfile: () => void;
  onModules: () => void;
  onNotifications: () => void;
  onOpenRequest: (id: string) => void;
  onAssign: (id: string) => void;
  onFilter: (status?: RequestStatus | "unassigned") => void;
  onEmployees: () => void;
  onOpenEmployee: (id: string) => void;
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

  const counts = Object.fromEntries(
    statusOrder.map((s) => [s, requests.filter((r) => r.status === s).length]),
  ) as Record<RequestStatus, number>;
  const unassigned =
    preset === "calm"
      ? []
      : requests
          .filter(isUnassigned)
          .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
  const escalated =
    preset === "calm"
      ? []
      : requests.filter((r) => r.assigneeId && r.attention && r.status !== "resolved");
  const recent = [...requests].sort((a, b) => a.age - b.age).slice(0, 3);
  const workload = staff
    .map((m) => ({ m, load: openLoad(m, requests) }))
    .sort((a, b) => b.load / b.m.capacity - a.load / a.m.capacity)
    .slice(0, 4);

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
              {user?.fullName ?? admin.name}
            </Text>
          </View>
        </Pressable>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-6 [scrollbar-width:none]">
        {state === "loading" ? (
          <View className="animate-pulse space-y-7" role="status" aria-label="Loading dashboard">
            <View className="h-[220px] rounded-[22px] bg-slate-200/80" />
            <View className="h-40 rounded-2xl border border-slate-200 bg-white" />
            <View className="h-48 rounded-2xl border border-slate-200 bg-white" />
          </View>
        ) : state === "error" ? (
          <View className="pt-6">
            <ErrorState
              title="Couldn’t load the division dashboard"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              Request data is temporarily unavailable. Try again in a moment.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            {/* Overview */}
            <View aria-label="Service requests overview">
              <View className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-900)_70%)] p-5 text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)]">
                <View
                  aria-hidden
                  className="absolute -top-16 -right-12 size-48 rounded-full border-[18px] border-white/[0.06]"
                />
                <View className="relative flex items-center justify-between">
                  <Text className="text-[13px] font-medium text-white/70">{admin.division}</Text>
                  <View className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/85">
                    {departments.length} departments
                  </View>
                </View>
                <Pressable
                  onPress={() => onFilter(undefined)}
                  className="relative mt-2 block rounded-lg text-left focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
                >
                  <Text className="text-[34px] leading-10 font-bold tracking-tight">
                    {requests.length}
                  </Text>
                  <Text className="ml-2 text-[15px] font-medium text-white/70">total requests</Text>
                </Pressable>
                <View
                  className="relative mt-3 flex h-2 overflow-hidden rounded-full bg-white/10"
                  aria-hidden
                >
                  {statusOrder.map((s) => (
                    <Text
                      key={s}
                      className={statusMeta[s].bar}
                      style={{ width: `${(counts[s] / requests.length) * 100}%` }}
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
            <View aria-label="Requests requiring attention">
              <SectionHeader
                title="Needs your attention"
                meta={
                  unassigned.length + escalated.length
                    ? String(unassigned.length + escalated.length)
                    : undefined
                }
                action={
                  unassigned.length ? (
                    <TextLink onPress={() => onFilter("unassigned")}>All unassigned</TextLink>
                  ) : undefined
                }
              />
              {unassigned.length + escalated.length ? (
                <Card className="divide-y divide-slate-100">
                  {unassigned.map((r) => (
                    <View key={r.id} className="flex items-center gap-3 p-3.5">
                      <Pressable
                        onPress={() => onOpenRequest(r.id)}
                        className="flex min-w-0 flex-1 items-start gap-3 rounded-lg text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        <View className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                          <UserRoundX className="size-[18px]" aria-hidden />
                        </View>
                        <View className="min-w-0">
                          <View className="flex items-center gap-2 text-[12px] text-slate-500">
                            <Text className="font-semibold tabular-nums">{r.id}</Text>
                            <DeptBadge id={r.department} />
                          </View>
                          <Text className="mt-0.5 block truncate text-[14px] font-semibold text-slate-900">
                            {r.title}
                          </Text>
                          <View className="mt-1 flex items-center gap-2">
                            <PriorityLabel priority={r.priority} />
                            <Text className="text-[12px] text-amber-700">Unassigned</Text>
                          </View>
                        </View>
                      </Pressable>
                      <Pressable
                        onPress={() => onAssign(r.id)}
                        className="h-9 shrink-0 rounded-lg bg-brand-700 px-3 text-[13px] font-semibold text-white hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
                      >
                        Assign
                      </Pressable>
                    </View>
                  ))}
                  {escalated.map((r) => (
                    <Pressable
                      key={r.id}
                      onPress={() => onOpenRequest(r.id)}
                      className="flex w-full items-start gap-3 p-3.5 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className="grid size-9 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
                        <Siren className="size-[18px]" aria-hidden />
                      </View>
                      <View className="min-w-0 flex-1">
                        <View className="flex items-center gap-2 text-[12px] text-slate-500">
                          <Text className="font-semibold tabular-nums">{r.id}</Text>
                          <DeptBadge id={r.department} />
                        </View>
                        <Text className="mt-0.5 block truncate text-[14px] font-semibold text-slate-900">
                          {r.title}
                        </Text>
                        <View className="mt-1 flex items-center gap-2">
                          <View className="rounded-md bg-red-600 px-1.5 py-0.5 text-[11.5px] font-semibold text-white">
                            {r.attention}
                          </View>
                          <StatusBadge status={r.status} />
                        </View>
                      </View>
                      <ChevronRight
                        className="mt-2.5 size-4 shrink-0 text-slate-300"
                        aria-hidden
                      />
                    </Pressable>
                  ))}
                </Card>
              ) : (
                <Card className="flex items-center gap-3 p-4">
                  <View className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="size-5" aria-hidden />
                  </View>
                  <Text className="text-[13.5px] leading-5 text-slate-600">
                    <Text className="block font-semibold text-slate-900">
                      Every request has an owner
                    </Text>
                    No unassigned or overdue requests in your division.
                  </Text>
                </Card>
              )}
            </View>

            {/* Workload */}
            <View aria-label="Employee workload">
              <SectionHeader
                title="Employee workload"
                meta="open requests"
                action={<TextLink onPress={onEmployees}>All staff</TextLink>}
              />
              <Card className="divide-y divide-slate-100">
                {workload.map(({ m, load }) => {
                  const tone = loadTone(load, m.capacity);
                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => onOpenEmployee(m.id)}
                      className="flex w-full items-center gap-3 p-3.5 text-left first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <StaffAvatar member={m} size={36} />
                      <View className="min-w-0 flex-1">
                        <View className="flex items-center justify-between gap-2">
                          <Text className="truncate text-[14px] font-semibold text-slate-900">
                            {m.name}
                          </Text>
                          <View
                            className={`shrink-0 text-[12.5px] font-semibold tabular-nums ${m.availability === "leave" ? "text-slate-500" : tone.text}`}
                          >
                            {m.availability === "leave" ? "On leave" : `${load}/${m.capacity}`}
                          </View>
                        </View>
                        <View className="mt-1.5 block">
                          <WorkloadBar
                            load={load}
                            capacity={m.capacity}
                            label={`${m.name} workload`}
                          />
                        </View>
                      </View>
                    </Pressable>
                  );
                })}
              </Card>
            </View>

            {/* Recent */}
            <View aria-label="Recent complaints and service requests">
              <SectionHeader title="Recent submissions" />
              <View className="space-y-2.5">
                {recent.map((r) => (
                  <View key={r.id}>
                    <AdminRequestCard request={r} onClick={() => onOpenRequest(r.id)} />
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
