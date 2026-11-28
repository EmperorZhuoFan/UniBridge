import { useState } from "react";
import {
  CalendarOff,
  ChevronRight,
  Clock3,
  Hash,
  Inbox,
  Lock,
  Mail,
  Star,
  Users,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { HeaderActions, TabHeader } from "@/components/app";
import { Chip } from "@/components/app";
import { Alert } from "@/components/Feedback";
import { StatusBadge, PriorityLabel } from "@/components/requests";
import { EmptyState, ErrorState } from "@/components/ui";
import {
  admin,
  deptById,
  departments,
  openLoad,
  outOfScope,
  staff,
  staffById,
  type AdminRequest,
  type DeptId,
} from "@/features/admin/data";
import { DeptBadge, StaffAvatar, WorkloadBar, loadTone } from "@/features/admin/ui";
import { Pressable, Text, View } from "@/components/native";

export function EmployeesScreen({
  preset,
  initialDept,
  unread,
  requests,
  onOpen,
  onModules,
  onNotifications,
}: {
  preset: string;
  initialDept?: DeptId;
  unread: number;
  requests: AdminRequest[];
  onOpen: (id: string) => void;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const [dept, setDept] = useState<"all" | DeptId>(initialDept ?? "all");
  const [state, setState] = useState<"ready" | "loading" | "error">(
    preset === "loading" ? "loading" : preset === "error" ? "error" : "ready",
  );
  const [retrying, setRetrying] = useState(false);
  const list = staff
    .filter((m) => dept === "all" || m.dept === dept)
    .map((m) => ({ m, load: openLoad(m, requests) }))
    .sort((a, b) => b.load / b.m.capacity - a.load / a.m.capacity);
  const totalOpen = list.reduce((n, x) => n + x.load, 0);

  return (
    <View className="flex min-h-0 flex-1 flex-col">
      <TabHeader>
        <Text className="text-[22px] font-bold tracking-tight">Employees</Text>
        <HeaderActions unread={unread} onModules={onModules} onNotifications={onNotifications} />
      </TabHeader>
      <View className="flex-1 overflow-y-auto bg-slate-50 pb-6 [scrollbar-width:none]">
        <View className="px-5 pt-1">
          <View className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
            <View className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
              <Users className="size-5" aria-hidden />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="text-[14px] font-semibold text-slate-900">{admin.division}</Text>
              <Text className="text-[12.5px] text-slate-500">
                {staff.length} employees · {departments.length} departments in your scope
              </Text>
            </View>
          </View>
        </View>

        <View
          role="tablist"
          aria-label="Filter by department"
          className="mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        >
          {[{ id: "all" as const, short: "All", dot: "" }, ...departments].map((d) => {
            const on = d.id === dept;
            const n = d.id === "all" ? staff.length : staff.filter((m) => m.dept === d.id).length;
            return (
              <Pressable
                key={d.id}
                role="tab"
                aria-selected={on}
                onPress={() => setDept(d.id)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] font-medium transition-colors focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-800 bg-brand-800 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
              >
                {d.dot && <View className={`size-2 rounded-full ${d.dot}`} aria-hidden />}
                {d.short}
                <View
                  className={`grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold ${on ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}
                >
                  {n}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text className="px-5 pt-3 text-[12.5px] text-slate-500">
          {totalOpen} open requests · sorted by workload
        </Text>

        <View className="px-5 pt-2.5">
          {state === "loading" ? (
            <View className="animate-pulse space-y-2.5" role="status" aria-label="Loading employees">
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[112px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
          ) : state === "error" ? (
            <ErrorState
              title="Couldn’t load employees"
              retrying={retrying}
              onRetry={() => {
                setRetrying(true);
                setTimeout(() => {
                  setRetrying(false);
                  setState("ready");
                }, 1200);
              }}
            >
              Check your connection and try again.
            </ErrorState>
          ) : (
            <View className="space-y-2.5">
              {list.map(({ m, load }) => {
                const tone = loadTone(load, m.capacity);
                const leave = m.availability === "leave";
                return (
                  <View key={m.id}>
                    <Pressable
                      onPress={() => onOpen(m.id)}
                      className="w-full rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                    >
                      <View className="flex items-center gap-3">
                        <StaffAvatar member={m} size={44} />
                        <View className="min-w-0 flex-1">
                          <Text className="truncate text-[15px] font-semibold text-slate-900">
                            {m.name}
                          </Text>
                          <Text className="truncate text-[12.5px] text-slate-500">{m.title}</Text>
                          <View className="mt-1 flex items-center gap-1.5">
                            <DeptBadge id={m.dept} />
                            {leave && (
                              <View className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11.5px] font-semibold text-slate-600">
                                <CalendarOff className="size-3" aria-hidden />
                                On leave
                              </View>
                            )}
                          </View>
                        </View>
                        <View className="text-right">
                          <Text
                            className={`text-[20px] leading-6 font-bold tabular-nums ${tone.text}`}
                          >
                            {load}
                          </Text>
                          <Text className="text-[11px] text-slate-500">assigned</Text>
                        </View>
                        <ChevronRight
                          className="size-4 shrink-0 text-slate-300"
                          aria-hidden
                        />
                      </View>
                      <View className="mt-3 flex items-center gap-3">
                        <View className="flex-1">
                          <WorkloadBar
                            load={load}
                            capacity={m.capacity}
                            label={`${m.name} workload`}
                          />
                        </View>
                        <Text className={`text-[12px] font-semibold ${tone.text}`}>
                          {tone.label}
                        </Text>
                      </View>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}

          <View className="mt-5 flex items-start gap-2.5 rounded-2xl border border-dashed border-slate-300 p-3.5 text-[12.5px] leading-[18px] text-slate-500">
            <Lock className="mt-px size-4 shrink-0" aria-hidden />
            <Text>
              Staff in {outOfScope.join(", ")} are managed by other administrators and aren’t shown.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

export function EmployeeDetailScreen({
  employeeId,
  requests,
  onBack,
  onOpenRequest,
}: {
  employeeId: string;
  requests: AdminRequest[];
  onBack: () => void;
  onOpenRequest: (id: string) => void;
}) {
  const m = staffById[employeeId];
  const load = openLoad(m, requests);
  const tone = loadTone(load, m.capacity);
  const assigned = requests.filter((r) => r.assigneeId === m.id && r.status !== "resolved");
  const elsewhere = m.baseline;

  return (
    <AuthLayout onBack={onBack} headerTitle="Employee">
      <View className="flex items-center gap-4 pt-1">
        <StaffAvatar member={m} size={64} />
        <View className="min-w-0">
          <Text className="text-[21px] leading-7 font-bold tracking-tight">{m.name}</Text>
          <Text className="text-[13.5px] text-slate-500">{m.title}</Text>
          <View className="mt-1.5">
            <DeptBadge id={m.dept} />
          </View>
        </View>
      </View>

      {m.availability === "leave" && (
        <View className="mt-5">
          <Alert tone="warning" title={m.leaveNote ?? "On leave"}>
            {load} open requests are waiting. Consider reassigning urgent ones.
          </Alert>
        </View>
      )}

      <View aria-label="Workload" className="mt-5 rounded-2xl border border-slate-200 p-4">
        <View className="flex items-baseline justify-between">
          <Text className="text-[15px] font-semibold text-slate-900">Workload</Text>
          <Text className={`text-[13px] font-semibold ${tone.text}`}>{tone.label}</Text>
        </View>
        <Text className="mt-1 text-[28px] leading-9 font-bold tracking-tight tabular-nums">
          {load}
          <Text className="text-[15px] font-medium text-slate-400">
            {" "}
            / {m.capacity} open requests
          </Text>
        </Text>
        <View className="mt-2">
          <WorkloadBar load={load} capacity={m.capacity} label={`${m.name} workload`} />
        </View>
        <View className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
          <Metric icon={Inbox} label="Resolved (Nov)" value={String(m.resolvedMonth)} />
          <Metric icon={Clock3} label="Avg resolution" value={m.avgResolution} />
          <Metric icon={Star} label="Student rating" value={m.rating.toFixed(1)} />
        </View>
      </View>

      <View aria-label="Open requests" className="mt-6">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Open requests
        </Text>
        {assigned.length ? (
          <View className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {assigned.map((r) => (
              <View key={r.id}>
                <Pressable
                  onPress={() => onOpenRequest(r.id)}
                  className="flex w-full items-center gap-3 p-3.5 text-left first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <View className="min-w-0 flex-1">
                    <View className="flex items-center gap-2 text-[12px] text-slate-500">
                      <Text className="font-semibold tabular-nums">{r.id}</Text>
                      <PriorityLabel priority={r.priority} />
                    </View>
                    <Text className="mt-0.5 block truncate text-[14px] font-semibold text-slate-900">
                      {r.title}
                    </Text>
                  </View>
                  <StatusBadge status={r.status} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          elsewhere === 0 && (
            <View className="mt-2 rounded-2xl border border-slate-200">
              <EmptyState icon={Inbox} title="No open requests">
                {m.name.split(" ")[0]} is available to take new assignments.
              </EmptyState>
            </View>
          )
        )}
        {elsewhere > 0 && (
          <Text className="mt-2.5 text-[12.5px] text-slate-500">
            {assigned.length ? "Plus" : "Includes"} {elsewhere} older open{" "}
            {elsewhere === 1 ? "request" : "requests"} from previous weeks.
          </Text>
        )}
      </View>

      <View aria-label="Service categories" className="mt-6">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Service categories
        </Text>
        <View className="mt-2.5 flex flex-wrap gap-2">
          {m.categories.map((c) => (
            <Chip key={c}>{c}</Chip>
          ))}
        </View>
      </View>

      <View aria-label="Contact" className="mt-6">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Contact
        </Text>
        <View className="mt-2.5 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-3.5">
          <View className="flex items-center gap-3 py-3 text-[14px]">
            <Mail className="size-4 text-slate-400" aria-hidden />
            <View className="sr-only">Email</View>
            <View className="truncate font-medium text-slate-900">{m.email}</View>
          </View>
          <View className="flex items-center gap-3 py-3 text-[14px]">
            <Hash className="size-4 text-slate-400" aria-hidden />
            <View className="sr-only">Extension</View>
            <View className="font-medium text-slate-900">ext. {m.ext}</View>
          </View>
        </View>
        <Text className="mt-2 text-[12.5px] text-slate-500">
          {deptById[m.dept].name} · Roles and accounts are managed by the Super Admin.
        </Text>
      </View>
    </AuthLayout>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Inbox;
  label: string;
  value: string;
}) {
  return (
    <View>
      <Icon className="mx-auto size-4 text-slate-400" aria-hidden />
      <View className="mt-1 text-[16px] font-bold text-slate-900 tabular-nums">{value}</View>
      <View className="text-[11.5px] text-slate-500">{label}</View>
    </View>
  );
}
