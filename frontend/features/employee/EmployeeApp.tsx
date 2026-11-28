import { useEffect, useState } from "react";
import { ClipboardList, History, House, UserRound } from "@/components/icons";
import { BottomNav, type NavTab } from "@/components/BottomNav";
import { ModulesSheet } from "@/components/app";
import { ModuleScreen } from "@/components/ModuleScreen";
import { NotificationsScreen, type NotificationsPreset } from "@/components/NotificationsScreen";
import { roleModules, type ModuleId } from "@/services/mock/modules";
import {
  employeeNotificationConfig,
  initialEmployeeNotifications,
  initialEmployeeProfile,
  initialRequests,
  type EmployeeProfile,
  type RequestStatus,
  type ServiceRequest,
} from "@/features/employee/data";
import { EmployeeHomeScreen, type EmpHomePreset } from "@/features/employee/HomeScreen";
import {
  EmployeeEditProfileScreen,
  EmployeeProfileScreen,
  type EmpEditPreset,
} from "@/features/employee/ProfileScreen";
import {
  RequestDetailScreen,
  RequestNoAccessScreen,
  type DetailPreset,
} from "@/features/employee/RequestDetailScreen";
import { RequestsScreen } from "@/features/employee/RequestsScreen";
import { statusMeta } from "@/components/requests";
import { HistoryScreen } from "@/features/employee/HistoryScreen";
import { formatDuration, historyRequests, withResolutionMeta } from "@/features/employee/history";
import {
  ProcessRequestScreen,
  RequestProcessedScreen,
  type ProcessPreset,
} from "@/features/employee/ProcessRequestScreen";
import { priorityRank } from "@/features/employee/data";
import { View } from "@/components/native";

type TabId = "home" | "requests" | "history" | "profile";

export type EmpNav =
  | { view: "home" }
  | { view: "requests"; filter?: RequestStatus }
  | { view: "profile" }
  | { view: "history" }
  | { view: "request"; requestId: string }
  | { view: "process"; requestId: string }
  | { view: "processed"; requestId: string; from: RequestStatus; to: RequestStatus }
  | { view: "noAccess" }
  | { view: "notifications" }
  | { view: "editProfile" }
  | { view: ModuleId };

const moduleIds = ["services", "career", "assistant", "nexus", "ss"];

function applyUpdate(
  r: ServiceRequest,
  status: RequestStatus,
  response: string,
  internal = "",
): ServiceRequest {
  const changed = status !== r.status;
  const stamp = Date.now();
  const entries: ServiceRequest["timeline"] = [];
  if (changed || response) {
    entries.push({
      id: `u-${stamp}`,
      at: "Just now",
      title: !changed
        ? "Response sent to student"
        : status === "resolved"
          ? "Resolved"
          : `Status changed to ${statusMeta[status].label}`,
      body: response || undefined,
      by: "You",
      tone: !changed ? "note" : status === "resolved" ? "resolve" : "status",
      visibility: "student",
    });
  }
  if (internal) {
    entries.push({
      id: `i-${stamp}`,
      at: "Just now",
      title: "Internal note",
      body: internal,
      by: "You",
      tone: "note",
      visibility: "internal",
    });
  }
  const resolvedNow = changed && status === "resolved";
  return {
    ...r,
    status,
    attention: changed || response ? undefined : r.attention,
    timeline: [...r.timeline, ...entries],
    ...(resolvedNow
      ? { resolvedShort: "Today", resolvedAge: 0, resolutionTime: formatDuration(r.age) }
      : {}),
  };
}

const allRequests: ServiceRequest[] = [...withResolutionMeta(initialRequests), ...historyRequests];

