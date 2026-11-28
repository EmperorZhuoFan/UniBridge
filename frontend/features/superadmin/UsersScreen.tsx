import type { SubmitEvent } from "@/components/native";
import { useEffect, useState } from "react";
import {
  AtSign,
  Building2,
  Check,
  ChevronRight,
  Hash,
  Lock,
  Pencil,
  Phone,
  SlidersHorizontal,
  UserCheck,
  UserPlus,
  UserRound,
  UserRoundCog,
  UserRoundX,
  UsersRound,
} from "@/components/icons";
import { AuthLayout } from "@/components/AuthLayout";
import { allTracks, creditSpecializations, generalDepartments } from "@/services/mock/academics";
import { Card, SectionHeader } from "@/components/app";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Feedback";
import { TextField } from "@/components/Field";
import { Toast } from "@/components/Feedback";
import { EmptyState, ErrorState, SelectField } from "@/components/ui";
import {
  roleOrder,
  roleTotals,
  totalUsers,
  type Department,
  type Role,
  type User,
  type UserStatus,
} from "@/features/superadmin/data";
import {
  ConfirmSheet,
  DeptBadge,
  FilterChips,
  ListSkeleton,
  RoleBadge,
  SearchField,
  Sheet,
  StatusPill,
  SuperOnlyTag,
  TitleHeader,
  UserAvatar,
  Row,
  roleMeta,
  useLoadState,
  useTimeout,
} from "@/features/superadmin/ui";
import { OptGroup, Option, Pressable, Text, View } from "@/components/native";
import { ApiError, NetworkError } from "@/services/api/client";

export type UserFilters = { q: string; role: Role | "all"; status: UserStatus | "all" };
export const noFilters: UserFilters = { q: "", role: "all", status: "all" };

export function matchUser(u: User, f: UserFilters) {
  const q = f.q.trim().toLowerCase();
  return (
    (f.role === "all" || u.role === f.role) &&
    (f.status === "all" || u.status === f.status) &&
    (!q ||
      u.name.toLowerCase().includes(q) ||
      u.id.includes(q) ||
      u.email.toLowerCase().includes(q) ||
      roleMeta[u.role].label.toLowerCase().includes(q))
  );
}

/* ---------------- list ---------------- */

