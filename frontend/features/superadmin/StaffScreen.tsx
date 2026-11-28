import type { SubmitEvent } from "@/components/native";
import { useState } from "react";
import {
  Activity,
  Building2,
  Check,
  ChevronRight,
  CircleCheck,
  Clock3,
  FilePlus2,
  Loader,
  Lock,
  Pencil,
  Plus,
  ShieldCheck,
  Timer,
  UserPlus,
  UsersRound,
  X,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { Card, SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert, Toast } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { EmptyState, ErrorState, Segmented, SelectField } from "@/components/ui";
import {
  deptStats,
  emptyStats,
  permissionList,
  roleTotals,
  type Department,
  type PermissionId,
  type User,
} from "@/features/superadmin/data";
import {
  Checkbox,
  DeptBadge,
  Kpi,
  ListSkeleton,
  RoleBadge,
  SearchField,
  Sheet,
  Sparkbars,
  StackBar,
  StatusPill,
  SuperOnlyTag,
  TitleHeader,
  UserAvatar,
  FilterChips,
  useLoadState,
  useTimeout,
} from "@/features/superadmin/ui";
import { Option, Pressable, Text, TextInput, View } from "@/components/native";

export type StaffSeg = "people" | "departments";
export type StaffFilters = { q: string; role: "all" | "admin" | "employee"; dept: string };
export const noStaffFilters: StaffFilters = { q: "", role: "all", dept: "all" };

const isStaff = (u: User) => u.role === "admin" || u.role === "employee";
const deptOf = (ds: Department[], id?: string) => ds.find((d) => d.id === id);

/* ---------------- tab ---------------- */

export type StaffPreset = "default" | "admins" | "noResults" | "loading" | "error" | "departments" | "deptLoading" | "deptError";

export function StaffScreen({
  preset,
  unread,
  users,
  departments,
  seg,
  setSeg,
  filters,
  setFilters,
  toast,
  onNotifications,
  onOpenStaff,
  onOpenDept,
  onCreateAdmin,
  onCreateEmployee,
  onCreateDept,
}: {
  preset: StaffPreset;
  unread: number;
  users: User[];
  departments: Department[];
  seg: StaffSeg;
  setSeg: (s: StaffSeg) => void;
  filters: StaffFilters;
  setFilters: (f: StaffFilters) => void;
  toast?: string;
  onNotifications: () => void;
  onOpenStaff: (id: string) => void;
  onOpenDept: (id: string) => void;
  onCreateAdmin: () => void;
  onCreateEmployee: () => void;
  onCreateDept: () => void;
}) {
  const load = useLoadState(preset, ["loading", "deptLoading"], ["error", "deptError"]);
  const staff = users.filter(isStaff);
  const q = filters.q.trim().toLowerCase();
  const visible = staff.filter(
    (u) =>
      (filters.role === "all" || u.role === filters.role) &&
      (filters.dept === "all" || u.dept === filters.dept) &&
      (!q ||
        u.name.toLowerCase().includes(q) ||
        u.id.includes(q) ||
        (u.title ?? "").toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)),
  );
  const filtering = q !== "" || filters.role !== "all" || filters.dept !== "all";

  return (
    <View className="relative flex min-h-0 flex-1 flex-col">
      <TitleHeader title="Staff" unread={unread} onNotifications={onNotifications} />
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-8 [scrollbar-width:none]">
        <Segmented
          label="Staff sections"
          value={seg}
          onChange={setSeg}
          options={[
            { id: "people", label: "Admins & employees" },
            { id: "departments", label: "Departments", count: departments.length },
          ]}
        />

        {seg === "people" ? (
          <View className="mt-4">
            <View className="grid grid-cols-2 gap-2.5">
              <Pressable
                onPress={onCreateAdmin}
                className="flex items-center gap-2.5 rounded-2xl bg-brand-900 p-3 text-left text-white shadow-[0_8px_20px_-10px_rgb(24_34_83/0.8)] hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
              >
                <View className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-accent-300">
                  <ShieldCheck className="size-[18px]" aria-hidden />
                </View>
                <Text>
                  <Text className="block text-[14px] font-semibold">New admin</Text>
                  <Text className="block text-[11px] font-medium tracking-wide text-accent-300 uppercase">
                    Super admin only
                  </Text>
                </Text>
              </Pressable>
              <Pressable
                onPress={onCreateEmployee}
                className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 text-left hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <View className="grid size-9 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
                  <UserPlus className="size-[18px]" aria-hidden />
                </View>
                <Text>
                  <Text className="block text-[14px] font-semibold text-slate-900">New employee</Text>
                  <Text className="block text-[11.5px] text-slate-500">Assign to a department</Text>
                </Text>
              </Pressable>
            </View>

            <View className="mt-4">
              <SearchField
                label="Search admins and employees"
                value={filters.q}
                onChange={(v) => setFilters({ ...filters, q: v })}
                placeholder="Name, ID, email or job title"
              />
            </View>
            <View className="mt-3 space-y-2">
              <FilterChips
                label="Filter by role"
                value={filters.role}
                onChange={(role) => setFilters({ ...filters, role })}
                options={[
                  { id: "all" as const, label: "All", count: roleTotals.admin + roleTotals.employee },
                  { id: "admin" as const, label: "Admins", count: roleTotals.admin },
                  { id: "employee" as const, label: "Employees", count: roleTotals.employee },
                ]}
              />
              <FilterChips
                label="Filter by department"
                value={filters.dept}
                onChange={(dept) => setFilters({ ...filters, dept })}
                options={[
                  { id: "all", label: "All departments" },
                  ...departments.map((d) => ({ id: d.id, label: d.short })),
                ]}
              />
            </View>

            <Text className="mt-4 text-[13px] text-slate-500">
              {load.state === "ready" &&
                (filtering
                  ? `${visible.length} found`
                  : `Showing ${staff.length} of ${(roleTotals.admin + roleTotals.employee).toLocaleString()} staff accounts`)}
            </Text>
            <View className="mt-2.5">
              {load.state === "loading" ? (
                <ListSkeleton />
              ) : load.state === "error" ? (
                <ErrorState title="Couldn’t load staff" retrying={load.retrying} onRetry={load.retry}>
                  Administrator and employee records are temporarily unavailable.
                </ErrorState>
              ) : visible.length === 0 ? (
                <Card>
                  <EmptyState
                    icon={UsersRound}
                    title="No staff match"
                    action={
                      <Button variant="secondary" className="h-11" onPress={() => setFilters(noStaffFilters)}>
                        Clear search & filters
                      </Button>
                    }
                  >
                    Try a different name, ID or department.
                  </EmptyState>
                </Card>
              ) : (
                <View className="space-y-2.5">
                  {visible.map((u) => (
                    <View key={u.id}>
                      <StaffRow user={u} dept={deptOf(departments, u.dept)} onClick={() => onOpenStaff(u.id)} />
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>
        ) : (
          <View className="mt-4">
            <Pressable
              onPress={onCreateDept}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-300 bg-brand-50/50 text-[14.5px] font-semibold text-brand-800 hover:bg-brand-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              <Plus className="size-[18px]" aria-hidden />
              Create department
              <SuperOnlyTag className="ml-1" />
            </Pressable>
            <View className="mt-4">
              {load.state === "loading" ? (
                <ListSkeleton rows={4} />
              ) : load.state === "error" ? (
                <ErrorState title="Couldn’t load departments" retrying={load.retrying} onRetry={load.retry}>
                  Department statistics are temporarily unavailable.
                </ErrorState>
              ) : (
                <View className="space-y-2.5">
                  {departments.map((d) => {
                    const s = deptStats[d.id] ?? emptyStats;
                    const team = users.filter((u) => isStaff(u) && u.dept === d.id).length;
                    const head = users.find((u) => u.id === d.headId);
                    return (
                      <View key={d.id}>
                        <Pressable
                          onPress={() => onOpenDept(d.id)}
                          className="w-full rounded-2xl border border-slate-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                        >
                          <View className="flex items-start gap-3">
                            <View className={`mt-1 size-2.5 shrink-0 rounded-full ${d.dot}`} aria-hidden />
                            <View className="min-w-0 flex-1">
                              <Text className="block text-[15px] font-semibold text-slate-900">{d.name}</Text>
                              <Text className="mt-0.5 block text-[12.5px] text-slate-500">
                                {head ? `Led by ${head.name}` : "No administrator assigned"} · {team}{" "}
                                {team === 1 ? "person" : "people"}
                              </Text>
                            </View>
                            <ChevronRight className="mt-0.5 size-4 shrink-0 text-slate-300" aria-hidden />
                          </View>
                          <View className="mt-3 flex items-center justify-between text-[12.5px]">
                            <Text className="text-slate-600">
                              <Text className="font-semibold text-slate-900 tabular-nums">{s.total.toLocaleString()}</Text> requests ·{" "}
                              <Text className="font-semibold text-amber-700 tabular-nums">{s.pending + s.inProgress}</Text> open
                            </Text>
                            {s.total > 0 && (
                              <View className={`rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold ${s.sla >= 90 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                                {s.sla}% on time
                              </View>
                            )}
                          </View>
                          <View className="mt-2 block">
                            <StackBar
                              parts={[
                                { value: s.resolved, className: "bg-emerald-400" },
                                { value: s.inProgress, className: "bg-sky-500" },
                                { value: s.pending, className: "bg-amber-400" },
                              ]}
                            />
                          </View>
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          </View>
        )}
      </View>
      {toast && <Toast className="bottom-[104px]">{toast}</Toast>}
    </View>
  );
}

function StaffRow({ user, dept, onClick }: { user: User; dept?: Department; onClick: () => void }) {
  return (
    <Pressable
      onPress={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <UserAvatar user={user} size={46} />
      <View className="min-w-0 flex-1">
        <Text className="block truncate text-[15px] font-semibold text-slate-900">{user.name}</Text>
        <Text className="block truncate text-[12.5px] text-slate-500">{user.title}</Text>
        <View className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <RoleBadge role={user.role} />
          <DeptBadge dept={dept} />
          {user.status !== "active" && <StatusPill status={user.status} />}
        </View>
      </View>
      <View className="shrink-0 text-right">
        <Text className="block text-[17px] leading-5 font-bold text-slate-900 tabular-nums">{user.actions7d ?? 0}</Text>
        <Text className="block text-[11px] text-slate-500">actions · 7d</Text>
      </View>
    </Pressable>
  );
}

/* ---------------- staff detail ---------------- */

export function StaffDetailScreen({
  user,
  departments,
  toast,
  onBack,
  onEditAccess,
  onOpenAccount,
}: {
  user: User;
  departments: Department[];
  toast?: string;
  onBack: () => void;
  onEditAccess: () => void;
  onOpenAccount: () => void;
}) {
  const dept = deptOf(departments, user.dept);
  const total = user.actions7d ?? 0;
  const idle = total === 0;
  return (
    <>
      <AuthLayout
        onBack={onBack}
        headerTitle={user.role === "admin" ? "Administrator" : "Employee"}
        footer={
          <Button icon={<Pencil className="size-[18px]" />} onPress={onEditAccess}>
            {user.role === "admin" ? "Edit scope & permissions" : "Edit assignment"}
          </Button>
        }
      >
        <View className="flex items-center gap-4 pt-1">
          <UserAvatar user={user} size={72} />
          <View className="min-w-0">
            <Text className="text-[20px] leading-6 font-bold tracking-tight">{user.name}</Text>
            <Text className="mt-0.5 text-[13.5px] text-slate-500">{user.title}</Text>
            <View className="mt-2 flex flex-wrap gap-1.5">
              <RoleBadge role={user.role} />
              <DeptBadge dept={dept} />
              <StatusPill status={user.status} />
            </View>
          </View>
        </View>

        <View className="mt-5 grid grid-cols-3 gap-2.5">
          <Kpi icon={Activity} label="Actions · 7d" value={String(total)} />
          <Kpi icon={Clock3} label="Last active" value={user.lastActive.replace(" ago", "")} />
          <Kpi icon={Building2} label="Scope" value={user.role === "admin" ? String(user.scopes?.length ?? 0) : "1"} note={user.role === "admin" ? "departments" : "department"} />
        </View>

        <View className="mt-6" aria-label="Responsibilities">
          <SectionHeader title="Responsibilities" />
          <Card className="p-4 text-[14px] leading-6 text-slate-700">
            {user.responsibilities || "No responsibilities recorded yet."}
          </Card>
        </View>

        {user.role === "admin" && (
          <View className="mt-6" aria-label="Scope and permissions">
            <SectionHeader title="Scope & permissions" action={<SuperOnlyTag />} />
            <Card className="p-4">
              <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Departments in scope</Text>
              <View className="mt-2 flex flex-wrap gap-1.5">
                {user.scopes?.length ? (
                  user.scopes.map((s) => <DeptBadge key={s} dept={deptOf(departments, s)} />)
                ) : (
                  <Text className="text-[13px] text-slate-500">None assigned</Text>
                )}
              </View>
              <Text className="mt-4 text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Permissions</Text>
              <View className="mt-2 space-y-2">
                {permissionList.map((p) => {
                  const on = user.perms?.includes(p.id);
                  return (
                    <View key={p.id} className={`flex items-start gap-2 text-[13.5px] ${on ? "text-slate-700" : "text-slate-400"}`}>
                      {on ? (
                        <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
                      ) : (
                        <X className="mt-0.5 size-4 shrink-0" aria-hidden />
                      )}
                      <Text>
                        {p.label}
                        <Text className="sr-only">{on ? " (granted)" : " (not granted)"}</Text>
                      </Text>
                    </View>
                  );
                })}
              </View>
              <View className="mt-3 flex items-start gap-1.5 border-t border-slate-100 pt-3 text-[12.5px] text-slate-500">
                <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                Admins can’t edit their own scope, create accounts or change roles.
              </View>
            </Card>
          </View>
        )}

        <View className="mt-6" aria-label="Activity monitoring">
          <SectionHeader title="Activity monitor" meta="last 7 days" />
          <Card className="p-4">
            {idle ? (
              <View className="flex items-center gap-3 text-[13.5px] text-slate-600">
                <View className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-400">
                  <Activity className="size-5" aria-hidden />
                </View>
                <Text>
                  <Text className="block font-semibold text-slate-900">No activity recorded</Text>
                  {user.status === "pending"
                    ? "Activity appears after their first sign-in."
                    : "No actions were performed this week."}
                </Text>
              </View>
            ) : (
              <>
                <Sparkbars
                  values={user.dailyActions ?? []}
                  label={`Daily actions, Monday to Sunday: ${(user.dailyActions ?? []).join(", ")}`}
                />
                <Text className="mt-3 border-t border-slate-100 pt-3 text-[13px] text-slate-600">
                  <Text className="text-slate-400">Latest: </Text>
                  {user.lastAction}
                </Text>
              </>
            )}
          </Card>
        </View>

        <View className="mt-6" aria-label="Account">
          <Pressable
            onPress={onOpenAccount}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            <Text>
              <Text className="block text-[14.5px] font-semibold">Account details</Text>
              <Text className="block text-[12.5px] text-slate-500">ID {user.id} · {user.email}</Text>
            </Text>
            <ChevronRight className="size-4 text-slate-300" aria-hidden />
          </Pressable>
        </View>
      </AuthLayout>
      {toast && <Toast className="bottom-28">{toast}</Toast>}
    </>
  );
}

/* ---------------- access & assignment form ---------------- */

export type AccessPreset = "default" | "errors" | "saving";

export function StaffAccessScreen({
  user,
  departments,
  preset,
  onCancel,
  onSave,
}: {
  user: User;
  departments: Department[];
  preset: AccessPreset;
  onCancel: () => void;
  onSave: (u: User) => void;
}) {
  const admin = user.role === "admin";
  const [dept, setDept] = useState(user.dept ?? "");
  const [resp, setResp] = useState(user.responsibilities ?? "");
  const [scopes, setScopes] = useState<string[]>(preset === "errors" ? [] : (user.scopes ?? []));
  const [perms, setPerms] = useState<PermissionId[]>(user.perms ?? []);
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const later = useTimeout();
  const scopeError = admin && scopes.length === 0 ? "Select at least one department. Without scope the admin can’t see any requests." : undefined;
  const deptError = !dept ? "Choose a department." : undefined;
  const bad = Boolean(scopeError || deptError);

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    if (bad) return;
    setSaving(true);
    later(() => {
      const d = deptOf(departments, dept);
      onSave({
        ...user,
        dept,
        unit: d?.name ?? user.unit,
        responsibilities: resp.trim(),
        ...(admin ? { scopes, perms } : {}),
      });
    }, 1100);
  }
  const toggle = <T extends string>(list: T[], v: T, on: boolean) => (on ? [...list, v] : list.filter((x) => x !== v));

  return (
    <AuthLayout
      onBack={onCancel}
      headerTitle={admin ? "Scope & permissions" : "Assignment"}
      onSubmit={submit}
      footer={
        <View className="flex gap-3">
          <Button variant="secondary" onPress={onCancel} disabled={saving} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={saving} loadingText="Saving…" className="flex-[1.6]">
            Save changes
          </Button>
        </View>
      }
    >
      <View className="flex items-center gap-3 pt-1">
        <UserAvatar user={user} size={44} />
        <View className="min-w-0 flex-1">
          <Text className="truncate text-[15px] font-semibold">{user.name}</Text>
          <Text className="text-[12.5px] text-slate-500">{user.title}</Text>
        </View>
        <SuperOnlyTag />
      </View>

      {submitted && bad && (
        <View className="mt-5">
          <Alert tone="error" title="Please fix the highlighted fields">
            Access hasn’t been updated yet.
          </Alert>
        </View>
      )}

      <View className="mt-6 space-y-5">
        <SelectField label="Primary department" icon={Building2} value={dept} disabled={saving} onChangeText={(text) => setDept(text)} error={submitted ? deptError : undefined}>
          <Option value="" disabled>
            Choose a department
          </Option>
          {departments.map((d) => (
            <Option key={d.id} value={d.id}>
              {d.name}
            </Option>
          ))}
        </SelectField>
        <View>
          <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
            Responsibilities
          </Text>
          <TextInput
            multiline numberOfLines={3}
            value={resp}
            disabled={saving}
            onChangeText={(text) => setResp(text)}
            placeholder="What is this person responsible for?"
            className="w-full resize-none rounded-[10px] border border-slate-300 bg-white p-3.5 text-[15px] outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50"
          />
        </View>
      </View>

      {admin && (
        <>
          <View className="mt-6">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
              Administrative scope
            </Text>
            <Text className="mt-1 text-[12.5px] text-slate-500">Departments whose requests and staff this admin manages.</Text>
            <View className="mt-1 divide-y divide-slate-100">
              {departments.map((d) => (
                <Checkbox
                  key={d.id}
                  label={d.name}
                  checked={scopes.includes(d.id)}
                  disabled={saving}
                  onChange={(v) => setScopes((s) => toggle(s, d.id, v))}
                />
              ))}
            </View>
            {submitted && scopeError && (
              <Text role="alert" className="mt-1.5 text-[13px] leading-[18px] text-red-600">
                {scopeError}
              </Text>
            )}
          </View>
          <View className="mt-6">
            <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Permissions</Text>
            <View className="mt-1 divide-y divide-slate-100">
              {permissionList.map((p) => (
                <Checkbox
                  key={p.id}
                  label={p.label}
                  description={p.hint}
                  checked={perms.includes(p.id)}
                  disabled={saving}
                  onChange={(v) => setPerms((s) => toggle(s, p.id, v))}
                />
              ))}
            </View>
          </View>
        </>
      )}
    </AuthLayout>
  );
}

/* ---------------- department detail ---------------- */

export type DeptPreset = "default" | "assignSheet" | "empty";

export function DepartmentDetailScreen({
  dept,
  departments,
  users,
  preset,
  toast,
  onBack,
  onEdit,
  onOpenStaff,
  onAssign,
}: {
  dept: Department;
  departments: Department[];
  users: User[];
  preset: DeptPreset;
  toast?: string;
  onBack: () => void;
  onEdit: () => void;
  onOpenStaff: (id: string) => void;
  onAssign: (ids: string[]) => void;
}) {
  const [sheet, setSheet] = useState(preset === "assignSheet");
  const s = deptStats[dept.id] ?? emptyStats;
  const team = users.filter((u) => isStaff(u) && u.dept === dept.id);
  const head = users.find((u) => u.id === dept.headId);
  const open = s.pending + s.inProgress;

  return (
    <>
      <AuthLayout
        onBack={onBack}
        headerTitle="Department"
        footer={
          <View className="flex gap-3">
            <Button variant="secondary" icon={<Pencil className="size-[18px]" />} onPress={onEdit} className="flex-1">
              Edit
            </Button>
            <Button icon={<UserPlus className="size-[18px]" />} onPress={() => setSheet(true)} className="flex-[1.4]">
              Assign people
            </Button>
          </View>
        }
      >
        <View className="flex items-start gap-3 pt-1">
          <View className={`mt-2 size-3 shrink-0 rounded-full ${dept.dot}`} aria-hidden />
          <View>
            <Text className="text-[22px] leading-7 font-bold tracking-tight">{dept.name}</Text>
            <Text className="mt-1 text-[14px] leading-5 text-slate-500">{dept.description}</Text>
          </View>
        </View>

        <View className="mt-6" aria-label="Request statistics">
          <SectionHeader title="Service requests" meta="this semester" />
          {s.total === 0 ? (
            <Card>
              <EmptyState icon={Loader} title="No requests yet">
                Statistics appear once students submit requests routed to this department.
              </EmptyState>
            </Card>
          ) : (
            <>
              <View className="grid grid-cols-2 gap-2.5">
                <Kpi icon={UsersRound} label="Total requests" value={s.total.toLocaleString()} note={`${s.complaints} complaints`} tone="brand" />
                <Kpi icon={Loader} label="Open requests" value={String(open)} note={`${s.pending} pending · ${s.inProgress} in progress`} tone="amber" />
                <Kpi icon={CircleCheck} label="Resolved" value={s.resolved.toLocaleString()} note={`${Math.round((s.resolved / s.total) * 100)}% of total`} tone="emerald" />
                <Kpi icon={Timer} label="Avg resolution" value={s.avgResolution} note={`${s.sla}% on time`} tone={s.sla >= 90 ? "slate" : "amber"} />
              </View>
              <Card className="mt-2.5 p-4">
                <StackBar
                  className="h-2.5"
                  parts={[
                    { value: s.resolved, className: "bg-emerald-400" },
                    { value: s.inProgress, className: "bg-sky-500" },
                    { value: s.pending, className: "bg-amber-400" },
                  ]}
                />
                <View className="mt-3 flex justify-between text-[12px] text-slate-600">
                  {[
                    ["Resolved", "bg-emerald-400"],
                    ["In progress", "bg-sky-500"],
                    ["Pending", "bg-amber-400"],
                  ].map(([l, c]) => (
                    <View key={l} className="flex items-center gap-1.5">
                      <View className={`size-2 rounded-full ${c}`} aria-hidden />
                      {l}
                    </View>
                  ))}
                </View>
              </Card>
            </>
          )}
        </View>

        <View className="mt-6" aria-label="Department head">
          <SectionHeader title="Responsible administrator" />
          <Card className="p-3.5">
            {head ? (
              <Pressable onPress={() => onOpenStaff(head.id)} className="flex w-full items-center gap-3 rounded-xl text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none">
                <UserAvatar user={head} size={42} />
                <View className="min-w-0 flex-1">
                  <Text className="block truncate text-[14.5px] font-semibold">{head.name}</Text>
                  <Text className="block truncate text-[12.5px] text-slate-500">{head.title}</Text>
                </View>
                <ChevronRight className="size-4 text-slate-300" aria-hidden />
              </Pressable>
            ) : (
              <Text className="text-[13.5px] text-slate-500">No administrator assigned. Edit the department to choose one.</Text>
            )}
          </Card>
        </View>

        <View className="mt-6" aria-label="Team">
          <SectionHeader title="Team" meta={String(team.length)} />
          {team.length === 0 ? (
            <Card>
              <EmptyState
                icon={UsersRound}
                title="No one assigned yet"
                action={
                  <Button className="h-11" icon={<UserPlus className="size-[18px]" />} onPress={() => setSheet(true)}>
                    Assign people
                  </Button>
                }
              >
                Assign administrators and employees so requests can be routed here.
              </EmptyState>
            </Card>
          ) : (
            <Card className="divide-y divide-slate-100">
              {team.map((u) => (
                <Pressable
                  key={u.id}
                  onPress={() => onOpenStaff(u.id)}
                  className="flex w-full items-center gap-3 p-3.5 text-left first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <UserAvatar user={u} size={40} />
                  <View className="min-w-0 flex-1">
                    <Text className="block truncate text-[14px] font-semibold">{u.name}</Text>
                    <Text className="block truncate text-[12.5px] text-slate-500">{u.title}</Text>
                  </View>
                  <RoleBadge role={u.role} />
                </Pressable>
              ))}
            </Card>
          )}
        </View>
      </AuthLayout>
      {sheet && (
        <AssignSheet
          dept={dept}
          departments={departments}
          users={users}
          onClose={() => setSheet(false)}
          onConfirm={(ids) => {
            onAssign(ids);
            setSheet(false);
          }}
        />
      )}
      {toast && <Toast className="bottom-28">{toast}</Toast>}
    </>
  );
}

function AssignSheet({
  dept,
  departments,
  users,
  onClose,
  onConfirm,
}: {
  dept: Department;
  departments: Department[];
  users: User[];
  onClose: () => void;
  onConfirm: (ids: string[]) => void;
}) {
  const candidates = users.filter((u) => isStaff(u) && u.dept !== dept.id && u.status !== "inactive");
  const [picked, setPicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const later = useTimeout();
  return (
    <Sheet title={`Assign to ${dept.short}`} subtitle="Selected people move to this department." onClose={() => !saving && onClose()}>
      {candidates.length === 0 ? (
        <EmptyState icon={UsersRound} title="Everyone is already here">
          All active admins and employees belong to this department.
        </EmptyState>
      ) : (
        <View className="divide-y divide-slate-100">
          {candidates.map((u) => (
            <View key={u.id}>
              <Pressable
                role="checkbox"
                aria-checked={picked.includes(u.id)}
                aria-label={u.name}
                onPress={() => setPicked((p) => (p.includes(u.id) ? p.filter((x) => x !== u.id) : [...p, u.id]))}
                className="flex items-center gap-3 py-2.5"
              >
                <UserAvatar user={u} size={40} />
                <View className="min-w-0 flex-1">
                  <Text className="block truncate text-[14.5px] font-semibold">{u.name}</Text>
                  <Text className="block truncate text-[12.5px] text-slate-500">
                    {roleLabel(u)} · now in {deptOf(departments, u.dept)?.short ?? u.unit}
                  </Text>
                </View>
                <View
                  aria-hidden
                  className={`grid size-6 shrink-0 place-items-center rounded-full border-2 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100 ${picked.includes(u.id) ? "border-brand-700 bg-brand-700" : "border-slate-300"}`}
                >
                  {picked.includes(u.id) && <Check className="size-3.5 text-white" strokeWidth={3} />}
                </View>
              </Pressable>
            </View>
          ))}
        </View>
      )}
      <View className="mt-5 flex gap-3">
        <Button variant="secondary" className="flex-1" onPress={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button
          className="flex-[1.4]"
          disabled={picked.length === 0}
          loading={saving}
          loadingText="Assigning…"
          onPress={() => {
            setSaving(true);
            later(() => onConfirm(picked), 900);
          }}
        >
          {picked.length ? `Assign ${picked.length}` : "Select people"}
        </Button>
      </View>
    </Sheet>
  );
}
const roleLabel = (u: User) => (u.role === "admin" ? "Admin" : "Employee");

/* ---------------- department form ---------------- */

export type DeptFormPreset = "default" | "errors" | "saving";
const palette = [
  { tint: "bg-orange-50 text-orange-700", dot: "bg-orange-500" },
  { tint: "bg-cyan-50 text-cyan-700", dot: "bg-cyan-500" },
  { tint: "bg-fuchsia-50 text-fuchsia-700", dot: "bg-fuchsia-500" },
  { tint: "bg-lime-50 text-lime-700", dot: "bg-lime-600" },
];

export function DepartmentFormScreen({
  dept,
  departments,
  users,
  preset,
  onCancel,
  onSave,
}: {
  dept?: Department;
  departments: Department[];
  users: User[];
  preset: DeptFormPreset;
  onCancel: () => void;
  onSave: (d: Department, isNew: boolean) => void;
}) {
  const editing = Boolean(dept);
  const admins = users.filter((u) => u.role === "admin" && u.status !== "inactive");
  const [name, setName] = useState(dept?.name ?? (preset === "errors" ? "IT Services" : ""));
  const [desc, setDesc] = useState(dept?.description ?? "");
  const [headId, setHeadId] = useState(dept?.headId ?? "");
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const later = useTimeout();

  const error =
    name.trim().length < 3
      ? "Enter a department name."
      : departments.some((d) => d.id !== dept?.id && d.name.toLowerCase() === name.trim().toLowerCase())
        ? "A department with this name already exists."
        : undefined;

  function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    if (error) return;
    setSaving(true);
    later(() => {
      const trimmed = name.trim();
      onSave(
        dept
          ? { ...dept, name: trimmed, short: dept.short === dept.name ? trimmed : dept.short, description: desc.trim(), headId: headId || undefined }
          : {
              id: `dept-${Date.now()}`,
              name: trimmed,
              short: trimmed.length > 16 ? trimmed.slice(0, 15).trimEnd() + "…" : trimmed,
              ...palette[departments.length % palette.length],
              description: desc.trim() || "No description yet.",
              headId: headId || undefined,
            },
        !editing,
      );
    }, 1100);
  }

  return (
    <AuthLayout
      onBack={onCancel}
      headerTitle={editing ? "Edit department" : "New department"}
      onSubmit={submit}
      footer={
        <View className="flex gap-3">
          <Button variant="secondary" onPress={onCancel} disabled={saving} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" loading={saving} loadingText={editing ? "Saving…" : "Creating…"} className="flex-[1.6]">
            {editing ? "Save changes" : "Create department"}
          </Button>
        </View>
      }
    >
      <View className="flex items-center justify-between gap-3 pt-1">
        <Text className="text-[14px] leading-5 text-slate-500">Departments receive and route service requests.</Text>
        <SuperOnlyTag />
      </View>
      {submitted && error && (
        <View className="mt-5">
          <Alert tone="error" title="Please fix the highlighted field">
            The department hasn’t been {editing ? "updated" : "created"} yet.
          </Alert>
        </View>
      )}
      <View className="mt-6 space-y-5">
        <TextField label="Department name" icon={Building2} value={name} disabled={saving} onChangeText={(text) => setName(text)} error={submitted ? error : undefined} />
        <View>
          <Text className="mb-1.5 block text-[13px] font-medium text-slate-700">
            Description
          </Text>
          <TextInput
            multiline numberOfLines={3}
            value={desc}
            disabled={saving}
            onChangeText={(text) => setDesc(text)}
            placeholder="What kinds of requests does it handle?"
            className="w-full resize-none rounded-[10px] border border-slate-300 bg-white p-3.5 text-[15px] outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-50"
          />
        </View>
        <SelectField
          label="Responsible administrator"
          icon={ShieldCheck}
          value={headId}
          disabled={saving}
          onChangeText={(text) => setHeadId(text)}
          hint="Optional. You can assign employees after creating the department."
        >
          <Option value="">No administrator yet</Option>
          {admins.map((a) => (
            <Option key={a.id} value={a.id}>
              {a.name} · {a.title}
            </Option>
          ))}
        </SelectField>
      </View>
      <View className="mt-6 flex items-center gap-1.5 text-[12.5px] text-slate-500">
        <FilePlus2 className="size-3.5" aria-hidden />
        Regular admins can’t create or edit departments.
      </View>
    </AuthLayout>
  );
}