/** Employee shell: navigation stack + request state for requests assigned to this employee only. */
export function EmployeeApp({
  initial,
  preset,
  onNavChange,
  onSignOut,
}: {
  initial: EmpNav;
  preset: string;
  onNavChange: (nav: EmpNav) => void;
  onSignOut: () => void;
}) {
  const [stack, setStack] = useState<EmpNav[]>(() =>
    initial.view === "request" || initial.view === "noAccess"
      ? [{ view: "requests" }, initial]
      : initial.view === "process" || initial.view === "processed"
        ? [{ view: "requests" }, { view: "request", requestId: initial.requestId }, initial]
        : [initial],
  );
  const [activePreset, setActivePreset] = useState(preset);
  const [requests, setRequests] = useState<ServiceRequest[]>(() =>
    initial.view === "processed"
      ? allRequests.map((r) =>
          r.id === initial.requestId
            ? applyUpdate(
                r,
                initial.to,
                initial.to === "resolved"
                  ? "Replaced the faulty valve and checked the line for leaks. Everything is dry and working normally."
                  : "Plumber on the way. Water supply to the bathroom is shut off as a precaution.",
              )
            : r,
        )
      : allRequests,
  );
  const [notifications, setNotifications] = useState(() =>
    preset === "empty" && initial.view === "notifications" ? [] : initialEmployeeNotifications,
  );
  const [profile, setProfile] = useState<EmployeeProfile>(initialEmployeeProfile);
  const [sheetOpen, setSheetOpen] = useState(preset === "modules");
  const [toast, setToast] = useState<string | undefined>(
    preset === "updated" ? "Profile updated" : undefined,
  );

  const nav = stack[stack.length - 1];

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(undefined), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  function update(next: EmpNav[]) {
    setStack(next);
    setActivePreset("default");
    onNavChange(next[next.length - 1]);
  }
  const push = (n: EmpNav) => update([...stack, n]);
  const back = () => update(stack.length > 1 ? stack.slice(0, -1) : [{ view: "home" }]);
  const switchTab = (n: EmpNav) => update([n]);

  const unread = notifications.filter((n) => !n.read).length;
  const pending = requests.filter((r) => r.status === "pending").length;
  const header = {
    unread,
    onModules: () => setSheetOpen(true),
    onNotifications: () => push({ view: "notifications" }),
  };
  const tabs: NavTab<TabId>[] = [
    { id: "home", label: "Home", icon: House },
    { id: "requests", label: "Requests", icon: ClipboardList, badge: pending },
    { id: "history", label: "History", icon: History },
    { id: "profile", label: "Profile", icon: UserRound },
  ];
  const isTab = ["home", "requests", "history", "profile", ...moduleIds].includes(nav.view);
  const openRequest = (id: string) => push({ view: "request", requestId: id });

  let content;
  switch (nav.view) {
    case "home":
      content = (
        <EmployeeHomeScreen
          {...header}
          preset={activePreset as EmpHomePreset}
          requests={requests}
          onProfile={() => switchTab({ view: "profile" })}
          onOpenRequest={openRequest}
          onFilter={(filter) =>
            switchTab(filter === "resolved" ? { view: "history" } : { view: "requests", filter })
          }
        />
      );
      break;
    case "requests":
      content = (
        <RequestsScreen
          {...header}
          key={nav.filter ?? "all"}
          preset={activePreset}
          initialFilter={nav.filter}
          requests={requests}
          onOpen={openRequest}
          onHistory={() => switchTab({ view: "history" })}
        />
      );
      break;
    case "history":
      content = (
        <HistoryScreen {...header} preset={activePreset} requests={requests} onOpen={openRequest} />
      );
      break;
    case "request": {
      const id = nav.requestId;
      content = (
        <RequestDetailScreen
          request={requests.find((r) => r.id === id)!}
          preset={activePreset as DetailPreset}
          onBack={back}
          onProcess={() => push({ view: "process", requestId: id })}
        />
      );
      break;
    }
    case "process": {
      const id = nav.requestId;
      content = (
        <ProcessRequestScreen
          request={requests.find((r) => r.id === id)!}
          preset={activePreset as ProcessPreset}
          onBack={back}
          onSubmit={(status, response, internal) =>
            setRequests((list) =>
              list.map((r) => (r.id === id ? applyUpdate(r, status, response, internal) : r)),
            )
          }
          onDone={(from, to) =>
            update([...stack.slice(0, -1), { view: "processed", requestId: id, from, to }])
          }
        />
      );
      break;
    }
    case "processed": {
      const id = nav.requestId;
      const next = requests
        .filter((r) => r.id !== id && r.status !== "resolved")
        .sort(
          (a, b) =>
            priorityRank[a.priority] - priorityRank[b.priority] ||
            Number(Boolean(b.attention)) - Number(Boolean(a.attention)),
        )[0];
      content = (
        <RequestProcessedScreen
          request={requests.find((r) => r.id === id)!}
          from={nav.from}
          to={nav.to}
          next={next}
          onViewRequest={back}
          onQueue={() => switchTab({ view: "requests" })}
          onOpenNext={(nid) => update([{ view: "requests" }, { view: "request", requestId: nid }])}
        />
      );
      break;
    }
    case "noAccess":
      content = <RequestNoAccessScreen onBack={back} />;
      break;
    case "notifications":
      content = (
        <NotificationsScreen
          config={employeeNotificationConfig}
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
        <EmployeeProfileScreen
          {...header}
          profile={profile}
          requests={requests}
          toast={toast}
          onEdit={() => push({ view: "editProfile" })}
          onSignOut={onSignOut}
        />
      );
      break;
    case "editProfile":
      content = (
        <EmployeeEditProfileScreen
          preset={activePreset as EmpEditPreset}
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
    default:
      content = <ModuleScreen id={nav.view} {...header} />;
  }

  const activeTab = (["home", "requests", "history", "profile"] as string[]).includes(nav.view)
    ? (nav.view as TabId)
    : undefined;

  return (
    <View className="relative flex h-full flex-col bg-white">
      <View
        key={JSON.stringify(nav)}
        className={`flex min-h-0 flex-1 flex-col ${isTab ? "animate-[fade-in_0.2s_ease-out]" : "animate-screen-in"}`}
      >
        {content}
      </View>
      {isTab && (
        <BottomNav tabs={tabs} active={activeTab} onChange={(id) => switchTab({ view: id })} />
      )}
      <ModulesSheet
        open={sheetOpen}
        current="services"
        available={roleModules.employee}
        onClose={() => setSheetOpen(false)}
        onSelect={() => {
          // University Services is the employee’s own workspace, so it opens Home.
          setSheetOpen(false);
          switchTab({ view: "home" });
        }}
      />
    </View>
  );
}
