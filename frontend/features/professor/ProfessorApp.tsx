import { useEffect, useState } from "react";
import { BookOpen, ClipboardCheck, ClipboardList, House, UserRound } from "@/components/icons";
import { BottomNav, type NavTab } from "@/components/BottomNav";
import { ModulesSheet } from "@/components/app";
import { ModuleScreen } from "@/components/ModuleScreen";
import { NotificationsScreen, type NotificationsPreset } from "@/components/NotificationsScreen";
import { roleModules, type ModuleId } from "@/services/mock/modules";
import {
  AssignmentDetailScreen,
  AssignmentsScreen,
  ReviewSubmissionScreen,
  type DetailTab,
} from "@/features/professor/AssignmentsScreen";
import { AttendanceScreen, type AttendancePreset } from "@/features/professor/AttendanceScreen";
import { CourseDetailScreen, CoursesScreen, type CourseTab } from "@/features/professor/CoursesScreen";
import { CreateAssignmentScreen, type CreatePreset } from "@/features/professor/CreateAssignmentScreen";
import {
  initialAssignments,
  initialProfessorNotifications,
  initialProfessorProfile,
  professorNotificationConfig,
  type Assignment,
  type ProfessorProfile,
} from "@/features/professor/data";
import { ProfessorHomeScreen, type ProfHomePreset } from "@/features/professor/HomeScreen";
import { ProfessorNexus, type NxNav } from "@/features/nexus/professor/NexusProApp";
import {
  ProfessorEditProfileScreen,
  ProfessorProfileScreen,
  type ProfEditPreset,
} from "@/features/professor/ProfileScreen";
import { View } from "@/components/native";

type TabId = "home" | "courses" | "assignments" | "attendance" | "profile";

export type ProfNav =
  | { view: TabId; courseId?: string }
  | { view: "course"; courseId: string; tab?: CourseTab }
  | { view: "assignment"; assignmentId: string; tab?: DetailTab }
  | { view: "review"; assignmentId: string; studentId: string }
  | { view: "create"; courseId?: string }
  | { view: "notifications" }
  | { view: "editProfile" }
  | { view: "nexus"; nx?: NxNav }
  | { view: ModuleId };

const tabs: NavTab<TabId>[] = [
  { id: "home", label: "Home", icon: House },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "assignments", label: "Assignments", icon: ClipboardList },
  { id: "attendance", label: "Attendance", icon: ClipboardCheck },
  { id: "profile", label: "Profile", icon: UserRound },
];
const tabIds = tabs.map((t) => t.id) as string[];
const moduleIds = ["services", "career", "assistant", "nexus", "ss"];

/**
 * Professor shell. Keeps its own navigation stack so back always returns to
 * where the professor came from; reports changes so the review panel can follow.
 */
