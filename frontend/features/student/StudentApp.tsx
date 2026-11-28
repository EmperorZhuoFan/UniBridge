import { useEffect, useState } from "react";
import { ApiError } from "@/services/api/client";
import { useSession } from "@/hooks/useSession";
import {
  fetchStudentDashboard,
  type StudentDashboardData,
} from "@/services/student/dashboardService";
import { fetchStudentProfile, saveStudentProfile } from "@/services/student/profileService";
import { Briefcase, ClipboardList, House, Sparkles, UserRound } from "@/components/icons";
import { BottomNav, type NavTab } from "@/components/BottomNav";
import { ModulesSheet } from "@/components/app";
import {
  initialNotifications,
  initialProfile,
  studentNotificationConfig,
  type EditableProfile,
  type ModuleId,
} from "@/features/student/data";
import { EditProfileScreen, type EditPreset } from "@/features/student/EditProfileScreen";
import { HomeScreen, type HomePreset } from "@/features/student/HomeScreen";
import { ModuleScreen } from "@/components/ModuleScreen";
import { NotificationsScreen, type NotificationsPreset } from "@/components/NotificationsScreen";
import { ProfileScreen } from "@/features/student/ProfileScreen";
import { CommandApp } from "@/features/command/student/CommandApp";
import { CommandProvider, commandViews, mainViews, type CommandView } from "@/features/command/student/workspace";
import { NexusApp } from "@/features/nexus/student/NexusApp";
import { NexusProvider, nexusMain, nexusViews, type NexusView } from "@/features/nexus/student/store";
import { SSApp } from "@/features/intelligence/student/SSApp";
import { SSProvider, ssMain, ssViews } from "@/features/intelligence/student/store";
import type { View as SSView } from "@/features/intelligence/student/data";
import { ServicesHome } from "@/features/services/student/ServicesHome";
import { SubmitScreen } from "@/features/services/student/SubmitScreen";
import { RequestDetailScreen } from "@/features/services/student/RequestDetailScreen";
import { MyRequestsScreen, type ListInit } from "@/features/services/student/MyRequestsScreen";
import { ConfirmationScreen } from "@/features/services/student/ConfirmationScreen";
import { CareerHome, type BrowseInit } from "@/features/career/student/CareerHome";
import { BrowseScreen } from "@/features/career/student/BrowseScreen";
import { OpportunityDetailScreen } from "@/features/career/student/OpportunityDetailScreen";
import { ApplyScreen } from "@/features/career/student/ApplyScreen";
import { SubmittedScreen } from "@/features/career/student/SubmittedScreen";
import { MyApplicationsScreen } from "@/features/career/student/MyApplicationsScreen";
import { ApplicationDetailScreen } from "@/features/career/student/ApplicationDetailScreen";
import {
  buildApplication,
  initialApplications,
  nextApplicationId,
  opportunityById,
  type Application,
  type ApplicationInput,
} from "@/features/career/student/data";
import {
  buildRequest,
  initialStudentRequests,
  nextRequestId,
  sampleSubmitted,
  type CategoryId,
  type NewRequestInput,
  type StudentRequest,
} from "@/features/services/student/data";
import { View } from "@/components/native";

export type StudentView =
  | "home"
  | "profile"
  | "editProfile"
  | "notifications"
  | "myRequests"
  | "newRequest"
  | "requestDetail"
  | "requestSubmitted"
  | "opportunities"
  | "opportunity"
  | "apply"
  | "applied"
  | "applications"
  | "application"
  | CommandView
  | NexusView
  | SSView
  | ModuleId;
export type StudentPreset =
  | HomePreset
  | EditPreset
  | NotificationsPreset
  | "emptySkills"
  | "updated"
  | `req:${string}`
  | (string & {});

type TabId = "home" | "services" | "career" | "assistant" | "profile";

