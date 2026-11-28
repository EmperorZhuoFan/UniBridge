import { useEffect, useState } from "react";
import { BarChart3, House, UserRound, UsersRound, Building2 } from "@/components/icons";
import { BottomNav, type NavTab } from "@/components/BottomNav";
import { NotificationsScreen, type NotificationsPreset } from "@/components/NotificationsScreen";
import {
  initialDepartments,
  initialSuperNotifications,
  initialUsers,
  superNotificationConfig,
  type Department,
  type Role,
  type User,
  type UserStatus,
} from "@/features/superadmin/data";
import { SuperHomeScreen, type SuperHomePreset } from "@/features/superadmin/HomeScreen";
import {
  PlatformConfigScreen,
  SecurityScreen,
  SuperProfileScreen,
  type ConfigPreset,
  type SecurityPreset,
} from "@/features/superadmin/ProfileScreen";
import { SuperReportsScreen } from "@/features/superadmin/ReportsScreen";
import {
  DepartmentDetailScreen,
  DepartmentFormScreen,
  StaffAccessScreen,
  StaffDetailScreen,
  StaffScreen,
  noStaffFilters,
  type AccessPreset,
  type DeptFormPreset,
  type DeptPreset,
  type StaffFilters,
  type StaffPreset,
  type StaffSeg,
} from "@/features/superadmin/StaffScreen";
import {
  UserDetailScreen,
  UserFormScreen,
  UsersScreen,
  noFilters,
  type UserDetailPreset,
  type UserFilters,
  type UserFormPreset,
  type UsersPreset,
} from "@/features/superadmin/UsersScreen";
import { useToastState } from "@/features/superadmin/ui";
import { View } from "@/components/native";
import { createStudentAccount, listManagedUsers } from "@/services/superadmin/userService";

type TabId = "home" | "users" | "staff" | "reports" | "profile";

export type SuperNav =
  | { view: "home" }
  | { view: "users"; role?: Role }
  | { view: "staff"; seg?: StaffSeg }
  | { view: "reports" }
  | { view: "profile" }
  | { view: "user"; userId: string }
  | { view: "userForm"; userId?: string; role?: Role }
  | { view: "staffDetail"; userId: string }
  | { view: "staffAccess"; userId: string }
  | { view: "department"; deptId: string }
  | { view: "deptForm"; deptId?: string }
  | { view: "notifications" }
  | { view: "security" }
  | { view: "config" };

const tabIds: string[] = ["home", "users", "staff", "reports", "profile"];

function initialStack(n: SuperNav): SuperNav[] {
  switch (n.view) {
    case "user":
      return [{ view: "users" }, n];
    case "userForm":
      if (n.userId) return [{ view: "users" }, { view: "user", userId: n.userId }, n];
      return [n.role === "admin" || n.role === "employee" ? { view: "staff" } : { view: "users" }, n];
    case "staffDetail":
      return [{ view: "staff" }, n];
    case "staffAccess":
      return [{ view: "staff" }, { view: "staffDetail", userId: n.userId }, n];
    case "department":
      return [{ view: "staff", seg: "departments" }, n];
    case "deptForm":
      return n.deptId
        ? [{ view: "staff", seg: "departments" }, { view: "department", deptId: n.deptId }, n]
        : [{ view: "staff", seg: "departments" }, n];
    case "notifications":
      return [{ view: "home" }, n];
    case "security":
    case "config":
      return [{ view: "profile" }, n];
    default:
      return [n];
  }
}

