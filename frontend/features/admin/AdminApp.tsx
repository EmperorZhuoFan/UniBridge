import { useEffect, useState } from "react";
import { BarChart3, Briefcase, ClipboardList, House, Inbox, UserRound, Users } from "@/components/icons";
import { BottomNav, type NavTab } from "@/components/BottomNav";
import { ModulesSheet } from "@/components/app";
import { ModuleScreen } from "@/components/ModuleScreen";
import { Toast } from "@/components/Feedback";
import { NotificationsScreen, type NotificationsPreset } from "@/components/NotificationsScreen";
import { roleModules, type ModuleId } from "@/services/mock/modules";
import { AssignScreen, recommend, type AssignPreset, type AssignTarget } from "@/features/admin/AssignScreen";
import {
  adminNotificationConfig,
  admin,
  deptById,
  initialAdminNotifications,
  initialAdminProfile,
  initialAdminRequests,
  isUnassigned,
  staffById,
  type AdminProfile,
  type AdminRequest,
  type DeptId,
} from "@/features/admin/data";
import { EmployeeDetailScreen, EmployeesScreen } from "@/features/admin/EmployeesScreen";
import { AdminHomeScreen, type AdminHomePreset } from "@/features/admin/HomeScreen";
import { AdminEditProfileScreen, AdminProfileScreen, type AdminEditPreset } from "@/features/admin/ProfileScreen";
import { ReportsScreen } from "@/features/admin/ReportsScreen";
import { OppsScreen } from "@/features/career/admin/OppsScreen";
import { OppFormScreen, type OppValues, type SaveAction } from "@/features/career/admin/OppFormScreen";
import {
  OppDetailScreen,
  OppNoAccessScreen,
  actionToast,
  type ManageAction,
} from "@/features/career/admin/OppDetailScreen";
import { AppsScreen } from "@/features/career/admin/AppsScreen";
import { AppDetailScreen } from "@/features/career/admin/AppDetailScreen";
import { InsightsScreen } from "@/features/career/admin/InsightsScreen";
import {
  appStatusMeta,
  initialApplications,
  initialOpps,
  nextOppId,
  todayIso,
  type AdminApplication,
  type AdminOpp,
  type AppStatus,
  type OppStatus,
} from "@/features/career/admin/data";
import { AdminSS, type SxNav } from "@/features/intelligence/admin/AdminSS";
import { AdminRequestDetailScreen, AdminRequestsScreen, type StatusFilter } from "@/features/admin/RequestsScreen";
import { View } from "@/components/native";
import { useSession } from "@/hooks/useSession";

type TabId = "home" | "requests" | "employees" | "reports" | "profile";

export type AdminNav =
  | { view: "home" }
  | { view: "requests"; status?: StatusFilter }
  | { view: "employees"; dept?: DeptId }
  | { view: "reports" }
  | { view: "profile" }
  | { view: "request"; requestId: string }
  | { view: "assign"; requestId: string }
  | { view: "employee"; employeeId: string }
  | { view: "notifications" }
  | { view: "editProfile" }
  | { view: "opps"; status?: OppStatus }
  | { view: "opp"; oppId: string }
  | { view: "oppForm"; oppId?: string }
  | { view: "oppNoAccess" }
  | { view: "apps"; oppId?: string; status?: AppStatus }
  | { view: "app"; appId: string }
  | { view: "insights" }
  | { view: "ss"; sx?: SxNav }
  | { view: ModuleId };

const tabIds: string[] = ["home", "requests", "employees", "reports", "profile"];
const moduleIds = ["services", "career", "assistant", "nexus", "ss"];
type CareerTab = "home" | "opps" | "apps" | "insights" | "profile";
const careerTabViews: string[] = ["opps", "apps", "insights"];
const careerViews: string[] = ["opps", "opp", "oppForm", "oppNoAccess", "apps", "app", "insights"];

function applyAssignment(r: AdminRequest, t: AssignTarget, note: string, actorName: string): AdminRequest {
  const person = t.employeeId ? staffById[t.employeeId] : undefined;
  const wasAssigned = Boolean(r.assigneeId || r.queued);
  const who = person ? person.name : `${deptById[t.dept].short} queue`;
  return {
    ...r,
    department: t.dept,
    assigneeId: t.employeeId,
    queued: !t.employeeId,
    status: "pending",
    attention: undefined,
    timeline: [
      ...r.timeline,
      {
        id: `as-${Date.now()}`,
        at: "Just now",
        title: `${wasAssigned ? "Reassigned" : "Assigned"} to ${who}`,
        body: note || undefined,
        by: `${actorName} (you)`,
        tone: "assign",
      },
    ],
  };
}