const studentTabs: NavTab<TabId>[] = [
  { id: "home", label: "Home", icon: House },
  { id: "services", label: "Services", icon: ClipboardList },
  { id: "career", label: "Career", icon: Briefcase },
  { id: "assistant", label: "Assistant", icon: Sparkles },
  { id: "profile", label: "Profile", icon: UserRound },
];

const tabViews: StudentView[] = [
  "home",
  "services",
  "career",
  "assistant",
  "profile",
  ...mainViews,
  ...nexusMain,
  ...ssMain,
];

/**
 * Student app shell. `view` is controlled by the parent so the review panel can
 * deep-link; data such as notifications and profile edits persist while mounted.
 */
export function StudentApp({
  view,
  preset,
  onNavigate,
  onSignOut,
}: {
  view: StudentView;
  preset: StudentPreset;
  onNavigate: (view: StudentView) => void;
  onSignOut: () => void;
}) {
  const { user, signOut } = useSession();
  const demoMode = process.env.EXPO_PUBLIC_USE_MOCK_API === "1";
  const [dashboard, setDashboard] = useState<StudentDashboardData | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(!demoMode);
  const [dashboardError, setDashboardError] = useState<string>();
  const [dashboardAttempt, setDashboardAttempt] = useState(0);

  useEffect(() => {
    if (demoMode) return;
    let active = true;
    setDashboardLoading(true);
    setDashboardError(undefined);
    fetchStudentDashboard()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          void signOut().catch((signOutError: unknown) => {
            console.error("Could not clear the expired UniBridge session.", signOutError);
          });
          return;
        }
        setDashboardError(
          error instanceof Error ? error.message : "Could not load your academic data.",
        );
      })
      .finally(() => {
        if (active) setDashboardLoading(false);
      });
    return () => {
      active = false;
    };
  }, [demoMode, dashboardAttempt, signOut]);

  const [notifications, setNotifications] = useState(() =>
    !demoMode || preset === "empty"
      ? []
      : preset === "allRead"
        ? initialNotifications.map((n) => ({ ...n, read: true }))
        : initialNotifications,
  );
  const [profile, setProfile] = useState<EditableProfile>(() =>
    preset === "emptySkills" ? { ...initialProfile, skills: [], interests: [] } : initialProfile,
  );
  const [profileError, setProfileError] = useState<string>();

  useEffect(() => {
    if (demoMode) return;
    let active = true;
    fetchStudentProfile()
      .then((savedProfile) => {
        if (active) setProfile((current) => ({ ...current, ...savedProfile }));
      })
      .catch((error: unknown) => {
        if (active) {
          setProfileError(
            error instanceof Error ? error.message : "Could not load your profile.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [demoMode]);
  const [requests, setRequests] = useState<StudentRequest[]>(() => {
    if (preset === "svcEmpty" || preset === "reqEmpty") return [];
    if (view === "requestSubmitted")
      return [buildRequest(sampleSubmitted, "SR-2067"), ...initialStudentRequests];
    return initialStudentRequests;
  });
  const [selectedId, setSelectedId] = useState(
    preset.startsWith("req:")
      ? preset.slice(4)
      : view === "requestSubmitted"
        ? "SR-2067"
        : "SR-2048",
  );
  const [submittedId, setSubmittedId] = useState("SR-2067");
  const [detailFrom, setDetailFrom] = useState<"services" | "myRequests">("services");
  const [draftCategory, setDraftCategory] = useState<CategoryId | undefined>();
  const [listInit, setListInit] = useState<ListInit>({});
  const [applications, setApplications] = useState<Application[]>(() => {
    if (preset === "appsEmpty") return [];
    if (view === "applied")
      return [
        buildApplication(
          {
            opportunityId: "northwind-data-intern",
            answers: {
              phone: "+962 79 555 0142",
              availability: "From June 2026 (after exams)",
              statement:
                "My database systems project is a REST API for course scheduling written in Node.js with PostgreSQL. I wrote the integration tests and the CI pipeline.",
            },
            documents: [{ name: `${user?.fullName.trim().replace(/\s+/g, "_") || "student"}_CV.pdf`, kind: "pdf", size: "186 KB" }],
          },
          "APP-1051",
        ),
        ...initialApplications,
      ];
    return initialApplications;
  });
  const [oppId, setOppId] = useState(
    preset.startsWith("opp:") ? preset.slice(4) : "northwind-data-intern",
  );
  const [appId, setAppId] = useState(
    preset.startsWith("app:") ? preset.slice(4) : view === "applied" ? "APP-1051" : "APP-1042",
  );
  const [oppFrom, setOppFrom] = useState<"career" | "opportunities" | "application" | "ssMatch">(
    "opportunities",
  );
  const [appFrom, setAppFrom] = useState<"career" | "applications">("applications");
  const [browseInit, setBrowseInit] = useState<BrowseInit>({});
  const [submittedAppId, setSubmittedAppId] = useState("APP-1051");
  const [sheetOpen, setSheetOpen] = useState(preset === "modules");
  const [toast, setToast] = useState<string | undefined>(
    preset === "updated" ? "Profile updated" : undefined,
  );
  const [lastTab, setLastTab] = useState<StudentView>(tabViews.includes(view) ? view : "home");

  useEffect(() => {
    if (tabViews.includes(view)) setLastTab(view);
  }, [view]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(undefined), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const unread = notifications.filter((n) => !n.read).length;
  const openRequest = (id: string, from: "services" | "myRequests") => {
    setSelectedId(id);
    setDetailFrom(from);
    onNavigate("requestDetail");
  };
  const startRequest = (category?: CategoryId) => {
    setDraftCategory(category);
    onNavigate("newRequest");
  };
  const openList = (init: ListInit = {}) => {
    setListInit(init);
    onNavigate("myRequests");
  };
  const submitRequest = (input: NewRequestInput) => {
    const id = nextRequestId(requests);
    setRequests((list) => [buildRequest(input, id), ...list]);
    setSubmittedId(id);
    onNavigate("requestSubmitted");
  };
  const openBrowse = (init: BrowseInit = {}) => {
    setBrowseInit(init);
    onNavigate("opportunities");
  };
  const openOpportunity = (
    id: string,
    from: "career" | "opportunities" | "application" | "ssMatch",
  ) => {
    setOppId(id);
    setOppFrom(from);
    onNavigate("opportunity");
  };
  const openApplication = (id: string, from: "career" | "applications") => {
    setApplications((list) => list.map((a) => (a.id === id ? { ...a, unread: false } : a)));
    setAppId(id);
    setAppFrom(from);
    onNavigate("application");
  };
  const submitApplication = (input: ApplicationInput) => {
    const id = nextApplicationId(applications);
    setApplications((list) => [buildApplication(input, id), ...list]);
    setSubmittedAppId(id);
    onNavigate("applied");
  };
  const openModules = () => setSheetOpen(true);
  const openNotifications = () => onNavigate("notifications");
  const isTab = tabViews.includes(view);
  const activeTab: TabId | undefined = mainViews.includes(view as CommandView)
    ? "assistant"
    : ["home", "services", "career", "assistant", "profile"].includes(view)
      ? (view as TabId)
      : undefined;

  let content;
  switch (view) {
    case "home":
      content = (
        <HomeScreen
          preset={preset as HomePreset}
          isLive={!demoMode}
          studentName={user?.fullName}
          dashboard={dashboard}
          dashboardLoading={dashboardLoading}
          dashboardError={dashboardError}
          onRetry={() => setDashboardAttempt((attempt) => attempt + 1)}
          unread={unread}
          onProfile={() => onNavigate("profile")}
          onModules={openModules}
          onNotifications={openNotifications}
          onOpenModule={onNavigate}
        />
      );
      break;
    case "profile":
      content = (
        <ProfileScreen
          profile={profile}
          profileError={profileError}
          unread={unread}
          toast={toast}
          onEdit={() => onNavigate("editProfile")}
          onModules={openModules}
          onNotifications={openNotifications}
          onSignOut={onSignOut}
        />
      );
      break;
    case "editProfile":
      content = (
        <EditProfileScreen
          preset={preset as EditPreset}
          profile={profile}
          onCancel={() => onNavigate("profile")}
          onSave={async (p) => {
            const savedProfile = demoMode ? p : await saveStudentProfile(p);
            setProfile(savedProfile);
            setProfileError(undefined);
            setToast("Profile updated");
            onNavigate("profile");
          }}
        />
      );
      break;
    case "notifications":
      content = (
        <NotificationsScreen
          config={studentNotificationConfig}
          preset={preset as NotificationsPreset}
          items={notifications}
          onBack={() => onNavigate(lastTab)}
          onMarkRead={(id) =>
            setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)))
          }
          onMarkAllRead={() => setNotifications((list) => list.map((n) => ({ ...n, read: true })))}
        />
      );
      break;
    case "assistant":
    case "tasks":
    case "task":
    case "taskForm":
    case "projects":
    case "project":
    case "projectForm":
    case "notes":
    case "note":
    case "noteForm":
    case "calendar":
    case "eventForm":
    case "goals":
    case "goal":
    case "goalForm":
    case "ai":
    case "insights":
      content = (
        <CommandApp
          view={view}
          preset={preset}
          unread={unread}
          onModules={openModules}
          onNotifications={openNotifications}
        />
      );
      break;
    case "nexus":
    case "nxCourses":
    case "nxCourse":
    case "nxMaterials":
    case "nxAssignments":
    case "nxAssignment":
    case "nxSubmit":
    case "nxSubmitted":
    case "nxGrades":
    case "nxAttendance":
    case "nxAttendanceCourse":
    case "nxCalendar":
      content = (
        <NexusApp
          view={view}
          preset={preset}
          unread={unread}
          onModules={openModules}
          onNotifications={openNotifications}
        />
      );
      break;
    case "ss":
    case "ssProfile":
    case "ssSkills":
    case "ssProjects":
    case "ssEntry":
    case "ssAssess":
    case "ssAssessIntro":
    case "ssAssessRun":
    case "ssAssessResult":
    case "ssMatches":
    case "ssMatch":
    case "ssReport":
      content = (
        <SSApp
          view={view}
          unread={unread}
          onModules={openModules}
          onNotifications={openNotifications}
        />
      );
      break;
    case "career":
      content = (
        <CareerHome
          preset={preset}
          unread={unread}
          applications={applications}
          recommendationsEnabled={!demoMode}
          onModules={openModules}
          onNotifications={openNotifications}
          onBrowse={openBrowse}
          onOpen={(id) => openOpportunity(id, "career")}
          onApplications={() => onNavigate("applications")}
        />
      );
      break;
    case "opportunities":
      content = (
        <BrowseScreen
          preset={preset}
          init={browseInit}
          applications={applications}
          onBack={() => onNavigate("career")}
          onOpen={(id) => openOpportunity(id, "opportunities")}
        />
      );
      break;
    case "opportunity":
      content = (
        <OpportunityDetailScreen
          preset={preset}
          opp={opportunityById[oppId]}
          application={applications.find((a) => a.opportunityId === oppId)}
          onBack={() => onNavigate(oppFrom)}
          onApply={() => onNavigate("apply")}
          onViewApplication={() => {
            const a = applications.find((x) => x.opportunityId === oppId);
            if (a) openApplication(a.id, "applications");
          }}
        />
      );
      break;
    case "apply":
      content = opportunityById[oppId] ? (
        <ApplyScreen
          preset={preset}
          opp={opportunityById[oppId]}
          profilePhone={profile.phone}
          onBack={() => onNavigate("opportunity")}
          onSubmit={submitApplication}
        />
      ) : null;
      break;
    case "applied": {
      const submittedApp = applications.find((a) => a.id === submittedAppId) ?? applications[0];
      content = submittedApp ? (
        <SubmittedScreen
          application={submittedApp}
          onView={() => openApplication(submittedApp.id, "career")}
          onBrowse={() => openBrowse()}
        />
      ) : null;
      break;
    }
    case "applications":
      content = (
        <MyApplicationsScreen
          preset={preset}
          applications={applications}
          onBack={() => onNavigate("career")}
          onOpen={(id) => openApplication(id, "applications")}
          onBrowse={() => openBrowse()}
        />
      );
      break;
    case "application": {
      const app = applications.find((a) => a.id === appId);
      content = (
        <ApplicationDetailScreen
          preset={preset}
          application={app}
          onBack={() => onNavigate(appFrom)}
          onViewOpportunity={() => app && openOpportunity(app.opportunityId, "application")}
        />
      );
      break;
    }
    case "services":
      content = (
        <ServicesHome
          preset={preset}
          unread={unread}
          requests={requests}
          onModules={openModules}
          onNotifications={openNotifications}
          onNewRequest={startRequest}
          onMyRequests={(status) => openList({ status })}
          onOpen={(id) => openRequest(id, "services")}
        />
      );
      break;
    case "myRequests":
      content = (
        <MyRequestsScreen
          preset={preset}
          init={listInit}
          requests={requests}
          onBack={() => onNavigate("services")}
          onOpen={(id) => openRequest(id, "myRequests")}
          onNewRequest={() => startRequest()}
        />
      );
      break;
    case "newRequest":
      content = (
        <SubmitScreen
          preset={preset}
          initialCategory={draftCategory}
          onBack={() => onNavigate("services")}
          onSubmit={submitRequest}
        />
      );
      break;
    case "requestDetail":
      content = (
        <RequestDetailScreen
          preset={preset}
          request={requests.find((r) => r.id === selectedId)}
          onBack={() => onNavigate(detailFrom)}
        />
      );
      break;
    case "requestSubmitted": {
      const submitted = requests.find((r) => r.id === submittedId) ?? requests[0];
      content = submitted ? (
        <ConfirmationScreen
          request={submitted}
          onTrack={() => openRequest(submitted.id, "services")}
          onHome={() => onNavigate("services")}
        />
      ) : null;
      break;
    }
    default:
      content = (
        <ModuleScreen
          id={view}
          unread={unread}
          onModules={openModules}
          onNotifications={openNotifications}
        />
      );
  }

  return (
    <View className="relative flex min-h-0 flex-1 flex-col bg-white">
      <CommandProvider view={view} preset={preset} onNavigate={onNavigate}>
        <NexusProvider view={view} preset={preset} onNavigate={onNavigate}>
          <SSProvider
            view={view}
            preset={preset}
            onNavigate={onNavigate}
            onOpenOpportunity={(id) => openOpportunity(id, "ssMatch")}
          >
            <View
              key={view}
              className={`flex min-h-0 flex-1 flex-col ${isTab ? "animate-[fade-in_0.2s_ease-out]" : "animate-screen-in"}`}
            >
              {content}
            </View>
            {isTab && (
              <BottomNav tabs={studentTabs} active={activeTab} onChange={(id) => onNavigate(id)} />
            )}
          </SSProvider>
        </NexusProvider>
      </CommandProvider>
      <ModulesSheet
        open={sheetOpen}
        current={
          commandViews.includes(view as CommandView)
            ? "assistant"
            : nexusViews.includes(view as NexusView)
              ? "nexus"
              : ssViews.includes(view as SSView)
                ? "ss"
                : view
        }
        onClose={() => setSheetOpen(false)}
        onSelect={(id) => {
          setSheetOpen(false);
          onNavigate(id);
        }}
      />
    </View>
  );
}