export function ProfessorApp({
  initial,
  preset,
  onNavChange,
  onSignOut,
}: {
  initial: ProfNav;
  preset: string;
  onNavChange: (nav: ProfNav) => void;
  onSignOut: () => void;
}) {
  const [stack, setStack] = useState<ProfNav[]>(() => {
    const root: ProfNav | undefined =
      initial.view === "course"
        ? { view: "courses" }
        : initial.view === "assignment" || initial.view === "create"
          ? { view: "assignments" }
          : initial.view === "review"
            ? { view: "assignments" }
            : undefined;
    const mid: ProfNav | undefined =
      initial.view === "review"
        ? { view: "assignment", assignmentId: initial.assignmentId }
        : undefined;
    return [root, mid, initial].filter(Boolean) as ProfNav[];
  });
  const [activePreset, setActivePreset] = useState(preset);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  const [notifications, setNotifications] = useState(() =>
    preset === "empty" && initial.view === "notifications"
      ? []
      : preset === "allRead"
        ? initialProfessorNotifications.map((n) => ({ ...n, read: true }))
        : initialProfessorNotifications,
  );
  const [profile, setProfile] = useState<ProfessorProfile>(initialProfessorProfile);
  const [sheetOpen, setSheetOpen] = useState(preset === "modules");
  // Nexus keeps its own drill-down stack; it reports when it is deeper than a section root.
  const [nexusDeep, setNexusDeep] = useState(false);
  const [toast, setToast] = useState<string | undefined>(
    preset === "updated" ? "Profile updated" : preset === "gradeSaved" ? "Grade saved" : undefined,
  );

  const nav = stack[stack.length - 1];

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(undefined), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  function update(next: ProfNav[]) {
    setStack(next);
    setActivePreset("default");
    onNavChange(next[next.length - 1]);
  }
  const push = (n: ProfNav) => update([...stack, n]);
  const replace = (n: ProfNav) => update([...stack.slice(0, -1), n]);
  const back = () => update(stack.length > 1 ? stack.slice(0, -1) : [{ view: "home" }]);
  const switchTab = (n: ProfNav) => update([n]);

  const unread = notifications.filter((n) => !n.read).length;
  const openModules = () => setSheetOpen(true);
  const openNotifications = () => push({ view: "notifications" });
  const header = { unread, onModules: openModules, onNotifications: openNotifications };
  const isTab =
    (tabIds.includes(nav.view) || moduleIds.includes(nav.view)) &&
    !(nav.view === "nexus" && nexusDeep);

  function findAssignment(id: string) {
    return assignments.find((a) => a.id === id)!;
  }

  let content;
  switch (nav.view) {
    case "home":
      content = (
        <ProfessorHomeScreen
          {...header}
          preset={activePreset as ProfHomePreset}
          assignments={assignments}
          onProfile={() => switchTab({ view: "profile" })}
          onOpenAssignment={(id) => push({ view: "assignment", assignmentId: id })}
          onOpenCourse={(id) => push({ view: "course", courseId: id })}
          onAllAssignments={() => switchTab({ view: "assignments" })}
          onAllCourses={() => switchTab({ view: "courses" })}
          onTakeAttendance={(id) => switchTab({ view: "attendance", courseId: id })}
        />
      );
      break;
    case "courses":
      content = (
        <CoursesScreen
          {...header}
          preset={activePreset}
          assignments={assignments}
          onOpen={(id) => push({ view: "course", courseId: id })}
        />
      );
      break;
    case "course":
      content = (
        <CourseDetailScreen
          courseId={nav.courseId}
          initialTab={nav.tab}
          preset={activePreset}
          assignments={assignments}
          onBack={back}
          onOpenAssignment={(id) => push({ view: "assignment", assignmentId: id })}
          onCreateAssignment={(courseId) => push({ view: "create", courseId })}
        />
      );
      break;
    case "assignments":
      content = (
        <AssignmentsScreen
          {...header}
          preset={activePreset}
          assignments={assignments}
          onOpen={(id) => push({ view: "assignment", assignmentId: id })}
          onCreate={() => push({ view: "create" })}
        />
      );
      break;
    case "assignment":
      content = (
        <AssignmentDetailScreen
          assignment={findAssignment(nav.assignmentId)}
          initialTab={nav.tab}
          toast={toast}
          onBack={back}
          onReview={(studentId) =>
            push({ view: "review", assignmentId: nav.assignmentId, studentId })
          }
        />
      );
      break;
    case "review": {
      const { assignmentId, studentId } = nav;
      content = (
        <ReviewSubmissionScreen
          key={studentId}
          assignment={findAssignment(assignmentId)}
          studentId={studentId}
          preset={activePreset}
          toast={toast}
          onBack={back}
          onSave={(grade, feedback, next) => {
            setAssignments((list) =>
              list.map((a) =>
                a.id === assignmentId
                  ? {
                      ...a,
                      submissions: a.submissions.map((s) =>
                        s.studentId === studentId ? { ...s, grade, feedback } : s,
                      ),
                    }
                  : a,
              ),
            );
            setToast(next ? "Grade saved · next submission" : "Grade saved");
            if (next) replace({ view: "review", assignmentId, studentId: next });
            else back();
          }}
        />
      );
      break;
    }
    case "create":
      content = (
        <CreateAssignmentScreen
          preset={activePreset as CreatePreset}
          courseId={nav.courseId}
          onBack={back}
          onPublish={(a) => {
            const id = `new-${Date.now()}`;
            setAssignments((list) => [{ ...a, id, submissions: [] }, ...list]);
            return id;
          }}
          onView={(id) => replace({ view: "assignment", assignmentId: id })}
        />
      );
      break;
    case "attendance":
      content = (
        <AttendanceScreen
          {...header}
          key={nav.courseId ?? "attendance"}
          preset={activePreset as AttendancePreset}
          initialCourse={nav.courseId}
        />
      );
      break;
    case "notifications":
      content = (
        <NotificationsScreen
          config={professorNotificationConfig}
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
        <ProfessorProfileScreen
          {...header}
          profile={profile}
          toast={toast}
          onEdit={() => push({ view: "editProfile" })}
          onOpenCourse={(id) => push({ view: "course", courseId: id })}
          onSignOut={onSignOut}
        />
      );
      break;
    case "editProfile":
      content = (
        <ProfessorEditProfileScreen
          preset={activePreset as ProfEditPreset}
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
    case "nexus":
      content = (
        <ProfessorNexus
          initial={("nx" in nav && nav.nx) || { v: "dash" }}
          preset={activePreset}
          chrome={header}
          onNav={(nx) => onNavChange({ view: "nexus", nx })}
          onDepth={setNexusDeep}
        />
      );
      break;
    default:
      content = <ModuleScreen id={nav.view} {...header} />;
  }

  const navKey = JSON.stringify(nav);
  const activeTab = tabIds.includes(nav.view) ? (nav.view as TabId) : undefined;

  return (
    <View className="relative flex h-full flex-col bg-white">
      <View
        key={navKey}
        className={`flex min-h-0 flex-1 flex-col ${isTab ? "animate-[fade-in_0.2s_ease-out]" : "animate-screen-in"}`}
      >
        {content}
      </View>
      {isTab && (
        <BottomNav tabs={tabs} active={activeTab} onChange={(id) => switchTab({ view: id })} />
      )}
      <ModulesSheet
        open={sheetOpen}
        current={nav.view === "nexus" ? "nexus" : undefined}
        available={roleModules.professor}
        onClose={() => setSheetOpen(false)}
        onSelect={(id) => {
          setSheetOpen(false);
          switchTab({ view: id });
        }}
      />
    </View>
  );
}
