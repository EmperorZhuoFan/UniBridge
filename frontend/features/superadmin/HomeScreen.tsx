import {
  CircleCheck,
  ClipboardList,
  FilePlus2,
  Loader,
  MessageSquareWarning,
  Building2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Briefcase,
  Settings2,
  TriangleAlert,
  UserPlus,
  Info,
  ChevronRight,
  Users,
  Bell,
  type LucideIcon,
} from "@/components/icons";
import { Card, IconButton, SectionHeader, TabHeader, Avatar } from "@/components/app";
import { TextLink } from "@/components/Button";
import { ErrorState } from "@/components/ui";
import {
  opportunityTotals,
  recentActivity,
  requestTotals,
  roleOrder,
  roleTotals,
  superAdmin,
  systemAlerts,
  totalUsers,
  type ActivityKind,
  type Role,
} from "@/features/superadmin/data";
import { Kpi, StackBar, SuperOnlyTag, roleMeta, useLoadState } from "@/features/superadmin/ui";
import { Pressable, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

const sev = {
  critical: { icon: ShieldAlert, box: "bg-red-50 text-red-600", edge: "bg-red-500", label: "Critical" },
  warning: { icon: TriangleAlert, box: "bg-amber-50 text-amber-700", edge: "bg-amber-500", label: "Warning" },
  info: { icon: Info, box: "bg-brand-50 text-brand-700", edge: "bg-brand-400", label: "Notice" },
};

const activityIcon: Record<ActivityKind, { icon: LucideIcon; tint: string }> = {
  account: { icon: Users, tint: "bg-brand-50 text-brand-700" },
  permission: { icon: ShieldCheck, tint: "bg-amber-50 text-amber-700" },
  department: { icon: Building2, tint: "bg-violet-50 text-violet-700" },
  request: { icon: ClipboardList, tint: "bg-teal-50 text-teal-700" },
  announcement: { icon: Sparkles, tint: "bg-sky-50 text-sky-700" },
};

export type SuperHomePreset = "default" | "loading" | "error" | "calm" | "boot";

export function SuperHomeScreen({
  preset,
  unread,
  onNotifications,
  onProfile,
  onUsers,
  onRole,
  onNav,
  onCreateAccount,
  onCreateDept,
  onConfig,
  onViewAllActivity,
}: {
  preset: SuperHomePreset;
  unread: number;
  onNotifications: () => void;
  onProfile: () => void;
  onUsers: () => void;
  onRole: (r: Role) => void;
  onNav: (t: "users" | "staff" | "departments" | "notifications") => void;
  onCreateAccount: () => void;
  onCreateDept: () => void;
  onConfig: () => void;
  onViewAllActivity: () => void;
}) {
  const { user } = useSession();
  const load = useLoadState(preset === "boot" ? "none" : preset);
  const alerts = preset === "calm" ? [] : systemAlerts;
  const rt = requestTotals;
  const rate = Math.round((rt.resolved / rt.total) * 100);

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
            <View className="flex items-center gap-2">
              <Text className="truncate text-[18px] leading-6 font-bold tracking-tight">
                {user?.fullName ?? superAdmin.name}
              </Text>
              <View className="inline-flex items-center rounded-md bg-brand-900 px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide text-accent-300 uppercase">
                Super Admin
              </View>
            </View>
          </View>
        </Pressable>
        <IconButton label="Notifications" onClick={onNotifications} badge={unread}>
          <Bell className="size-5" aria-hidden />
        </IconButton>
      </TabHeader>

      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-6 [scrollbar-width:none]">
        {load.state === "loading" ? (
          <View className="animate-pulse space-y-7" role="status" aria-label="Loading dashboard">
            <View className="h-[250px] rounded-[22px] bg-slate-200/80" />
            <View className="h-32 rounded-2xl border border-slate-200 bg-white" />
            <View className="grid grid-cols-2 gap-2.5">
              {[0, 1, 2, 3].map((i) => (
                <View key={i} className="h-[104px] rounded-2xl border border-slate-200 bg-white" />
              ))}
            </View>
          </View>
        ) : load.state === "error" ? (
          <View className="pt-6">
            <ErrorState title="Couldn’t load platform overview" retrying={load.retrying} onRetry={load.retry}>
              Platform statistics are temporarily unavailable. Try again in a moment.
            </ErrorState>
          </View>
        ) : (
          <View className="animate-[fade-in_0.3s_ease-out] space-y-7">
            {/* Users overview */}
            <View aria-label="Registered users">
              <View className="relative overflow-hidden rounded-[22px] bg-[linear-gradient(140deg,var(--color-brand-700),var(--color-brand-950)_75%)] p-5 text-white shadow-[0_12px_28px_-12px_rgb(24_34_83/0.6)]">
                <View
                  aria-hidden
                  className="absolute -top-16 -right-12 size-48 rounded-full border-[18px] border-white/[0.06]"
                />
                <View className="relative flex items-center justify-between">
                  <Text className="text-[13px] font-medium text-white/70">UniBridge platform</Text>
                  <View className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/85">
                    All 6 departments
                  </View>
                </View>
                <Pressable
                  onPress={onUsers}
                  className="relative mt-2 block rounded-lg text-left focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
                >
                  <Text className="text-[34px] leading-10 font-bold tracking-tight tabular-nums">
                    {totalUsers.toLocaleString()}
                  </Text>
                  <Text className="ml-2 text-[15px] font-medium text-white/70">registered users</Text>
                </Pressable>
                <View className="relative mt-3">
                  <StackBar
                    className="h-2 bg-white/10"
                    parts={roleOrder
                      .filter((r) => r !== "super")
                      .map((r) => ({
                        value: roleTotals[r],
                        className: { student: "bg-sky-400", professor: "bg-violet-400", employee: "bg-teal-300", admin: "bg-accent-400", super: "" }[r],
                      }))}
                  />
                </View>
                <View className="relative mt-4 grid grid-cols-2 gap-2">
                  {(["student", "professor", "employee", "admin"] as Role[]).map((r) => {
                    const dot = { student: "bg-sky-400", professor: "bg-violet-400", employee: "bg-teal-300", admin: "bg-accent-400", super: "" }[r];
                    return (
                      <Pressable
                        key={r}
                        onPress={() => onRole(r)}
                        className="rounded-xl bg-white/[0.07] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.12] focus-visible:ring-4 focus-visible:ring-white/30 focus-visible:outline-none"
                      >
                        <View className="text-[22px] leading-7 font-bold tabular-nums">
                          {roleTotals[r].toLocaleString()}
                        </View>
                        <View className="flex items-center gap-1.5 text-[12px] text-white/70">
                          <View className={`size-1.5 rounded-full ${dot}`} aria-hidden />
                          {roleMeta[r].plural}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
                <Text className="relative mt-3 text-[12px] text-white/60">
                  Plus {roleTotals.super} super admin accounts
                </Text>
              </View>
            </View>

            {/* Alerts */}
            <View aria-label="System alerts">
              <SectionHeader
                title="System alerts"
                meta={alerts.length ? String(alerts.length) : undefined}
                action={<TextLink onPress={() => onNav("notifications")}>All events</TextLink>}
              />
              {alerts.length ? (
                <Card className="divide-y divide-slate-100 overflow-hidden">
                  {alerts.map((a) => {
                    const s = sev[a.severity];
                    const Icon = s.icon;
                    return (
                      <Pressable
                        key={a.id}
                        onPress={() => onNav(a.target)}
                        className="relative flex w-full items-start gap-3 p-3.5 pl-4.5 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                      >
                        <View className={`absolute inset-y-0 left-0 w-1 ${s.edge}`} aria-hidden />
                        <View className={`grid size-9 shrink-0 place-items-center rounded-xl ${s.box}`}>
                          <Icon className="size-[18px]" aria-hidden />
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text className="block text-[14px] font-semibold text-slate-900">
                            <Text className="sr-only">{s.label}: </Text>
                            {a.title}
                          </Text>
                          <Text className="mt-0.5 block text-[13px] leading-[18px] text-slate-500">{a.body}</Text>
                          <View className="mt-1.5 inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-brand-700">
                            {a.action}
                            <ChevronRight className="size-3.5" aria-hidden />
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
                </Card>
              ) : (
                <Card className="flex items-center gap-3 p-4">
                  <View className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="size-5" aria-hidden />
                  </View>
                  <Text className="text-[13.5px] leading-5 text-slate-600">
                    <Text className="block font-semibold text-slate-900">All systems normal</Text>
                    No security or service alerts across the platform.
                  </Text>
                </Card>
              )}
            </View>

            {/* Requests */}
            <View aria-label="Complaints and service requests">
              <SectionHeader title="Complaints & service requests" meta="platform-wide" />
              <View className="grid grid-cols-2 gap-2.5">
                <Kpi icon={MessageSquareWarning} label="Total complaints" value={rt.complaints.toLocaleString()} tone="rose" />
                <Kpi icon={ClipboardList} label="Total service requests" value={rt.services.toLocaleString()} tone="brand" />
                <Kpi icon={Loader} label="Active requests" value={(rt.pending + rt.inProgress).toLocaleString()} note={`${rt.pending} pending · ${rt.inProgress} in progress`} tone="amber" />
                <Kpi icon={CircleCheck} label="Resolved requests" value={rt.resolved.toLocaleString()} note={`${rate}% resolution rate`} tone="emerald" />
              </View>
            </View>

            {/* Opportunities */}
            <View aria-label="Opportunities">
              <SectionHeader title="Published opportunities" />
              <Card className="p-4">
                <View className="flex items-center gap-3.5">
                  <View className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Briefcase className="size-5" aria-hidden />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[24px] leading-7 font-bold tracking-tight tabular-nums">
                      {opportunityTotals.published}
                    </Text>
                    <Text className="text-[12.5px] text-slate-500">
                      {opportunityTotals.open} open · {opportunityTotals.closed} closed
                    </Text>
                  </View>
                  <View className="text-right">
                    <Text className="text-[18px] font-bold tabular-nums">{opportunityTotals.applications.toLocaleString()}</Text>
                    <Text className="text-[12.5px] text-slate-500">applications</Text>
                  </View>
                </View>
                <View className="mt-3">
                  <StackBar
                    parts={[
                      { value: opportunityTotals.open, className: "bg-brand-500" },
                      { value: opportunityTotals.closed, className: "bg-slate-300" },
                    ]}
                  />
                </View>
              </Card>
            </View>

            {/* Quick actions */}
            <View aria-label="Super admin actions">
              <SectionHeader title="Super admin actions" action={<SuperOnlyTag />} />
              <View className="grid grid-cols-3 gap-2.5">
                {[
                  { icon: UserPlus, label: "Create account", on: onCreateAccount },
                  { icon: FilePlus2, label: "New department", on: onCreateDept },
                  { icon: Settings2, label: "Platform config", on: onConfig },
                ].map(({ icon: Icon, label, on }) => (
                  <Pressable
                    key={label}
                    onPress={on}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200/80 bg-white px-2 py-3.5 text-[12.5px] font-semibold text-slate-800 shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-brand-200 hover:bg-brand-50/50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                  >
                    <View className="grid size-10 place-items-center rounded-xl bg-brand-900 text-accent-300">
                      <Icon className="size-5" aria-hidden />
                    </View>
                    {label}
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Activity */}
            <View aria-label="Recent platform activity">
              <SectionHeader
                title="Recent platform activity"
                action={<TextLink onPress={onViewAllActivity}>View all</TextLink>}
              />
              <Card className="divide-y divide-slate-100">
                {recentActivity.map((a) => {
                  const { icon: Icon, tint } = activityIcon[a.kind];
                  return (
                    <View key={a.id} className="flex items-start gap-3 p-3.5">
                      <View className={`grid size-9 shrink-0 place-items-center rounded-xl ${tint}`}>
                        <Icon className="size-[18px]" aria-hidden />
                      </View>
                      <View className="min-w-0 flex-1 text-[13.5px] leading-5 text-slate-600">
                        <Text className="font-semibold text-slate-900">{a.actor}</Text> {a.text}
                        <Text className="mt-0.5 block text-[12px] text-slate-400">{a.time}</Text>
                      </View>
                    </View>
                  );
                })}
              </Card>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