export function UserRow({ user, onClick }: { user: User; onClick: () => void }) {
  return (
    <Pressable
      onPress={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-[0_1px_2px_rgb(15_23_42/0.04)] hover:border-slate-300 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
    >
      <View className={user.status === "inactive" ? "opacity-50 grayscale" : ""}>
        <UserAvatar user={user} size={46} />
      </View>
      <View className="min-w-0 flex-1">
        <View className="flex items-center gap-2">
          <Text
            className={`truncate text-[15px] font-semibold ${user.status === "inactive" ? "text-slate-500" : "text-slate-900"}`}
          >
            {user.name}
          </Text>
        </View>
        <Text className="mt-0.5 block truncate text-[12.5px] text-slate-500">
          <Text className="tabular-nums">{user.id}</Text> · {user.email}
        </Text>
        <View className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <RoleBadge role={user.role} />
          {user.status !== "active" && <StatusPill status={user.status} />}
          <Text className="truncate text-[12px] text-slate-400">{user.unit}</Text>
        </View>
      </View>
      <ChevronRight className="size-4 shrink-0 text-slate-300" aria-hidden />
    </Pressable>
  );
}

export type UsersPreset = "default" | "filterSheet" | "filtered" | "noResults" | "loading" | "error";

export function UsersScreen({
  preset,
  unread,
  users,
  directoryLive,
  directoryLoading,
  directoryError,
  onRetryUsers,
  filters,
  setFilters,
  toast,
  onNotifications,
  onOpen,
  onCreate,
}: {
  preset: UsersPreset;
  unread: number;
  users: User[];
  directoryLive: boolean;
  directoryLoading: boolean;
  directoryError?: string;
  onRetryUsers: () => void;
  filters: UserFilters;
  setFilters: (f: UserFilters) => void;
  toast?: string;
  onNotifications: () => void;
  onOpen: (id: string) => void;
  onCreate: () => void;
}) {
  const load = useLoadState(preset);
  const [sheet, setSheet] = useState(preset === "filterSheet");
  const visible = users.filter((u) => matchUser(u, filters));
  const activeFilters = (filters.role !== "all" ? 1 : 0) + (filters.status !== "all" ? 1 : 0);
  const filtering = activeFilters > 0 || filters.q.trim() !== "";
  const counts = (r: Role) =>
    directoryLive ? users.filter((u) => u.role === r).length : roleTotals[r];

  return (
    <View className="relative flex min-h-0 flex-1 flex-col">
      <TitleHeader title="Users" unread={unread} onNotifications={onNotifications} />
      <View className="flex-1 overflow-y-auto bg-slate-50 px-5 pt-1 pb-8 [scrollbar-width:none]">
        <View className="flex gap-2.5">
          <View className="min-w-0 flex-1">
            <SearchField
              label="Search users"
              value={filters.q}
              onChange={(q) => setFilters({ ...filters, q })}
              placeholder="Name, university ID or email"
            />
          </View>
          <Pressable
            onPress={() => setSheet(true)}
            aria-label={activeFilters ? `Filters, ${activeFilters} applied` : "Filters"}
            className={`relative grid size-12 shrink-0 place-items-center rounded-xl border bg-white focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${activeFilters ? "border-brand-600 text-brand-700" : "border-slate-300 text-slate-700"}`}
          >
            <SlidersHorizontal className="size-5" aria-hidden />
            {activeFilters > 0 && (
              <View className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-brand-700 text-[11px] font-bold text-white ring-2 ring-slate-50">
                {activeFilters}
              </View>
            )}
          </Pressable>
        </View>

        <View className="mt-3">
          <FilterChips
            label="Filter by role"
            value={filters.role}
            onChange={(role) => setFilters({ ...filters, role })}
            options={[
              { id: "all" as const, label: "All", count: directoryLive ? users.length : totalUsers },
              ...roleOrder.map((r) => ({ id: r, label: roleMeta[r].plural, count: counts(r) })),
            ]}
          />
        </View>

        <View className="mt-4 flex items-center justify-between">
          <Text className="text-[13px] text-slate-500">
            {load.state === "ready" &&
              (filtering
                ? `${visible.length} ${visible.length === 1 ? "account" : "accounts"} found`
                : directoryLive
                  ? `Showing ${users.length} accounts`
                  : `Showing ${users.length} of ${totalUsers.toLocaleString()} accounts`)}
          </Text>
          {filtering && load.state === "ready" && (
            <Pressable
              onPress={() => setFilters(noFilters)}
              className="rounded-md text-[13px] font-semibold text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
            >
              Clear all
            </Pressable>
          )}
        </View>

        <View className="mt-2.5">
          {directoryError ? (
            <ErrorState
              title="Couldn’t load users"
              retrying={directoryLoading}
              onRetry={onRetryUsers}
            >
              {directoryError}
            </ErrorState>
          ) : directoryLoading || load.state === "loading" ? (
            <ListSkeleton />
          ) : load.state === "error" ? (
            <ErrorState title="Couldn’t load users" retrying={load.retrying} onRetry={load.retry}>
              The user directory is temporarily unavailable. Try again in a moment.
            </ErrorState>
          ) : visible.length === 0 ? (
            <Card>
              <EmptyState
                icon={UsersRound}
                title="No matching accounts"
                action={
                  <View className="flex flex-col gap-2">
                    <Button variant="secondary" className="h-11" onPress={() => setFilters(noFilters)}>
                      Clear search & filters
                    </Button>
                  </View>
                }
              >
                {filters.q ? `Nothing matches “${filters.q}”. ` : ""}Check the spelling, try a university
                ID, or widen the role and status filters.
              </EmptyState>
            </Card>
          ) : (
            <View className="space-y-2.5">
              {visible.map((u) => (
                <View key={u.id}>
                  <UserRow user={u} onClick={() => onOpen(u.id)} />
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* Create account: super-admin-only primary action */}
      <Pressable
        onPress={onCreate}
        className="absolute right-5 bottom-4 flex h-14 items-center gap-2 rounded-2xl bg-brand-700 pr-5 pl-4 text-[15px] font-semibold text-white shadow-[0_10px_24px_-8px_rgb(24_34_83/0.7)] hover:bg-brand-800 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
      >
        <UserPlus className="size-5" aria-hidden />
        New account
      </Pressable>

      {sheet && (
        <FilterSheet
          filters={filters}
          onApply={(f) => {
            setFilters(f);
            setSheet(false);
          }}
          onClose={() => setSheet(false)}
        />
      )}
      {toast && <Toast className="bottom-24">{toast}</Toast>}
    </View>
  );
}

function FilterSheet({
  filters,
  onApply,
  onClose,
}: {
  filters: UserFilters;
  onApply: (f: UserFilters) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(filters);
  const statuses: { id: UserStatus | "all"; label: string }[] = [
    { id: "all", label: "Any status" },
    { id: "active", label: "Active" },
    { id: "inactive", label: "Deactivated" },
    { id: "pending", label: "Invited" },
  ];
  return (
    <Sheet title="Filter users" subtitle="Narrow the directory by role and account status." onClose={onClose}>
      <View>
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">Role</Text>
        <View className="mt-2.5 flex flex-wrap gap-2">
          {(["all", ...roleOrder] as const).map((r) => {
            const on = draft.role === r;
            return (
              <Pressable
                key={r}
                aria-selected={on}
                onPress={() => setDraft({ ...draft, role: r })}
                className={`h-10 rounded-full border px-4 text-[14px] font-medium focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700"}`}
              >
                {r === "all" ? "All roles" : roleMeta[r].plural}
              </Pressable>
            );
          })}
        </View>
      </View>
      <View className="mt-6">
        <Text className="text-[12px] font-semibold tracking-[0.08em] text-slate-500 uppercase">
          Account status
        </Text>
        <View className="mt-2.5 flex flex-wrap gap-2">
          {statuses.map((s) => {
            const on = draft.status === s.id;
            return (
              <Pressable
                key={s.id}
                aria-selected={on}
                onPress={() => setDraft({ ...draft, status: s.id })}
                className={`h-10 rounded-full border px-4 text-[14px] font-medium focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none ${on ? "border-brand-700 bg-brand-700 text-white" : "border-slate-200 bg-white text-slate-700"}`}
              >
                {s.label}
              </Pressable>
            );
          })}
        </View>
      </View>
      <View className="mt-7 flex gap-3">
        <Button variant="secondary" className="flex-1" onPress={() => setDraft({ ...draft, role: "all", status: "all" })}>
          Reset
        </Button>
        <Button className="flex-[1.4]" onPress={() => onApply(draft)}>
          Show results
        </Button>
      </View>
    </Sheet>
  );
}

/* ---------------- detail ---------------- */

export type UserDetailPreset =
  | "default"
  | "deactivate"
  | "deactivateFailed"
  | "reactivate"
  | "roleChange"
  | "roleChangeAdmin";

const assignable: Role[] = ["student", "professor", "employee", "admin"];

export function UserDetailScreen({
  user,
  activationCode,
  preset,
  toast,
  departments,
  onBack,
  onEdit,
  onOpenStaff,
  onSetStatus,
  onChangeRole,
}: {
  user: User;
  activationCode?: string;
  preset: UserDetailPreset;
  toast?: string;
  departments: Department[];
  onBack: () => void;
  onEdit: () => void;
  onOpenStaff: () => void;
  onSetStatus: (status: UserStatus) => void;
  onChangeRole: (role: Role) => void;
}) {
  const [sheet, setSheet] = useState<"deactivate" | "reactivate" | "role" | undefined>(
    preset === "deactivate" || preset === "deactivateFailed"
      ? "deactivate"
      : preset === "reactivate"
        ? "reactivate"
        : preset === "roleChange" || preset === "roleChangeAdmin"
          ? "role"
          : undefined,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>(
    preset === "deactivateFailed"
      ? "The account service didn’t respond. No changes were made."
      : undefined,
  );
  const [newRole, setNewRole] = useState<Role>(
    preset === "roleChangeAdmin" ? "admin" : user.role === "student" ? "professor" : "student",
  );
  const later = useTimeout();
  const protectedAccount = user.role === "super";
  const isStaff = user.role === "admin" || user.role === "employee";
  const dept = departments.find((d) => d.id === user.dept);

  useEffect(() => {
    if (user.role !== "super" && assignable.includes(user.role) && newRole === user.role)
      setNewRole(assignable.find((r) => r !== user.role)!);
  }, [user.role, newRole]);

  function run(apply: () => void) {
    setBusy(true);
    setError(undefined);
    later(() => {
      setBusy(false);
      apply();
      setSheet(undefined);
    }, 1000);
  }

  return (
    <>
      <AuthLayout
        onBack={onBack}
        headerTitle="Account details"
        footer={
          <View className="space-y-2.5">
            {!protectedAccount && (
              <View className="flex gap-3">
                <Button variant="secondary" icon={<Pencil className="size-[18px]" />} onPress={onEdit} className="flex-1">
                  Edit
                </Button>
                {user.status === "inactive" ? (
                  <Button icon={<UserCheck className="size-[18px]" />} onPress={() => setSheet("reactivate")} className="flex-[1.4]">
                    Reactivate
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    icon={<UserRoundX className="size-[18px]" />}
                    onPress={() => setSheet("deactivate")}
                    className="flex-[1.4] border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Deactivate
                  </Button>
                )}
              </View>
            )}
            {protectedAccount && (
              <View className="flex items-center justify-center gap-1.5 text-[13px] text-slate-500">
                <Lock className="size-3.5" aria-hidden />
                Super admin accounts are protected
              </View>
            )}
          </View>
        }
      >
        <View className="flex flex-col items-center pt-1 text-center">
          <View className={user.status === "inactive" ? "opacity-60 grayscale" : ""}>
            <UserAvatar user={user} size={92} />
          </View>
          <Text className="mt-3 text-[22px] font-bold tracking-tight">{user.name}</Text>
          <Text className="mt-0.5 text-[14px] text-slate-500">{user.title ?? user.unit}</Text>
          <View className="mt-3 flex items-center gap-2">
            <RoleBadge role={user.role} />
            <StatusPill status={user.status} />
          </View>
        </View>

        {user.statusNote && (
          <View className="mt-5">
            <Alert tone={user.status === "inactive" ? "warning" : "info"} title={user.status === "inactive" ? "Account deactivated" : user.status === "pending" ? "Awaiting first sign-in" : "Protected account"}>
              {user.statusNote}
            </Alert>
          </View>
        )}

        {activationCode && (
          <View className="mt-5">
            <Alert tone="success" title="Student account saved">
              <Text>Give the student this one-time setup code. It expires in 7 days.</Text>
              <Text className="mt-2 text-lg font-bold tracking-widest">{activationCode}</Text>
              <Text className="mt-1">They must choose “Get Started” and complete setup before signing in.</Text>
            </Alert>
          </View>
        )}

        <View className="mt-6" aria-label="Account information">
          <SectionHeader title="Account information" />
          <Card className="px-4">
            <View className="divide-y divide-slate-100">
              <Row label="University ID" value={<Text className="tabular-nums">{user.id}</Text>} />
              <Row label="Email" value={user.email} />
              <Row label="Mobile" value={user.phone} />
              <Row label={isStaff ? "Department" : user.role === "student" ? "Program" : "Department"} value={dept?.name ?? user.unit} />
              <Row label="Member since" value={user.joined} />
              <Row label="Last active" value={user.lastActive} />
            </View>
          </Card>
        </View>

        <View className="mt-6" aria-label="Role and access">
          <SectionHeader title="Role & access" action={<SuperOnlyTag />} />
          <Card className="divide-y divide-slate-100">
            <View className="flex items-center justify-between gap-3 p-4">
              <View>
                <Text className="text-[12px] text-slate-500">Current role</Text>
                <Text className="mt-1 text-[15px] font-semibold">{roleMeta[user.role].label}</Text>
              </View>
              {protectedAccount ? (
                <View className="flex items-center gap-1.5 text-[13px] text-slate-400">
                  <Lock className="size-3.5" aria-hidden /> Locked
                </View>
              ) : (
                <Pressable
                  onPress={() => setSheet("role")}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-[14px] font-semibold text-slate-800 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
                >
                  <UserRoundCog className="size-4" aria-hidden />
                  Change role
                </Pressable>
              )}
            </View>
            {isStaff && (
              <Pressable
                onPress={onOpenStaff}
                className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
              >
                <Text>
                  <Text className="block text-[14.5px] font-semibold">
                    {user.role === "admin" ? "Scope & permissions" : "Responsibilities & department"}
                  </Text>
                  <Text className="block text-[12.5px] text-slate-500">View activity and assignments</Text>
                </Text>
                <ChevronRight className="size-4 text-slate-300" aria-hidden />
              </Pressable>
            )}
          </Card>
        </View>
      </AuthLayout>

      {sheet === "deactivate" && (
        <ConfirmSheet
          title={`Deactivate ${user.name.split(" ")[0]}’s account?`}
          danger
          confirmLabel="Deactivate account"
          loadingLabel="Deactivating…"
          loading={busy}
          error={error}
          onClose={() => !busy && setSheet(undefined)}
          onConfirm={() => run(() => onSetStatus("inactive"))}
          body={
            user.role === "admin" || user.role === "employee"
              ? "They will be signed out immediately and lose access to assigned requests. Open requests return to the department queue."
              : "They will be signed out immediately and can no longer use UniBridge. Their records are kept and the account can be reactivated at any time."
          }
        />
      )}
      {sheet === "reactivate" && (
        <ConfirmSheet
          title={`Reactivate ${user.name.split(" ")[0]}’s account?`}
          confirmLabel="Reactivate account"
          loadingLabel="Reactivating…"
          loading={busy}
          error={error}
          onClose={() => !busy && setSheet(undefined)}
          onConfirm={() => run(() => onSetStatus("active"))}
          body="They can sign in again with their existing credentials and will regain the access of their current role."
        />
      )}
      {sheet === "role" && (
        <Sheet
          title="Change role"
          subtitle={`${user.name} is currently ${roleMeta[user.role].label === "Admin" ? "an" : "a"} ${roleMeta[user.role].label.toLowerCase()}.`}
          onClose={() => !busy && setSheet(undefined)}
        >
          <View className="space-y-2" role="radiogroup" aria-label="New role">
            {assignable.map((r) => {
              const m = roleMeta[r];
              const Icon = m.icon;
              const current = r === user.role;
              const on = r === newRole;
              return (
                <View key={r}>
                  <Pressable
                    role="radio"
                    aria-checked={on}
                    disabled={current}
                    onPress={() => setNewRole(r)}
                    className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none disabled:opacity-50 ${on ? "border-brand-600 bg-brand-50/60" : "border-slate-200"}`}
                  >
                    <View className={`grid size-10 place-items-center rounded-xl ${m.tile}`}>
                      <Icon className="size-5" aria-hidden />
                    </View>
                    <View className="flex-1 text-[15px] font-semibold">
                      {m.label}
                      {current && <Text className="ml-2 text-[12px] font-medium text-slate-500">Current</Text>}
                    </View>
                    <View
                      className={`grid size-5 place-items-center rounded-full border-2 ${on ? "border-brand-700 bg-brand-700" : "border-slate-300"}`}
                    >
                      {on && <Check className="size-3 text-white" strokeWidth={3} aria-hidden />}
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
          {newRole === "admin" && (
            <View className="mt-4">
              <Alert tone="warning" title="Grants administrative access">
                Admins can assign requests and see employee data in their scope. You’ll set their
                departments and permissions next.
              </Alert>
            </View>
          )}
          <View className="mt-6 flex gap-3">
            <Button variant="secondary" className="flex-1" disabled={busy} onPress={() => setSheet(undefined)}>
              Cancel
            </Button>
            <Button
              className="flex-[1.4]"
              loading={busy}
              loadingText="Updating…"
              onPress={() => run(() => onChangeRole(newRole))}
            >
              Change to {roleMeta[newRole].label}
            </Button>
          </View>
        </Sheet>
      )}
      {toast && <Toast className="bottom-28">{toast}</Toast>}
    </>
  );
}

/* ---------------- create / edit ---------------- */

export type UserFormPreset = "default" | "errors" | "saving";
type Draft = { name: string; id: string; email: string; role: Role; unit: string; phone: string; dept: string };
type Errors = Partial<Record<keyof Draft, string>>;

const EMAIL_RE = /^[^\s@]+@unibridge\.edu$/i;

export function UserFormScreen({
  user,
  preset,
  users,
  departments,
  fixedRole,
  onCancel,
  onSave,
}: {
  user?: User;
  preset: UserFormPreset;
  users: User[];
  departments: Department[];
  fixedRole?: Role;
  onCancel: () => void;
  onSave: (draft: User, isNew: boolean) => void | Promise<void>;
}) {
  const editing = Boolean(user);
  const bad: Draft = {
    name: "",
    id: "10077312",
    email: "new.user@gmail.com",
    role: fixedRole ?? "student",
    unit: "",
    phone: "",
    dept: "",
  };
  const initial: Draft = user
    ? { name: user.name, id: user.id, email: user.email, role: user.role, unit: user.unit, phone: user.phone, dept: user.dept ?? "" }
    : preset === "errors"
      ? bad
      : { name: "", id: "", email: "", role: fixedRole ?? "student", unit: "", phone: "", dept: "" };

  const validate = (d: Draft): Errors => {
    const e: Errors = {};
    if (d.name.trim().length < 3) e.name = "Enter the person’s full name.";
    if (!editing) {
      if (!/^\d{8}$/.test(d.id)) e.id = "University IDs are 8 digits, e.g. 20250231.";
      else if (
        process.env.EXPO_PUBLIC_USE_MOCK_API === "1" &&
        users.some((u) => u.id === d.id)
      )
        e.id = "An account with this university ID already exists.";
    }
    if (!EMAIL_RE.test(d.email.trim())) e.email = "Use a university address ending in @unibridge.edu.";
    else if (
      process.env.EXPO_PUBLIC_USE_MOCK_API === "1" &&
      users.some((u) => u.email.toLowerCase() === d.email.trim().toLowerCase() && u.id !== user?.id)
    )
      e.email = "This email is already used by another account.";
    const staff = d.role === "admin" || d.role === "employee";
    if (staff && !d.dept) e.dept = "Choose the department this person belongs to.";
    if (!staff && !d.unit.trim()) e.unit = d.role === "student" ? "Choose the student’s program and placement." : "Choose the academic department or specialization.";
    return e;
  };

  const [draft, setDraft] = useState<Draft>(initial);
  const [errors, setErrors] = useState<Errors>(preset === "errors" ? validate(bad) : {});
  const [submitted, setSubmitted] = useState(preset === "errors");
  const [saving, setSaving] = useState(preset === "saving");
  const [saveError, setSaveError] = useState("");
  const staffRole = draft.role === "admin" || draft.role === "employee";
  const locked = user?.role === "super" || Boolean(fixedRole);

  function set<K extends keyof Draft>(k: K, v: Draft[K]) {
    const next = { ...draft, [k]: v };
    setDraft(next);
    if (submitted) setErrors(validate(next));
  }

  async function submit(e: SubmitEvent) {
    e.preventDefault();
    if (saving) return;
    setSubmitted(true);
    const errs = validate(draft);
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setSaving(true);
    setSaveError("");
    const dept = departments.find((d) => d.id === draft.dept);
    const base: User = user ?? {
      id: draft.id,
      name: "",
      email: "",
      role: draft.role,
      unit: "",
      status: "pending",
      lastActive: "Never signed in",
      joined: "Today",
      phone: "",
    };
    try {
      await onSave(
        {
          ...base,
          name: draft.name.trim(),
          email: draft.email.trim().toLowerCase(),
          role: draft.role,
          phone: draft.phone.trim() || base.phone || "Not provided",
          unit: staffRole ? (dept?.name ?? "") : draft.unit.trim(),
          dept: staffRole ? draft.dept : undefined,
          ...(draft.role === "admin" && !base.scopes ? { scopes: [draft.dept], perms: ["workload", "reports"] as User["perms"] } : {}),
          ...(staffRole && !base.actions7d ? { actions7d: 0, dailyActions: [0, 0, 0, 0, 0, 0, 0], lastAction: "No activity yet" } : {}),
        },
        !editing,
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setSaveError("A user with this university ID or email already exists.");
      } else if (error instanceof NetworkError) {
        setSaveError("Could not reach UniBridge. Check the connection and try again.");
      } else {
        setSaveError(error instanceof Error ? error.message : "Could not save this account.");
      }
    } finally {
      setSaving(false);
    }
  }

  const roles: Role[] = ["student", "professor", "employee", "admin"];
  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <AuthLayout
      onBack={onCancel}
      headerTitle={editing ? "Edit account" : "Create account"}
      onSubmit={submit}
      footer={
        <View className="flex gap-3">
          <Button variant="secondary" onPress={onCancel} className="flex-1" disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" loading={saving} loadingText={editing ? "Saving…" : "Creating…"} className="flex-[1.6]">
            {editing ? "Save changes" : "Create account"}
          </Button>
        </View>
      }
    >
      <View className="flex items-center justify-between gap-3 pt-1">
        <Text className="text-[14px] leading-5 text-slate-500">
          {editing
            ? "Update account details."
            : draft.role === "student"
              ? "After creation, share the one-time setup code so the student can set a password."
              : "Create a user account."}
        </Text>
        <SuperOnlyTag />
      </View>

      {hasErrors && (
        <View className="mt-5">
          <Alert tone="error" title="Please fix the highlighted fields">
            The account hasn’t been {editing ? "updated" : "created"} yet.
          </Alert>
        </View>
      )}
      {saveError && (
        <View className="mt-5">
          <Alert tone="error" title="Account was not saved">
            {saveError}
          </Alert>
        </View>
      )}

      <View className="mt-6 space-y-5">
        <TextField label="Full name" icon={UserRound} autoComplete="off" value={draft.name} disabled={saving} onChangeText={(text) => set("name", text)} error={errors.name} />
        <TextField
          label="University ID"
          icon={Hash}
          inputMode="numeric"
          maxLength={8}
          value={draft.id}
          disabled={saving || editing}
          onChangeText={(text) => set("id", text.replace(/\D/g, ""))}
          error={errors.id}
          hint={editing ? "IDs can’t be changed after creation." : undefined}
        />
        <TextField label="University email" icon={AtSign} type="email" inputMode="email" autoCapitalize="none" value={draft.email} disabled={saving} onChangeText={(text) => set("email", text)} error={errors.email} placeholder="name@unibridge.edu" />
        <SelectField
          label="Role"
          icon={UserRoundCog}
          value={draft.role}
          disabled={saving || locked}
          onChangeText={(text) => set("role", text as Role)}
          hint={
            user?.role === "super" ? "Super admin roles can’t be changed here." :
            draft.role === "admin" ? (
              <View className="flex items-center gap-1.5 text-amber-800">
                <Lock className="size-3.5" aria-hidden />
                Admin access can only be granted by a super admin. Set scope after creating.
              </View>
            ) : undefined
          }
        >
          {user?.role === "super" ? (
            <Option value="super">Super Admin</Option>
          ) : (
            roles.map((r) => (
              <Option key={r} value={r}>
                {roleMeta[r].label}
              </Option>
            ))
          )}
        </SelectField>
        {staffRole ? (
          <SelectField label="Department" icon={Building2} value={draft.dept} disabled={saving} onChangeText={(text) => set("dept", text)} error={errors.dept} required>
            <Option value="" disabled>
              Choose a department
            </Option>
            {departments.map((d) => (
              <Option key={d.id} value={d.id}>
                {d.name}
              </Option>
            ))}
          </SelectField>
        ) : (
          <SelectField
            label={draft.role === "student" ? "Program" : "Academic department"}
            icon={Building2}
            value={draft.unit}
            disabled={saving}
            onChangeText={(text) => set("unit", text)}
            error={errors.unit}
            required
          >
            <Option value="" disabled>
              {draft.role === "student" ? "Choose a program and placement" : "Choose a department or specialization"}
            </Option>
            {draft.role === "student" ? (
              <>
                <OptGroup label="General Program (4 years)">
                  {allTracks.filter((t) => t.academic.program === "general").map((t) => (
                    <Option key={t.id} value={t.label}>{t.label}</Option>
                  ))}
                </OptGroup>
                <OptGroup label="Credit Program">
                  {allTracks.filter((t) => t.academic.program === "credit").map((t) => (
                    <Option key={t.id} value={t.label}>{t.label}</Option>
                  ))}
                </OptGroup>
              </>
            ) : (
              <>
                <OptGroup label="General Program departments">
                  {generalDepartments.map((d) => (
                    <Option key={d.code} value={`${d.code} — ${d.name}`}>{d.code} — {d.name}</Option>
                  ))}
                </OptGroup>
                <OptGroup label="Credit Program specializations">
                  {creditSpecializations.map((s) => (
                    <Option key={s.id} value={s.name}>{s.name}</Option>
                  ))}
                </OptGroup>
              </>
            )}
          </SelectField>
        )}
        <TextField label="Mobile (optional)" icon={Phone} type="tel" inputMode="tel" value={draft.phone} disabled={saving} onChangeText={(text) => set("phone", text)} />
      </View>
    </AuthLayout>
  );
}