/** Super admin shell: platform-wide oversight. Not reachable from any regular admin session. */
export function SuperAdminApp({
  initial,
  preset,
  onNavChange,
  onSignOut,
}: {
  initial: SuperNav;
  preset: string;
  onNavChange: (nav: SuperNav) => void;
  onSignOut: () => void;
}) {
  const [stack, setStack] = useState<SuperNav[]>(() => initialStack(initial));
  const [activePreset, setActivePreset] = useState(preset);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [usersLoading, setUsersLoading] = useState(process.env.EXPO_PUBLIC_USE_MOCK_API !== "1");
  const [usersError, setUsersError] = useState<string>();
  const [usersAttempt, setUsersAttempt] = useState(0);
  const [studentActivation, setStudentActivation] = useState<{ userId: string; code: string }>();
  const [departments, setDepartments] = useState<Department[]>(initialDepartments);
  const [notifications, setNotifications] = useState(() =>
    preset === "empty" && initial.view === "notifications" ? [] : initialSuperNotifications,
  );
  const [filters, setFilters] = useState<UserFilters>(() =>
    initial.view === "users" && initial.role
      ? { ...noFilters, role: initial.role }
      : preset === "filtered"
        ? { ...noFilters, status: "inactive" }
        : preset === "noResults" && initial.view === "users"
          ? { ...noFilters, q: "Zaid Mansour" }
          : noFilters,
  );
  const [seg, setSeg] = useState<StaffSeg>(
    initial.view === "staff" && (initial.seg === "departments" || preset === "departments")
      ? "departments"
      : initial.view === "department" || initial.view === "deptForm"
        ? "departments"
        : "people",
  );
  const [staffFilters, setStaffFilters] = useState<StaffFilters>(
    preset === "admins"
      ? { ...noStaffFilters, role: "admin" }
      : preset === "noResults" && initial.view === "staff"
        ? { ...noStaffFilters, q: "Mansour Daher" }
        : noStaffFilters,
  );
  const [toast, setToast] = useToastState(
    {
      created: "Account created. Invitation sent to d.rimawi@unibridge.edu",
      deactivated: "Account deactivated. Sessions were ended.",
      reactivated: "Account reactivated",
      updated: "Scope and permissions updated",
      assigned: "2 people assigned to Admissions",
      deptCreated: "Department created",
    }[preset],
  );

  const demoMode = process.env.EXPO_PUBLIC_USE_MOCK_API === "1";
  useEffect(() => {
    if (demoMode) return;
    let active = true;
    setUsersLoading(true);
    setUsersError(undefined);
    listManagedUsers()
      .then((records) => {
        if (active) setUsers(records);
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : "Could not load user accounts.";
        setUsersError(message);
        console.error("Could not load accounts from UniBridge.", error);
      })
      .finally(() => {
        if (active) setUsersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [demoMode, usersAttempt]);

  const nav = stack[stack.length - 1];

  function update(next: SuperNav[], keepPreset = false) {
    setStack(next);
    if (!keepPreset) setActivePreset("default");
    onNavChange(next[next.length - 1]);
  }
  const push = (n: SuperNav) => update([...stack, n]);
  const back = () => update(stack.length > 1 ? stack.slice(0, -1) : [{ view: "home" }]);
  const switchTab = (n: SuperNav) => update([n]);
  const replaceTop = (...n: SuperNav[]) => update([...stack.slice(0, -1), ...n]);

  const unread = notifications.filter((n) => !n.read).length;
  const header = { unread, onNotifications: () => push({ view: "notifications" }) };
  const tabs: NavTab<TabId>[] = [
    { id: "home", label: "Home", icon: House },
    { id: "users", label: "Users", icon: UsersRound },
    { id: "staff", label: "Staff", icon: Building2 },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "profile", label: "Profile", icon: UserRound },
  ];
  const isTab = tabIds.includes(nav.view);
  const findUser = (id: string) => users.find((u) => u.id === id) ?? users[0];
  const patchUser = (id: string, fn: (u: User) => User) =>
    setUsers((l) => l.map((u) => (u.id === id ? fn(u) : u)));

  async function saveUser(u: User, isNew: boolean) {
    if (isNew) {
      if (u.role === "student" && process.env.EXPO_PUBLIC_USE_MOCK_API !== "1") {
        const created = await createStudentAccount({
          userCode: u.id,
          fullName: u.name,
          email: u.email,
          program: u.unit,
          phone: u.phone === "Not provided" ? undefined : u.phone,
        });
        setUsers((l) => [u, ...l]);
        setStudentActivation({ userId: u.id, code: created.activation_code });
        setToast("Student account saved. Share the setup code so they can set a password.");
        replaceTop({ view: "user", userId: u.id });
        return;
      }
      setUsers((l) => [u, ...l]);
      const staffRole = u.role === "admin" || u.role === "employee";
      setToast(
        staffRole
          ? `${u.role === "admin" ? "Admin" : "Employee"} account created. Set their access next.`
          : `Account created. Invitation sent to ${u.email}`,
      );
      replaceTop(
        ...(staffRole
          ? ([{ view: "staffDetail", userId: u.id }, { view: "staffAccess", userId: u.id }] as SuperNav[])
          : ([{ view: "user", userId: u.id }] as SuperNav[])),
      );
    } else {
      patchUser(u.id, () => u);
      setToast("Changes saved");
      back();
    }
  }

  function changeRole(id: string, role: Role) {
    const u = findUser(id);
    patchUser(id, (x) => ({
      ...x,
      role,
      ...(role === "admin"
        ? { scopes: x.scopes ?? [], perms: x.perms ?? ["workload", "reports"], title: x.title ?? "Administrator" }
        : {}),
    }));
    setToast(
      role === "admin"
        ? `${u.name} is now an admin. Set their scope under Staff.`
        : `${u.name} is now ${role === "employee" ? "an" : "a"} ${role}`,
    );
  }

  let content;
  switch (nav.view) {
    case "home":
      content = (
        <SuperHomeScreen
          {...header}
          preset={activePreset as SuperHomePreset}
          onProfile={() => switchTab({ view: "profile" })}
          onUsers={() => {
            setFilters(noFilters);
            switchTab({ view: "users" });
          }}
          onRole={(r) => {
            setFilters({ ...noFilters, role: r });
            if (r === "admin" || r === "employee") {
              setStaffFilters({ ...noStaffFilters, role: r });
              switchTab({ view: "staff" });
            } else switchTab({ view: "users", role: r });
          }}
          onNav={(t) => {
            if (t === "users") {
              setFilters({ ...noFilters, status: "pending" });
              switchTab({ view: "users" });
            } else if (t === "staff") {
              setStaffFilters({ ...noStaffFilters, role: "admin" });
              switchTab({ view: "staff" });
            } else if (t === "departments") {
              setSeg("departments");
              switchTab({ view: "department", deptId: "registrar" });
            } else push({ view: "notifications" });
          }}
          onCreateAccount={() => push({ view: "userForm" })}
          onCreateDept={() => push({ view: "deptForm" })}
          onConfig={() => push({ view: "config" })}
          onViewAllActivity={() => push({ view: "notifications" })}
        />
      );
      break;
    case "users":
      content = (
        <UsersScreen
          {...header}
          preset={activePreset as UsersPreset}
          users={users}
          directoryLive={!demoMode}
          directoryLoading={usersLoading}
          directoryError={usersError}
          onRetryUsers={() => setUsersAttempt((attempt) => attempt + 1)}
          filters={filters}
          setFilters={setFilters}
          toast={toast}
          onOpen={(id) => push({ view: "user", userId: id })}
          onCreate={() => push({ view: "userForm" })}
        />
      );
      break;
    case "user":
      content = (
        <UserDetailScreen
          user={findUser(nav.userId)}
          activationCode={studentActivation?.userId === nav.userId ? studentActivation.code : undefined}
          preset={activePreset as UserDetailPreset}
          toast={toast}
          departments={departments}
          onBack={back}
          onEdit={() => push({ view: "userForm", userId: nav.userId })}
          onOpenStaff={() => push({ view: "staffDetail", userId: nav.userId })}
          onSetStatus={(s: UserStatus) => {
            patchUser(nav.userId, (u) => ({
              ...u,
              status: s,
              statusNote: s === "inactive" ? "Deactivated just now by you" : undefined,
              lastActive: s === "inactive" ? u.lastActive : "Just now",
            }));
            setToast(s === "inactive" ? "Account deactivated. Sessions were ended." : "Account reactivated");
          }}
          onChangeRole={(r) => changeRole(nav.userId, r)}
        />
      );
      break;
    case "userForm":
      content = (
        <UserFormScreen
          user={nav.userId ? findUser(nav.userId) : undefined}
          preset={activePreset as UserFormPreset}
          users={users}
          departments={departments}
          fixedRole={nav.role}
          onCancel={back}
          onSave={saveUser}
        />
      );
      break;
    case "staff":
      content = (
        <StaffScreen
          {...header}
          preset={activePreset as StaffPreset}
          users={users}
          departments={departments}
          seg={seg}
          setSeg={setSeg}
          filters={staffFilters}
          setFilters={setStaffFilters}
          toast={toast}
          onOpenStaff={(id) => push({ view: "staffDetail", userId: id })}
          onOpenDept={(id) => push({ view: "department", deptId: id })}
          onCreateAdmin={() => push({ view: "userForm", role: "admin" })}
          onCreateEmployee={() => push({ view: "userForm", role: "employee" })}
          onCreateDept={() => push({ view: "deptForm" })}
        />
      );
      break;
    case "staffDetail":
      content = (
        <StaffDetailScreen
          user={findUser(nav.userId)}
          departments={departments}
          toast={toast}
          onBack={back}
          onEditAccess={() => push({ view: "staffAccess", userId: nav.userId })}
          onOpenAccount={() => push({ view: "user", userId: nav.userId })}
        />
      );
      break;
    case "staffAccess":
      content = (
        <StaffAccessScreen
          user={findUser(nav.userId)}
          departments={departments}
          preset={activePreset as AccessPreset}
          onCancel={back}
          onSave={(u) => {
            patchUser(u.id, () => u);
            setToast("Scope and permissions updated");
            back();
          }}
        />
      );
      break;
    case "department": {
      const d = departments.find((x) => x.id === nav.deptId) ?? departments[0];
      content = (
        <DepartmentDetailScreen
          dept={d}
          departments={departments}
          users={users}
          preset={activePreset as DeptPreset}
          toast={toast}
          onBack={back}
          onEdit={() => push({ view: "deptForm", deptId: d.id })}
          onOpenStaff={(id) => push({ view: "staffDetail", userId: id })}
          onAssign={(ids) => {
            setUsers((l) => l.map((u) => (ids.includes(u.id) ? { ...u, dept: d.id, unit: d.name } : u)));
            setToast(`${ids.length} ${ids.length === 1 ? "person" : "people"} assigned to ${d.short}`);
          }}
        />
      );
      break;
    }
    case "deptForm":
      content = (
        <DepartmentFormScreen
          dept={nav.deptId ? departments.find((d) => d.id === nav.deptId) : undefined}
          departments={departments}
          users={users}
          preset={activePreset as DeptFormPreset}
          onCancel={back}
          onSave={(d, isNew) => {
            if (isNew) {
              setDepartments((l) => [...l, d]);
              setToast("Department created. Assign people to start routing requests.");
              replaceTop({ view: "department", deptId: d.id });
            } else {
              setDepartments((l) => l.map((x) => (x.id === d.id ? d : x)));
              setToast("Department updated");
              back();
            }
          }}
        />
      );
      break;
    case "reports":
      content = <SuperReportsScreen {...header} preset={activePreset} />;
      break;
    case "notifications":
      content = (
        <NotificationsScreen
          config={superNotificationConfig}
          preset={activePreset as NotificationsPreset}
          items={notifications}
          onBack={back}
          onMarkRead={(id) => setNotifications((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)))}
          onMarkAllRead={() => setNotifications((l) => l.map((n) => ({ ...n, read: true })))}
        />
      );
      break;
    case "profile":
      content = (
        <SuperProfileScreen
          {...header}
          toast={toast}
          onSecurity={() => push({ view: "security" })}
          onConfig={() => push({ view: "config" })}
          onSignOut={onSignOut}
        />
      );
      break;
    case "security":
      content = <SecurityScreen preset={activePreset as SecurityPreset} onBack={back} />;
      break;
    case "config":
      content = (
        <PlatformConfigScreen
          preset={activePreset as ConfigPreset}
          onBack={back}
          onSaved={() => setToast("Platform configuration applied")}
        />
      );
      break;
  }

  const activeTab = tabIds.includes(nav.view) ? (nav.view as TabId) : undefined;

  return (
    <View className="relative flex h-full flex-col bg-white">
      <View
        key={JSON.stringify(nav)}
        className={`flex min-h-0 flex-1 flex-col ${isTab ? "animate-[fade-in_0.2s_ease-out]" : "animate-screen-in"}`}
      >
        {content}
      </View>
      {isTab && <BottomNav tabs={tabs} active={activeTab} onChange={(id) => switchTab({ view: id })} />}
    </View>
  );
}