/** Admin shell. All data is pre-scoped to the admin's division. */
export function AdminApp({
  initial,
  preset,
  onNavChange,
  onSignOut,
}: {
  initial: AdminNav;
  preset: string;
  onNavChange: (nav: AdminNav) => void;
  onSignOut: () => void;
}) {
  const { user } = useSession();
  const actorName = user?.fullName ?? admin.name;
  const [stack, setStack] = useState<AdminNav[]>(() => {
    if (initial.view === "assign")
      return [{ view: "requests" }, { view: "request", requestId: initial.requestId }, initial];
    if (initial.view === "request") return [{ view: "requests" }, initial];
    if (initial.view === "employee") return [{ view: "employees" }, initial];
    if (initial.view === "opp" || initial.view === "oppNoAccess")
      return [{ view: "opps" }, initial];
    if (initial.view === "oppForm")
      return initial.oppId
        ? [{ view: "opps" }, { view: "opp", oppId: initial.oppId }, initial]
        : [{ view: "opps" }, initial];
    if (initial.view === "app") return [{ view: "apps" }, initial];
    return [initial];
  });
  const [activePreset, setActivePreset] = useState(preset);
  const [requests, setRequests] = useState<AdminRequest[]>(() => {
    if (preset === "assigned" && initial.view === "assign") {
      const r = initialAdminRequests.find((x) => x.id === initial.requestId)!;
      const to = recommend(r, r.department, initialAdminRequests);
      return initialAdminRequests.map((x) =>
        x.id === r.id ? applyAssignment(x, { dept: r.department, employeeId: to }, "", actorName) : x,
      );
    }
    return initialAdminRequests;
  });
  const [notifications, setNotifications] = useState(() =>
    preset === "empty" && initial.view === "notifications" ? [] : initialAdminNotifications,
  );
  const [opps, setOpps] = useState<AdminOpp[]>(initialOpps);
  const [applications, setApplications] = useState<AdminApplication[]>(initialApplications);
  const [profile, setProfile] = useState<AdminProfile>(initialAdminProfile);
  const [sheetOpen, setSheetOpen] = useState(preset === "modules");
  // SS System keeps its own drill-down stack and reports when it is deeper than a section root.
  const [ssDeep, setSsDeep] = useState(false);
  const [toast, setToast] = useState<string | undefined>(
    preset === "updated" ? "Profile updated" : undefined,
  );
  // Keep the pre-assignment request for the confirmation screen preset.
  const [assignSnapshot] = useState(() =>
    initial.view === "assign"
      ? initialAdminRequests.find((x) => x.id === initial.requestId)
      : undefined,
  );

  const nav = stack[stack.length - 1];

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(undefined), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  function update(next: AdminNav[]) {
    setStack(next);
    setActivePreset("default");
    onNavChange(next[next.length - 1]);
  }
  const push = (n: AdminNav) => update([...stack, n]);
  const back = () => update(stack.length > 1 ? stack.slice(0, -1) : [{ view: "home" }]);
  const switchTab = (n: AdminNav) => update([n]);

  const unread = notifications.filter((n) => !n.read).length;
  const unassignedCount = requests.filter(isUnassigned).length;
  const onCareer = careerViews.includes(nav.view);
  const newApps = applications.filter((a) => a.status === "submitted").length;
  const header = {
    unread,
    onModules: () => setSheetOpen(true),
    onNotifications: () => push({ view: "notifications" }),
  };
  const tabs: NavTab<TabId>[] = [
    { id: "home", label: "Home", icon: House },
    { id: "requests", label: "Requests", icon: ClipboardList, badge: unassignedCount },
    { id: "employees", label: "Employees", icon: Users },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "profile", label: "Profile", icon: UserRound },
  ];
  const careerTabs: NavTab<CareerTab>[] = [
    { id: "home", label: "Home", icon: House },
    { id: "opps", label: "Opportunities", icon: Briefcase },
    { id: "apps", label: "Applications", icon: Inbox, badge: newApps },
    { id: "insights", label: "Overview", icon: BarChart3 },
    { id: "profile", label: "Profile", icon: UserRound },
  ];
  const isTab =
    [...tabIds, ...moduleIds, ...careerTabViews].includes(nav.view) && !(nav.view === "ss" && ssDeep);

  function saveOpp(values: OppValues, action: SaveAction, id?: string) {
    const status: OppStatus = action === "publish" ? "published" : "draft";
    if (id) {
      setOpps((list) =>
        list.map((o) =>
          o.id === id
            ? {
                ...o,
                ...values,
                status: action === "publish" ? "published" : o.status,
                publishedOn: action === "publish" ? (o.publishedOn ?? todayIso) : o.publishedOn,
                updatedOn: todayIso,
              }
            : o,
        ),
      );
      setToast(
        action === "publish"
          ? "Opportunity published"
          : action === "save"
            ? "Changes saved"
            : "Draft saved",
      );
      update([{ view: "opps" }, { view: "opp", oppId: id }]);
      return;
    }
    const newId = nextOppId(opps);
    setOpps((list) => [
      {
        ...values,
        id: newId,
        unit: "Career Services Office",
        status,
        createdOn: todayIso,
        publishedOn: status === "published" ? todayIso : undefined,
        updatedOn: todayIso,
      },
      ...list,
    ]);
    setToast(action === "publish" ? "Opportunity published" : "Draft saved");
    update([{ view: "opps" }, { view: "opp", oppId: newId }]);
  }

  function manageOpp(id: string, action: ManageAction) {
    setOpps((list) =>
      list.map((o) =>
        o.id !== id
          ? o
          : action === "publish"
            ? {
                ...o,
                status: "published",
                publishedOn: o.publishedOn ?? todayIso,
                updatedOn: todayIso,
              }
            : action === "close"
              ? {
                  ...o,
                  status: "closed",
                  closedOn: todayIso,
                  closedHow: `Closed by ${actorName}`,
                  updatedOn: todayIso,
                }
              : { ...o, status: "archived", archivedOn: todayIso, updatedOn: todayIso },
      ),
    );
    setToast(actionToast[action]);
  }

  function reviewApp(id: string, status: AppStatus, note: string, share: boolean) {
    setApplications((list) =>
      list.map((a) => {
        if (a.id !== id) return a;
        const changed = status !== a.status;
        return {
          ...a,
          status,
          reviewNote: note || a.reviewNote,
          history: [
            ...a.history,
            {
              id: `rv-${Date.now()}`,
              at: "Just now",
              title: changed ? `Moved to ${appStatusMeta[status].label}` : "Note added",
              body: note ? `${note}${share ? "" : " (admins only)"}` : undefined,
              by: actorName,
            },
          ],
        };
      }),
    );
    setToast("Review saved");
  }
  const openRequest = (id: string) => push({ view: "request", requestId: id });
  const find = (id: string) => requests.find((r) => r.id === id)!;

  let content;
  switch (nav.view) {
    case "home":
      content = (
        <AdminHomeScreen
          {...header}
          preset={activePreset as AdminHomePreset}
          requests={requests}
          onProfile={() => switchTab({ view: "profile" })}
          onOpenRequest={openRequest}
          onAssign={(id) =>
            update([
              ...stack,
              { view: "request", requestId: id },
              { view: "assign", requestId: id },
            ])
          }
          onFilter={(status) => switchTab({ view: "requests", status })}
          onEmployees={() => switchTab({ view: "employees" })}
          onOpenEmployee={(id) => push({ view: "employee", employeeId: id })}
        />
      );
      break;
    case "requests":
      content = (
        <AdminRequestsScreen
          {...header}
          key={nav.status ?? "all"}
          preset={activePreset}
          initialStatus={nav.status}
          requests={requests}
          onOpen={openRequest}
        />
      );
      break;
    case "request":
      content = (
        <AdminRequestDetailScreen
          request={find(nav.requestId)}
          requests={requests}
          toast={toast}
          onBack={back}
          onAssign={() => push({ view: "assign", requestId: nav.requestId })}
        />
      );
      break;
    case "assign": {
      const id = nav.requestId;
      const source = activePreset === "assigned" && assignSnapshot ? assignSnapshot : find(id);
      content = (
        <AssignScreen
          request={source}
          requests={requests}
          preset={activePreset as AssignPreset}
          onBack={back}
          onDone={() => switchTab({ view: "requests" })}
          onConfirm={(t, note) =>
            setRequests((list) => list.map((r) => (r.id === id ? applyAssignment(r, t, note, actorName) : r)))
          }
        />
      );
      break;
    }
    case "employees":
      content = (
        <EmployeesScreen
          {...header}
          key={nav.dept ?? "all"}
          preset={activePreset}
          initialDept={nav.dept}
          requests={requests}
          onOpen={(id) => push({ view: "employee", employeeId: id })}
        />
      );
      break;
    case "employee":
      content = (
        <EmployeeDetailScreen
          employeeId={nav.employeeId}
          requests={requests}
          onBack={back}
          onOpenRequest={openRequest}
        />
      );
      break;
    case "reports":
      content = <ReportsScreen {...header} preset={activePreset} />;
      break;
    case "opps":
      content = (
        <OppsScreen
          {...header}
          key={nav.status ?? "all"}
          preset={activePreset}
          initialStatus={nav.status}
          opps={activePreset === "empty" ? [] : opps}
          applications={applications}
          onOpen={(id) => push({ view: "opp", oppId: id })}
          onCreate={() => push({ view: "oppForm" })}
        />
      );
      break;
    case "opp": {
      const id = nav.oppId;
      content = (
        <OppDetailScreen
          preset={activePreset}
          opp={opps.find((o) => o.id === id)}
          applications={applications}
          onBack={back}
          onEdit={() => push({ view: "oppForm", oppId: id })}
          onViewApplications={() => switchTab({ view: "apps", oppId: id })}
          onAction={(a) => manageOpp(id, a)}
        />
      );
      break;
    }
    case "oppForm": {
      const id = nav.oppId;
      content = (
        <OppFormScreen
          preset={activePreset}
          opp={id ? opps.find((o) => o.id === id) : undefined}
          onBack={back}
          onSave={(values, action) => saveOpp(values, action, id)}
        />
      );
      break;
    }
    case "oppNoAccess":
      content = <OppNoAccessScreen onBack={back} />;
      break;
    case "apps":
      content = (
        <AppsScreen
          {...header}
          key={`${nav.oppId ?? ""}-${nav.status ?? ""}`}
          preset={activePreset}
          initialOpp={nav.oppId}
          initialStatus={nav.status}
          opps={opps}
          applications={activePreset === "empty" ? [] : applications}
          onOpen={(id) => push({ view: "app", appId: id })}
        />
      );
      break;
    case "app": {
      const a = applications.find((x) => x.id === nav.appId);
      content = (
        <AppDetailScreen
          preset={activePreset}
          application={a}
          opp={a ? opps.find((o) => o.id === a.oppId) : undefined}
          onBack={back}
          onViewOpp={() => a && push({ view: "opp", oppId: a.oppId })}
          onSave={(status, note, share) => reviewApp(nav.appId, status, note, share)}
        />
      );
      break;
    }
    case "insights":
      content = (
        <InsightsScreen
          {...header}
          preset={activePreset}
          opps={opps}
          applications={applications}
          onOpenOpps={(status) => switchTab({ view: "opps", status })}
          onOpenOpp={(id) => push({ view: "opp", oppId: id })}
        />
      );
      break;
    case "notifications":
      content = (
        <NotificationsScreen
          config={adminNotificationConfig}
          preset={activePreset as NotificationsPreset}
          items={notifications}
          onBack={back}
          onMarkRead={(id) =>
            setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
          }
          onMarkAllRead={() => setNotifications((list) => list.map((n) => ({ ...n, read: true })))}
        />
      );
      break;
    case "profile":
      content = (
        <AdminProfileScreen
          {...header}
          profile={profile}
          toast={toast}
          onEdit={() => push({ view: "editProfile" })}
          onSignOut={onSignOut}
        />
      );
      break;
    case "editProfile":
      content = (
        <AdminEditProfileScreen
          preset={activePreset as AdminEditPreset}
          profile={profile}
          onCancel={back}
          onSave={(p) => {
            setProfile(p);
            setToast("Profile updated");
            back();
          }}
        />
      );
      break;
    case "ss":
      content = (
        <AdminSS
          initial={("sx" in nav && nav.sx) || { v: "dash" }}
          preset={activePreset}
          chrome={header}
          onNav={(sx) => onNavChange({ view: "ss", sx })}
          onDepth={setSsDeep}
        />
      );
      break;
    default:
      content = <ModuleScreen id={nav.view} {...header} />;
  }

  const activeTab = tabIds.includes(nav.view) ? (nav.view as TabId) : undefined;
  const activeCareerTab = careerTabViews.includes(nav.view) ? (nav.view as CareerTab) : undefined;

  return (
    <View className="relative flex h-full flex-col bg-white">
      <View
        key={JSON.stringify(nav)}
        className={`flex min-h-0 flex-1 flex-col ${isTab ? "animate-[fade-in_0.2s_ease-out]" : "animate-screen-in"}`}
      >
        {content}
      </View>
      {isTab &&
        (careerTabViews.includes(nav.view) ? (
          <BottomNav
            tabs={careerTabs}
            active={activeCareerTab}
            onChange={(id) => switchTab({ view: id })}
          />
        ) : (
          <BottomNav tabs={tabs} active={activeTab} onChange={(id) => switchTab({ view: id })} />
        ))}
      {toast && onCareer && <Toast className={isTab ? "bottom-24" : "bottom-8"}>{toast}</Toast>}
      <ModulesSheet
        open={sheetOpen}
        current={onCareer ? "career" : nav.view === "ss" ? "ss" : "services"}
        available={roleModules.admin}
        onClose={() => setSheetOpen(false)}
        onSelect={(id) => {
          setSheetOpen(false);
          // University Services is the admin’s own request workspace, so it opens Home.
          switchTab(id === "career" ? { view: "opps" } : id === "ss" ? { view: "ss" } : { view: "home" });
        }}
      />
    </View>
  );
}
