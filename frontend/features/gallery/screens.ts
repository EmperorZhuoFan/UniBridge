/**
 * Design-review index: every screen state of the prototype, grouped by module.
 * Each entry maps to a real Expo Router route plus the `preset` that seeds that state.
 */
import type { Href } from "expo-router";
import type { LoginPreset } from "@/features/auth/LoginScreen";
import type { SetupPreset } from "@/features/auth/StudentSetupScreen";
import type { ForgotPreset } from "@/features/auth/ForgotPasswordScreen";
import type { ResetPreset } from "@/features/auth/ResetPasswordScreen";
import type { StudentPreset, StudentView } from "@/features/student/StudentApp";
import type { ProfNav } from "@/features/professor/ProfessorApp";
import type { NxNav } from "@/features/nexus/professor/NexusProApp";
import type { SxNav } from "@/features/intelligence/admin/AdminSS";
import { initialAssignments } from "@/features/professor/data";
import type { EmpNav } from "@/features/employee/EmployeeApp";
import type { AdminNav } from "@/features/admin/AdminApp";
import type { SuperNav } from "@/features/superadmin/SuperAdminApp";

export type Route =
  | { screen: "welcome"; preset: "default" }
  | { screen: "login"; preset: LoginPreset }
  | { screen: "setup"; preset: SetupPreset }
  | { screen: "forgot"; preset: ForgotPreset }
  | { screen: "reset"; preset: ResetPreset }
  | { screen: "student"; view: StudentView; preset: StudentPreset }
  | { screen: "professor"; nav: ProfNav; preset: string }
  | { screen: "employee"; nav: EmpNav; preset: string }
  | { screen: "admin"; nav: AdminNav; preset: string }
  | { screen: "super"; nav: SuperNav; preset: string };

export type FlowGroup = { title: string; number: string; items: { label: string; route: Route }[] };
export type TaskId =
  | "auth"
  | "student"
  | "professor"
  | "employee"
  | "admin"
  | "super"
  | "services"
  | "empServices"
  | "career"
  | "adminCareer"
  | "command"
  | "nexus"
  | "nexusPro"
  | "ss"
  | "ssAdmin";

export const student = (view: StudentView, preset: StudentPreset = "default"): Route => ({
  screen: "student",
  view,
  preset,
});

const prof = (nav: ProfNav, preset = "default"): Route => ({ screen: "professor", nav, preset });
const firstUngraded = initialAssignments[0].submissions.find(
  (s) => s.grade === undefined,
)!.studentId;

const sxa = (sx: SxNav, preset = "default"): Route => adm({ view: "ss", sx }, preset);
const nxp = (nx: NxNav, preset = "default"): Route => prof({ view: "nexus", nx }, preset);

const emp = (nav: EmpNav, preset = "default"): Route => ({ screen: "employee", nav, preset });

const adm = (nav: AdminNav, preset = "default"): Route => ({ screen: "admin", nav, preset });
const sup = (nav: SuperNav, preset = "default"): Route => ({ screen: "super", nav, preset });

export const tasks: Record<
  TaskId,
  { label: string; short: string; title: string; groups: FlowGroup[]; note: TaskId }
> = {
  auth: {
    label: "Task 01",
    short: "Auth",
    title: "Authentication",
    note: "auth",
    groups: [
      {
        number: "01",
        title: "Welcome",
        items: [{ label: "Default", route: { screen: "welcome", preset: "default" } }],
      },
      {
        number: "02",
        title: "Login",
        items: [
          { label: "Default", route: { screen: "login", preset: "default" } },
          { label: "First time (Get Started)", route: { screen: "login", preset: "firstTime" } },
          { label: "Missing information", route: { screen: "login", preset: "missing" } },
          { label: "Details don’t match a record", route: { screen: "login", preset: "invalid" } },
          { label: "Sign-in locked", route: { screen: "login", preset: "locked" } },
          { label: "Signing in", route: { screen: "login", preset: "loading" } },
        ],
      },
      {
        number: "02b",
        title: "Student Account Setup (Get Started)",
        items: [
          { label: "Identify yourself", route: { screen: "setup", preset: "default" } },
          { label: "Record not found", route: { screen: "setup", preset: "notFound" } },
          { label: "Already set up", route: { screen: "setup", preset: "alreadySetup" } },
          { label: "Not a student account", route: { screen: "setup", preset: "notStudent" } },
          { label: "Review imported record", route: { screen: "setup", preset: "review" } },
          { label: "Saving profile", route: { screen: "setup", preset: "saving" } },
        ],
      },
      {
        number: "03",
        title: "Forgot Password",
        items: [
          { label: "Default", route: { screen: "forgot", preset: "default" } },
          { label: "Missing information", route: { screen: "forgot", preset: "missing" } },
          { label: "Account not found", route: { screen: "forgot", preset: "notFound" } },
          { label: "Sending link", route: { screen: "forgot", preset: "loading" } },
          { label: "Link sent", route: { screen: "forgot", preset: "sent" } },
        ],
      },
      {
        number: "04",
        title: "Password Reset",
        items: [
          { label: "Default", route: { screen: "reset", preset: "default" } },
          { label: "Weak password", route: { screen: "reset", preset: "weak" } },
          { label: "Passwords don’t match", route: { screen: "reset", preset: "mismatch" } },
          { label: "Link expired", route: { screen: "reset", preset: "expired" } },
          { label: "Updating password", route: { screen: "reset", preset: "loading" } },
          { label: "Reset successful", route: { screen: "reset", preset: "success" } },
        ],
      },
    ],
  },
  student: {
    label: "Task 02",
    short: "Student",
    title: "Student Dashboard",
    note: "student",
    groups: [
      {
        number: "01",
        title: "Home Dashboard",
        items: [
          { label: "Default", route: student("home") },
          { label: "Loading", route: student("home", "loading") },
          { label: "Offline (error)", route: student("home", "offline") },
          { label: "No upcoming deadlines", route: student("home", "emptyDeadlines") },
        ],
      },
      {
        number: "02",
        title: "Navigation",
        items: [
          { label: "All modules sheet", route: student("home", "modules") },
          { label: "Bottom tab · Services", route: student("services") },
          { label: "Bottom tab · Career", route: student("career") },
          { label: "Bottom tab · Assistant", route: student("assistant") },
          { label: "Sheet · Academic System", route: student("nexus") },
          { label: "Sheet · Performance Score", route: student("ss") },
        ],
      },
      {
        number: "03",
        title: "Student Profile",
        items: [
          { label: "Default", route: student("profile") },
          { label: "No skills yet (empty)", route: student("profile", "emptySkills") },
          { label: "Profile updated (success)", route: student("profile", "updated") },
          { label: "Edit profile", route: student("editProfile") },
          { label: "Edit · Validation errors", route: student("editProfile", "errors") },
          { label: "Edit · Saving", route: student("editProfile", "saving") },
        ],
      },
      {
        number: "04",
        title: "Notifications",
        items: [
          { label: "Read & unread", route: student("notifications") },
          { label: "Filtered · Opportunities", route: student("notifications", "filtered") },
          { label: "All caught up", route: student("notifications", "allRead") },
          { label: "No notifications (empty)", route: student("notifications", "empty") },
        ],
      },
    ],
  },
  professor: {
    label: "Task 03",
    short: "Professor",
    title: "Professor Dashboard",
    note: "professor",
    groups: [
      {
        number: "01",
        title: "Home Dashboard",
        items: [
          { label: "Default", route: prof({ view: "home" }) },
          { label: "Loading", route: prof({ view: "home" }, "loading") },
          { label: "Couldn’t load (error)", route: prof({ view: "home" }, "error") },
          { label: "Nothing to review (empty)", route: prof({ view: "home" }, "emptyReview") },
          { label: "All modules sheet", route: prof({ view: "home" }, "modules") },
        ],
      },
      {
        number: "02",
        title: "Course Management",
        items: [
          { label: "My courses", route: prof({ view: "courses" }) },
          { label: "Courses · Loading", route: prof({ view: "courses" }, "loading") },
          {
            label: "Course · Registered students",
            route: prof({ view: "course", courseId: "cs341", tab: "students" }),
          },
          {
            label: "Student search · No results",
            route: prof({ view: "course", courseId: "cs341", tab: "students" }, "noResults"),
          },
          {
            label: "Course · Materials",
            route: prof({ view: "course", courseId: "cs341", tab: "materials" }),
          },
          {
            label: "Course · No materials (empty)",
            route: prof({ view: "course", courseId: "cs499", tab: "materials" }),
          },
          {
            label: "Course · Assignments",
            route: prof({ view: "course", courseId: "cs341", tab: "assignments" }),
          },
        ],
      },
      {
        number: "03",
        title: "Assignment Management",
        items: [
          { label: "Assignments · To review", route: prof({ view: "assignments" }) },
          { label: "Assignments · Closed", route: prof({ view: "assignments" }, "closed") },
          {
            label: "Assignment · Submitted",
            route: prof({ view: "assignment", assignmentId: "a1", tab: "submitted" }),
          },
          {
            label: "Assignment · Not submitted",
            route: prof({ view: "assignment", assignmentId: "a1", tab: "missing" }),
          },
          {
            label: "Review & grade",
            route: prof({ view: "review", assignmentId: "a1", studentId: firstUngraded }),
          },
          {
            label: "Review · Invalid grade",
            route: prof(
              { view: "review", assignmentId: "a1", studentId: firstUngraded },
              "gradeError",
            ),
          },
          {
            label: "Grade saved (success)",
            route: prof({ view: "assignment", assignmentId: "a1", tab: "submitted" }, "gradeSaved"),
          },
          { label: "New assignment", route: prof({ view: "create" }) },
          { label: "New · Validation errors", route: prof({ view: "create" }, "errors") },
          { label: "New · Publishing", route: prof({ view: "create" }, "publishing") },
          { label: "New · Published (success)", route: prof({ view: "create" }, "published") },
        ],
      },
      {
        number: "04",
        title: "Attendance",
        items: [
          { label: "Record attendance", route: prof({ view: "attendance" }) },
          { label: "Unmarked students (error)", route: prof({ view: "attendance" }, "unmarked") },
          { label: "Attendance saved", route: prof({ view: "attendance" }, "saved") },
          { label: "Save failed", route: prof({ view: "attendance" }, "saveError") },
          { label: "No class today (empty)", route: prof({ view: "attendance" }, "noSession") },
          { label: "Loading roster", route: prof({ view: "attendance" }, "loading") },
          { label: "Attendance history", route: prof({ view: "attendance" }, "history") },
        ],
      },
      {
        number: "05",
        title: "Notifications",
        items: [
          { label: "Read & unread", route: prof({ view: "notifications" }) },
          { label: "Filtered · Submissions", route: prof({ view: "notifications" }, "filtered") },
          { label: "No notifications (empty)", route: prof({ view: "notifications" }, "empty") },
        ],
      },
      {
        number: "06",
        title: "Professor Profile",
        items: [
          { label: "Default", route: prof({ view: "profile" }) },
          { label: "Profile updated (success)", route: prof({ view: "profile" }, "updated") },
          { label: "Edit profile", route: prof({ view: "editProfile" }) },
          { label: "Edit · Validation errors", route: prof({ view: "editProfile" }, "errors") },
          { label: "Edit · Saving", route: prof({ view: "editProfile" }, "saving") },
        ],
      },
    ],
  },
  employee: {
    label: "Task 04",
    short: "Employee",
    title: "Employee Dashboard",
    note: "employee",
    groups: [
      {
        number: "01",
        title: "Home Dashboard",
        items: [
          { label: "Default", route: emp({ view: "home" }) },
          { label: "Loading", route: emp({ view: "home" }, "loading") },
          { label: "Couldn’t load (error)", route: emp({ view: "home" }, "error") },
          { label: "Nothing urgent", route: emp({ view: "home" }, "calm") },
          { label: "No requests assigned (empty)", route: emp({ view: "home" }, "empty") },
          { label: "All modules sheet", route: emp({ view: "home" }, "modules") },
        ],
      },
      {
        number: "02",
        title: "Assigned Requests",
        items: [
          { label: "All requests", route: emp({ view: "requests" }) },
          { label: "Pending", route: emp({ view: "requests", filter: "pending" }) },
          { label: "In progress", route: emp({ view: "requests", filter: "in_progress" }) },
          { label: "Resolved (moved to History)", route: emp({ view: "history" }) },
          { label: "Search · No results", route: emp({ view: "requests" }, "noResults") },
          { label: "Loading", route: emp({ view: "requests" }, "loading") },
          { label: "Couldn’t load (error)", route: emp({ view: "requests" }, "error") },
        ],
      },
      {
        number: "03",
        title: "Request Details & Management",
        items: [
          {
            label: "Pending · urgent with photos",
            route: emp({ view: "request", requestId: "SR-2061" }),
          },
          { label: "Complaint · overdue", route: emp({ view: "request", requestId: "CMP-0327" }) },
          { label: "In progress", route: emp({ view: "request", requestId: "SR-2048" }) },
          { label: "Resolved", route: emp({ view: "request", requestId: "SR-2043" }) },
          {
            label: "Update · Validation error",
            route: emp({ view: "process", requestId: "SR-2048" }, "invalid"),
          },
          {
            label: "Update · Confirm sheet",
            route: emp({ view: "process", requestId: "SR-2061" }, "review"),
          },
          {
            label: "Update · Submitting",
            route: emp({ view: "process", requestId: "SR-2061" }, "submitting"),
          },
          {
            label: "Update · Sent (success)",
            route: emp({
              view: "processed",
              requestId: "SR-2061",
              from: "pending",
              to: "in_progress",
            }),
          },
          {
            label: "Update · Failed (error)",
            route: emp({ view: "process", requestId: "SR-2061" }, "failed"),
          },
          { label: "Reassigned · No access", route: emp({ view: "noAccess" }) },
        ],
      },
      {
        number: "04",
        title: "Notifications",
        items: [
          { label: "Read & unread", route: emp({ view: "notifications" }) },
          { label: "Filtered · Attention", route: emp({ view: "notifications" }, "filtered") },
          { label: "No notifications (empty)", route: emp({ view: "notifications" }, "empty") },
        ],
      },
      {
        number: "05",
        title: "Employee Profile",
        items: [
          { label: "Default", route: emp({ view: "profile" }) },
          { label: "Profile updated (success)", route: emp({ view: "profile" }, "updated") },
          { label: "Edit profile", route: emp({ view: "editProfile" }) },
          { label: "Edit · Validation errors", route: emp({ view: "editProfile" }, "errors") },
          { label: "Edit · Saving", route: emp({ view: "editProfile" }, "saving") },
        ],
      },
    ],
  },
  admin: {
    label: "Task 05",
    short: "Admin",
    title: "Admin Dashboard",
    note: "admin",
    groups: [
      {
        number: "01",
        title: "Home Dashboard",
        items: [
          { label: "Default", route: adm({ view: "home" }) },
          { label: "Loading", route: adm({ view: "home" }, "loading") },
          { label: "Couldn’t load (error)", route: adm({ view: "home" }, "error") },
          { label: "Nothing needs attention", route: adm({ view: "home" }, "calm") },
          { label: "All modules sheet", route: adm({ view: "home" }, "modules") },
        ],
      },
      {
        number: "02",
        title: "Complaint & Request Management",
        items: [
          { label: "All requests", route: adm({ view: "requests" }) },
          { label: "Unassigned", route: adm({ view: "requests", status: "unassigned" }) },
          { label: "Filter sheet", route: adm({ view: "requests" }, "filterSheet") },
          {
            label: "Filtered · Facilities, urgent & high",
            route: adm({ view: "requests" }, "filtered"),
          },
          { label: "Search · No results", route: adm({ view: "requests" }, "noResults") },
          { label: "Loading", route: adm({ view: "requests" }, "loading") },
          { label: "Request · Unassigned", route: adm({ view: "request", requestId: "SR-2064" }) },
          { label: "Request · With photo", route: adm({ view: "request", requestId: "SR-2061" }) },
          {
            label: "Request · In progress",
            route: adm({ view: "request", requestId: "CMP-0325" }),
          },
          { label: "Request · Resolved", route: adm({ view: "request", requestId: "CMP-0312" }) },
        ],
      },
      {
        number: "03",
        title: "Request Assignment",
        items: [
          { label: "Assign request", route: adm({ view: "assign", requestId: "SR-2064" }) },
          {
            label: "Assign · Nothing selected",
            route: adm({ view: "assign", requestId: "SR-2063" }, "noSelection"),
          },
          { label: "Change assignment", route: adm({ view: "assign", requestId: "SR-2061" }) },
          {
            label: "Change · Reason missing",
            route: adm({ view: "assign", requestId: "SR-2061" }, "reasonMissing"),
          },
          { label: "Assigning", route: adm({ view: "assign", requestId: "SR-2064" }, "assigning") },
          {
            label: "Assigned (confirmation)",
            route: adm({ view: "assign", requestId: "SR-2064" }, "assigned"),
          },
          {
            label: "Assignment failed",
            route: adm({ view: "assign", requestId: "SR-2064" }, "failed"),
          },
        ],
      },
      {
        number: "04",
        title: "Employee Management",
        items: [
          { label: "All employees", route: adm({ view: "employees" }) },
          { label: "IT Services only", route: adm({ view: "employees", dept: "it" }) },
          {
            label: "Employee · Near capacity",
            route: adm({ view: "employee", employeeId: "yazan" }),
          },
          { label: "Employee · On leave", route: adm({ view: "employee", employeeId: "fadi" }) },
          {
            label: "Employee · No open requests",
            route: adm({ view: "employee", employeeId: "lina" }),
          },
          { label: "Loading", route: adm({ view: "employees" }, "loading") },
        ],
      },
      {
        number: "05",
        title: "Reports & Overview",
        items: [
          { label: "This week", route: adm({ view: "reports" }) },
          { label: "This month", route: adm({ view: "reports" }, "month") },
          { label: "Loading", route: adm({ view: "reports" }, "loading") },
          { label: "Unavailable (error)", route: adm({ view: "reports" }, "error") },
        ],
      },
      {
        number: "06",
        title: "Notifications",
        items: [
          { label: "Read & unread", route: adm({ view: "notifications" }) },
          { label: "Filtered · Unassigned", route: adm({ view: "notifications" }, "filtered") },
          { label: "No notifications (empty)", route: adm({ view: "notifications" }, "empty") },
        ],
      },
      {
        number: "07",
        title: "Admin Profile",
        items: [
          { label: "Default", route: adm({ view: "profile" }) },
          { label: "Profile updated (success)", route: adm({ view: "profile" }, "updated") },
          { label: "Edit profile", route: adm({ view: "editProfile" }) },
          { label: "Edit · Validation errors", route: adm({ view: "editProfile" }, "errors") },
          { label: "Edit · Saving", route: adm({ view: "editProfile" }, "saving") },
        ],
      },
    ],
  },
  services: {
    label: "Task 07",
    short: "Services",
    title: "University Services · Student",
    note: "services",
    groups: [
      {
        number: "01",
        title: "University Services Home",
        items: [
          { label: "Default", route: student("services") },
          { label: "Loading", route: student("services", "svcLoading") },
          { label: "Couldn’t load (error)", route: student("services", "svcError") },
          { label: "No requests yet (empty)", route: student("services", "svcEmpty") },
        ],
      },
      {
        number: "02",
        title: "Submit a Request",
        items: [
          { label: "New request", route: student("newRequest") },
          { label: "Validation errors", route: student("newRequest", "formErrors") },
          { label: "Attachment errors", route: student("newRequest", "formUploadError") },
          { label: "Completed with attachments", route: student("newRequest", "formAttached") },
          { label: "Submitting", route: student("newRequest", "formSubmitting") },
          { label: "Submission failed (error)", route: student("newRequest", "formFailed") },
          { label: "Submitted (confirmation)", route: student("requestSubmitted") },
        ],
      },
      {
        number: "03",
        title: "Request Details & Tracking",
        items: [
          { label: "Pending · no department yet", route: student("requestDetail", "req:SR-2066") },
          {
            label: "Pending · department assigned",
            route: student("requestDetail", "req:SR-2062"),
          },
          { label: "In progress · with response", route: student("requestDetail", "req:SR-2048") },
          {
            label: "Resolved · with resolution note",
            route: student("requestDetail", "req:CMP-0312"),
          },
          { label: "Loading", route: student("requestDetail", "detailLoading") },
          { label: "Couldn’t load (error)", route: student("requestDetail", "detailError") },
        ],
      },
      {
        number: "04",
        title: "My Requests",
        items: [
          { label: "Active & resolved", route: student("myRequests") },
          { label: "Filter sheet", route: student("myRequests", "reqFilterSheet") },
          {
            label: "Filtered · Facilities, in progress",
            route: student("myRequests", "reqFiltered"),
          },
          { label: "Search · No results", route: student("myRequests", "reqNoResults") },
          { label: "Loading", route: student("myRequests", "reqLoading") },
          { label: "Couldn’t load (error)", route: student("myRequests", "reqError") },
          { label: "No requests (empty)", route: student("myRequests", "reqEmpty") },
        ],
      },
    ],
  },
  empServices: {
    label: "Task 08",
    short: "Emp Svc",
    title: "Employee · Issue Handling",
    note: "empServices",
    groups: [
      {
        number: "01",
        title: "Requests Overview",
        items: [
          { label: "Overview (Home)", route: emp({ view: "home" }) },
          { label: "Loading", route: emp({ view: "home" }, "loading") },
          { label: "Couldn’t load (error)", route: emp({ view: "home" }, "error") },
          { label: "Nothing urgent", route: emp({ view: "home" }, "calm") },
          { label: "No requests assigned (empty)", route: emp({ view: "home" }, "empty") },
        ],
      },
      {
        number: "02",
        title: "Assigned Requests",
        items: [
          { label: "All open requests", route: emp({ view: "requests" }) },
          { label: "Pending", route: emp({ view: "requests", filter: "pending" }) },
          { label: "In progress", route: emp({ view: "requests", filter: "in_progress" }) },
          { label: "Filter sheet", route: emp({ view: "requests" }, "filterSheet") },
          { label: "Filtered · Urgent & high", route: emp({ view: "requests" }, "filtered") },
          { label: "Search · No results", route: emp({ view: "requests" }, "noResults") },
          { label: "All caught up (empty)", route: emp({ view: "requests" }, "empty") },
          { label: "Loading", route: emp({ view: "requests" }, "loading") },
          { label: "Couldn’t load (error)", route: emp({ view: "requests" }, "error") },
        ],
      },
      {
        number: "03",
        title: "Request Details",
        items: [
          {
            label: "Pending · urgent with photos",
            route: emp({ view: "request", requestId: "SR-2061" }),
          },
          { label: "Complaint · overdue", route: emp({ view: "request", requestId: "CMP-0327" }) },
          {
            label: "In progress · notes & responses",
            route: emp({ view: "request", requestId: "SR-2048" }),
          },
          { label: "Resolved · read only", route: emp({ view: "request", requestId: "SR-2043" }) },
          { label: "Loading", route: emp({ view: "request", requestId: "SR-2061" }, "loading") },
          {
            label: "Couldn’t load (error)",
            route: emp({ view: "request", requestId: "SR-2061" }, "error"),
          },
          { label: "Reassigned · No access", route: emp({ view: "noAccess" }) },
        ],
      },
      {
        number: "04",
        title: "Process a Request",
        items: [
          { label: "Update form", route: emp({ view: "process", requestId: "SR-2061" }) },
          {
            label: "Resolve · Validation error",
            route: emp({ view: "process", requestId: "SR-2048" }, "invalid"),
          },
          {
            label: "Confirmation sheet",
            route: emp({ view: "process", requestId: "SR-2061" }, "review"),
          },
          {
            label: "Sending update",
            route: emp({ view: "process", requestId: "SR-2061" }, "submitting"),
          },
          {
            label: "Update failed (error)",
            route: emp({ view: "process", requestId: "SR-2061" }, "failed"),
          },
          {
            label: "Status updated (success)",
            route: emp({
              view: "processed",
              requestId: "SR-2061",
              from: "pending",
              to: "in_progress",
            }),
          },
          {
            label: "Request resolved (success)",
            route: emp({
              view: "processed",
              requestId: "SR-2048",
              from: "in_progress",
              to: "resolved",
            }),
          },
        ],
      },
      {
        number: "05",
        title: "Request History",
        items: [
          { label: "Resolved requests", route: emp({ view: "history" }) },
          { label: "Last 7 days", route: emp({ view: "history" }, "week") },
          { label: "Search · No results", route: emp({ view: "history" }, "noResults") },
          { label: "Loading", route: emp({ view: "history" }, "loading") },
          { label: "Couldn’t load (error)", route: emp({ view: "history" }, "error") },
          { label: "No processed requests (empty)", route: emp({ view: "history" }, "empty") },
          {
            label: "Revisit · Resolved request",
            route: emp({ view: "request", requestId: "CMP-0301" }),
          },
        ],
      },
    ],
  },
  career: {
    label: "Task 09",
    short: "Career",
    title: "Career & Development · Student",
    note: "career",
    groups: [
      {
        number: "01",
        title: "Opportunities Home",
        items: [
          { label: "Default", route: student("career") },
          { label: "Loading", route: student("career", "careerLoading") },
          { label: "Couldn’t load (error)", route: student("career", "careerError") },
          { label: "No opportunities (empty)", route: student("career", "careerEmpty") },
        ],
      },
      {
        number: "02",
        title: "Browse Opportunities",
        items: [
          { label: "All opportunities", route: student("opportunities") },
          { label: "Category · Internships", route: student("opportunities", "browseCategory") },
          { label: "Filter sheet", route: student("opportunities", "browseFilterSheet") },
          { label: "Filtered · Online & open", route: student("opportunities", "browseFiltered") },
          { label: "Search · No results", route: student("opportunities", "browseNoResults") },
          { label: "Loading", route: student("opportunities", "browseLoading") },
          { label: "Couldn’t load (error)", route: student("opportunities", "browseError") },
        ],
      },
      {
        number: "03",
        title: "Opportunity Details",
        items: [
          {
            label: "Open · closing soon",
            route: student("opportunity", "opp:ai-lab-research-assistant"),
          },
          {
            label: "Open · featured internship",
            route: student("opportunity", "opp:northwind-data-intern"),
          },
          {
            label: "Not eligible",
            route: student("opportunity", "opp:levant-junior-data-engineer"),
          },
          { label: "Already applied", route: student("opportunity", "opp:orbit-backend-intern") },
          { label: "Closed", route: student("opportunity", "opp:fintech-jordan-hackathon") },
          { label: "Loading", route: student("opportunity", "oppLoading") },
          { label: "Couldn’t load (error)", route: student("opportunity", "oppError") },
        ],
      },
      {
        number: "04",
        title: "Apply",
        items: [
          { label: "Application form", route: student("apply") },
          { label: "Validation errors", route: student("apply", "applyErrors") },
          { label: "Upload errors", route: student("apply", "applyUploadError") },
          { label: "Completed form", route: student("apply", "applyFilled") },
          { label: "Final review", route: student("apply", "applyReview") },
          { label: "Submitting", route: student("apply", "applySubmitting") },
          { label: "Submission failed (error)", route: student("apply", "applyFailed") },
          { label: "Submitted (success)", route: student("applied") },
        ],
      },
      {
        number: "05",
        title: "My Applications",
        items: [
          { label: "All applications", route: student("applications") },
          { label: "Filtered · Shortlisted", route: student("applications", "appsFiltered") },
          { label: "Search · No results", route: student("applications", "appsNoResults") },
          { label: "Loading", route: student("applications", "appsLoading") },
          { label: "Couldn’t load (error)", route: student("applications", "appsError") },
          { label: "No applications (empty)", route: student("applications", "appsEmpty") },
        ],
      },
      {
        number: "06",
        title: "Application Details",
        items: [
          { label: "Submitted", route: student("application", "app:APP-1050") },
          { label: "Under review · new update", route: student("application", "app:APP-1042") },
          { label: "Shortlisted · interview note", route: student("application", "app:APP-1031") },
          { label: "Accepted", route: student("application", "app:APP-1038") },
          { label: "Not selected", route: student("application", "app:APP-1019") },
          { label: "Loading", route: student("application", "appDetailLoading") },
          { label: "Couldn’t load (error)", route: student("application", "appDetailError") },
        ],
      },
    ],
  },
  adminCareer: {
    label: "Task 10",
    short: "Career Admin",
    title: "Career & Development · Admin",
    note: "adminCareer",
    groups: [
      {
        number: "01",
        title: "Opportunities Management",
        items: [
          { label: "All opportunities", route: adm({ view: "opps" }) },
          { label: "Published", route: adm({ view: "opps", status: "published" }) },
          { label: "Drafts", route: adm({ view: "opps", status: "draft" }) },
          { label: "Closed", route: adm({ view: "opps", status: "closed" }) },
          { label: "Archived", route: adm({ view: "opps", status: "archived" }) },
          { label: "Filter sheet", route: adm({ view: "opps" }, "filterSheet") },
          {
            label: "Filtered · Published internships & jobs",
            route: adm({ view: "opps" }, "filtered"),
          },
          { label: "Search · No results", route: adm({ view: "opps" }, "noResults") },
          { label: "Loading", route: adm({ view: "opps" }, "loading") },
          { label: "Couldn’t load (error)", route: adm({ view: "opps" }, "error") },
          { label: "No opportunities (empty)", route: adm({ view: "opps" }, "empty") },
          { label: "Other unit’s opportunity · No access", route: adm({ view: "oppNoAccess" }) },
        ],
      },
      {
        number: "02",
        title: "Create an Opportunity",
        items: [
          { label: "New opportunity", route: adm({ view: "oppForm" }) },
          { label: "Validation errors", route: adm({ view: "oppForm" }, "formErrors") },
          { label: "Upload errors", route: adm({ view: "oppForm" }, "formUploadError") },
          { label: "Completed form", route: adm({ view: "oppForm" }, "formFilled") },
          { label: "Publish confirmation", route: adm({ view: "oppForm" }, "formConfirm") },
          { label: "Publishing", route: adm({ view: "oppForm" }, "formPublishing") },
          { label: "Publish failed (error)", route: adm({ view: "oppForm" }, "formFailed") },
        ],
      },
      {
        number: "03",
        title: "Edit & Manage",
        items: [
          { label: "Published · with applications", route: adm({ view: "opp", oppId: "CD-1001" }) },
          { label: "Published · closing in 3 days", route: adm({ view: "opp", oppId: "CD-1005" }) },
          { label: "Draft · incomplete", route: adm({ view: "opp", oppId: "CD-1013" }) },
          { label: "Draft · ready to publish", route: adm({ view: "opp", oppId: "CD-1012" }) },
          { label: "Closed", route: adm({ view: "opp", oppId: "CD-1009" }) },
          { label: "Archived · read-only", route: adm({ view: "opp", oppId: "CD-1011" }) },
          { label: "Edit published", route: adm({ view: "oppForm", oppId: "CD-1001" }) },
          { label: "Edit incomplete draft", route: adm({ view: "oppForm", oppId: "CD-1013" }) },
          {
            label: "Confirm · Publish",
            route: adm({ view: "opp", oppId: "CD-1012" }, "confirmPublish"),
          },
          {
            label: "Confirm · Close applications",
            route: adm({ view: "opp", oppId: "CD-1001" }, "confirmClose"),
          },
          {
            label: "Confirm · Archive",
            route: adm({ view: "opp", oppId: "CD-1009" }, "confirmArchive"),
          },
          {
            label: "Action failed (error)",
            route: adm({ view: "opp", oppId: "CD-1001" }, "actionFailed"),
          },
          { label: "Loading", route: adm({ view: "opp", oppId: "CD-1001" }, "detailLoading") },
          {
            label: "Couldn’t load (error)",
            route: adm({ view: "opp", oppId: "CD-1001" }, "detailError"),
          },
        ],
      },
      {
        number: "04",
        title: "Applications Management",
        items: [
          { label: "All applications", route: adm({ view: "apps" }) },
          { label: "Not yet reviewed", route: adm({ view: "apps", status: "submitted" }) },
          {
            label: "One opportunity · Orbit Payments",
            route: adm({ view: "apps", oppId: "CD-1002" }),
          },
          { label: "Filter sheet", route: adm({ view: "apps" }, "filterSheet") },
          { label: "Search · No results", route: adm({ view: "apps" }, "noResults") },
          { label: "Loading", route: adm({ view: "apps" }, "loading") },
          { label: "Couldn’t load (error)", route: adm({ view: "apps" }, "error") },
          { label: "No applications (empty)", route: adm({ view: "apps" }, "empty") },
        ],
      },
      {
        number: "05",
        title: "Application Review",
        items: [
          { label: "Not reviewed · internship", route: adm({ view: "app", appId: "APP-1049" }) },
          { label: "Shortlisted · with note", route: adm({ view: "app", appId: "APP-1044" }) },
          { label: "Team entry · hackathon", route: adm({ view: "app", appId: "APP-1031" }) },
          { label: "Workshop · no shortlisting", route: adm({ view: "app", appId: "APP-1051" }) },
          { label: "Not selected", route: adm({ view: "app", appId: "APP-1036" }) },
          {
            label: "Review · Validation error",
            route: adm({ view: "app", appId: "APP-1049" }, "reviewInvalid"),
          },
          {
            label: "Confirm decision",
            route: adm({ view: "app", appId: "APP-1049" }, "reviewConfirm"),
          },
          {
            label: "Saving review",
            route: adm({ view: "app", appId: "APP-1049" }, "reviewSaving"),
          },
          {
            label: "Save failed (error)",
            route: adm({ view: "app", appId: "APP-1049" }, "reviewFailed"),
          },
          {
            label: "Review saved (success)",
            route: adm({ view: "app", appId: "APP-1049" }, "reviewSaved"),
          },
          {
            label: "Archived opportunity · read-only",
            route: adm({ view: "app", appId: "APP-1027" }),
          },
          { label: "Loading", route: adm({ view: "app", appId: "APP-1049" }, "detailLoading") },
          {
            label: "Couldn’t load (error)",
            route: adm({ view: "app", appId: "APP-1049" }, "detailError"),
          },
        ],
      },
      {
        number: "06",
        title: "Overview & Reports",
        items: [
          { label: "Overview", route: adm({ view: "insights" }) },
          { label: "Loading", route: adm({ view: "insights" }, "loading") },
          { label: "Unavailable (error)", route: adm({ view: "insights" }, "error") },
        ],
      },
    ],
  },
  command: {
    label: "Task 11",
    short: "Command",
    title: "Personal Command Center · Student",
    note: "command",
    groups: [
      {
        number: "01",
        title: "Command Center Home",
        items: [
          { label: "Default", route: student("assistant") },
          { label: "Loading", route: student("assistant", "cmdLoading") },
          { label: "Couldn’t load (error)", route: student("assistant", "cmdError") },
          { label: "New workspace (empty)", route: student("assistant", "cmdEmpty") },
        ],
      },
      {
        number: "02",
        title: "Task Management",
        items: [
          { label: "All tasks", route: student("tasks") },
          { label: "Filter sheet", route: student("tasks", "tasksFilterSheet") },
          {
            label: "Filtered · High priority, one project",
            route: student("tasks", "tasksFiltered"),
          },
          { label: "Search · No results", route: student("tasks", "tasksNoResults") },
          { label: "Loading", route: student("tasks", "tasksLoading") },
          { label: "Couldn’t load (error)", route: student("tasks", "tasksError") },
          { label: "Task details · in progress", route: student("task", "id:t1") },
          { label: "Task details · overdue", route: student("task", "id:t7") },
          { label: "Task details · completed", route: student("task", "id:d1") },
          { label: "Delete confirmation", route: student("task", "taskDelete") },
          { label: "Delete failed (error)", route: student("task", "taskDeleteFailed") },
          { label: "New task", route: student("taskForm") },
          { label: "New task · Validation errors", route: student("taskForm", "taskFormErrors") },
          { label: "New task · Completed form", route: student("taskForm", "taskFormFilled") },
          { label: "Edit task", route: student("taskForm", "id:t3") },
        ],
      },
      {
        number: "03",
        title: "Project Management",
        items: [
          { label: "All projects", route: student("projects") },
          { label: "Search · No results", route: student("projects", "projectsNoResults") },
          { label: "Loading", route: student("projects", "projectsLoading") },
          { label: "Project · Off track", route: student("project", "id:p1") },
          { label: "Project · At risk", route: student("project", "id:p2") },
          { label: "Project · On track", route: student("project", "id:p3") },
          { label: "Project · On hold", route: student("project", "id:p4") },
          { label: "Project · Completed", route: student("project", "id:p5") },
          { label: "Delete confirmation", route: student("project", "projectDelete") },
          { label: "New project", route: student("projectForm") },
          {
            label: "New project · Validation errors",
            route: student("projectForm", "projectFormErrors"),
          },
          { label: "Edit project", route: student("projectForm", "id:p1") },
        ],
      },
      {
        number: "04",
        title: "Notes & Documents",
        items: [
          { label: "Notes", route: student("notes") },
          { label: "Filtered · Course notes", route: student("notes", "notesFiltered") },
          { label: "Documents", route: student("notes", "docsTab") },
          { label: "Search · No results", route: student("notes", "notesNoResults") },
          { label: "Loading", route: student("notes", "notesLoading") },
          { label: "Note details", route: student("note", "id:n1") },
          { label: "Delete confirmation", route: student("note", "noteDelete") },
          { label: "New note", route: student("noteForm") },
          { label: "New note · Validation errors", route: student("noteForm", "noteFormErrors") },
          { label: "New note · Document picker", route: student("noteForm", "noteDocPicker") },
          { label: "Edit note", route: student("noteForm", "id:n3") },
        ],
      },
      {
        number: "05",
        title: "Calendar & Schedule",
        items: [
          { label: "Month view", route: student("calendar") },
          { label: "Agenda view", route: student("calendar", "calAgenda") },
          { label: "Event details", route: student("calendar", "calEvent") },
          { label: "Loading", route: student("calendar", "calLoading") },
          { label: "Couldn’t load (error)", route: student("calendar", "calError") },
          { label: "New event", route: student("eventForm") },
          {
            label: "New event · Validation errors",
            route: student("eventForm", "eventFormErrors"),
          },
          { label: "New event · Completed form", route: student("eventForm", "eventFormFilled") },
        ],
      },
      {
        number: "06",
        title: "Goals & Progress",
        items: [
          { label: "Active goals", route: student("goals") },
          { label: "Completed goals", route: student("goals", "goalsCompleted") },
          { label: "Loading", route: student("goals", "goalsLoading") },
          { label: "Goal details · in progress", route: student("goal", "id:g1") },
          { label: "Goal details · completed", route: student("goal", "id:g4") },
          { label: "Link tasks & projects", route: student("goal", "goalLink") },
          { label: "Delete confirmation", route: student("goal", "goalDelete") },
          { label: "New goal", route: student("goalForm") },
          { label: "New goal · Validation errors", route: student("goalForm", "goalFormErrors") },
          { label: "Edit goal", route: student("goalForm", "id:g2") },
        ],
      },
      {
        number: "07",
        title: "AI Personal Assistant",
        items: [
          { label: "New conversation", route: student("ai") },
          { label: "Daily plan suggestion", route: student("ai", "aiPlan") },
          { label: "Review & confirm changes", route: student("ai", "aiConfirm") },
          { label: "Apply failed (error)", route: student("ai", "aiApplyFailed") },
          { label: "Changes applied (success)", route: student("ai", "aiApplied") },
          { label: "Overdue tasks", route: student("ai", "aiOverdue") },
          { label: "Break down a project", route: student("ai", "aiBreakdown") },
          { label: "Adjust plan after a change", route: student("ai", "aiAdjust") },
          { label: "Thinking", route: student("ai", "aiThinking") },
          { label: "Assistant error", route: student("ai", "aiError") },
        ],
      },
      {
        number: "08",
        title: "Health & Productivity",
        items: [
          { label: "Overview", route: student("insights") },
          { label: "Loading", route: student("insights", "insightsLoading") },
          { label: "Unavailable (error)", route: student("insights", "insightsError") },
        ],
      },
    ],
  },
  super: {
    label: "Task 06",
    short: "Super",
    title: "Super Admin Dashboard",
    note: "super",
    groups: [
      {
        number: "01",
        title: "Home Dashboard",
        items: [
          { label: "Default", route: sup({ view: "home" }) },
          { label: "Loading", route: sup({ view: "home" }, "loading") },
          { label: "Couldn’t load (error)", route: sup({ view: "home" }, "error") },
          { label: "No alerts", route: sup({ view: "home" }, "calm") },
        ],
      },
      {
        number: "02",
        title: "User Management",
        items: [
          { label: "All users", route: sup({ view: "users" }) },
          { label: "Filter sheet", route: sup({ view: "users" }, "filterSheet") },
          { label: "Filtered · Deactivated", route: sup({ view: "users" }, "filtered") },
          { label: "Search · No results", route: sup({ view: "users" }, "noResults") },
          { label: "Loading", route: sup({ view: "users" }, "loading") },
          { label: "Couldn’t load (error)", route: sup({ view: "users" }, "error") },
          { label: "User · Student", route: sup({ view: "user", userId: "20231457" }) },
          { label: "User · Deactivated", route: sup({ view: "user", userId: "20230667" }) },
          { label: "User · Invited", route: sup({ view: "user", userId: "20250188" }) },
          {
            label: "User · Protected super admin",
            route: sup({ view: "user", userId: "10000002" }),
          },
          { label: "Create account", route: sup({ view: "userForm" }) },
          { label: "Create · Validation errors", route: sup({ view: "userForm" }, "errors") },
          { label: "Create · Saving", route: sup({ view: "userForm" }, "saving") },
          {
            label: "Account created (success)",
            route: sup({ view: "user", userId: "20250188" }, "created"),
          },
          { label: "Edit account", route: sup({ view: "userForm", userId: "20231457" }) },
          { label: "Change role", route: sup({ view: "user", userId: "20231457" }, "roleChange") },
          {
            label: "Change role · To admin",
            route: sup({ view: "user", userId: "30091156" }, "roleChangeAdmin"),
          },
          {
            label: "Deactivate confirmation",
            route: sup({ view: "user", userId: "20231457" }, "deactivate"),
          },
          {
            label: "Deactivate · Failed",
            route: sup({ view: "user", userId: "20231457" }, "deactivateFailed"),
          },
          {
            label: "Account deactivated (success)",
            route: sup({ view: "user", userId: "20230667" }, "deactivated"),
          },
          {
            label: "Reactivate confirmation",
            route: sup({ view: "user", userId: "20230667" }, "reactivate"),
          },
        ],
      },
      {
        number: "03",
        title: "Admin & Employee Management",
        items: [
          { label: "All staff", route: sup({ view: "staff" }) },
          { label: "Admins only", route: sup({ view: "staff" }, "admins") },
          { label: "Search · No results", route: sup({ view: "staff" }, "noResults") },
          { label: "Loading", route: sup({ view: "staff" }, "loading") },
          { label: "Couldn’t load (error)", route: sup({ view: "staff" }, "error") },
          { label: "Admin · Detail", route: sup({ view: "staffDetail", userId: "10077312" }) },
          {
            label: "Admin · Invited, no activity",
            route: sup({ view: "staffDetail", userId: "10090021" }),
          },
          { label: "Employee · Detail", route: sup({ view: "staffDetail", userId: "30087214" }) },
          { label: "Create admin", route: sup({ view: "userForm", role: "admin" }) },
          { label: "Create employee", route: sup({ view: "userForm", role: "employee" }) },
          { label: "Scope & permissions", route: sup({ view: "staffAccess", userId: "10077312" }) },
          {
            label: "Scope · No department selected",
            route: sup({ view: "staffAccess", userId: "10077312" }, "errors"),
          },
          {
            label: "Scope · Saving",
            route: sup({ view: "staffAccess", userId: "10077312" }, "saving"),
          },
          {
            label: "Access updated (success)",
            route: sup({ view: "staffDetail", userId: "10077312" }, "updated"),
          },
        ],
      },
      {
        number: "04",
        title: "Department Management",
        items: [
          {
            label: "All departments",
            route: sup({ view: "staff", seg: "departments" }, "departments"),
          },
          { label: "Loading", route: sup({ view: "staff", seg: "departments" }, "deptLoading") },
          {
            label: "Couldn’t load (error)",
            route: sup({ view: "staff", seg: "departments" }, "deptError"),
          },
          {
            label: "Department · Facilities",
            route: sup({ view: "department", deptId: "facilities" }),
          },
          {
            label: "Department · Below target",
            route: sup({ view: "department", deptId: "registrar" }),
          },
          {
            label: "Department · No team (empty)",
            route: sup({ view: "department", deptId: "admissions" }),
          },
          {
            label: "Assign people",
            route: sup({ view: "department", deptId: "admissions" }, "assignSheet"),
          },
          {
            label: "People assigned (success)",
            route: sup({ view: "department", deptId: "admissions" }, "assigned"),
          },
          { label: "Create department", route: sup({ view: "deptForm" }) },
          { label: "Create · Duplicate name", route: sup({ view: "deptForm" }, "errors") },
          { label: "Edit department", route: sup({ view: "deptForm", deptId: "it" }) },
          { label: "Saving", route: sup({ view: "deptForm", deptId: "it" }, "saving") },
        ],
      },
      {
        number: "05",
        title: "Platform Overview & Reports",
        items: [
          { label: "This week", route: sup({ view: "reports" }) },
          { label: "This month", route: sup({ view: "reports" }, "month") },
          { label: "This semester", route: sup({ view: "reports" }, "semester") },
          { label: "Loading", route: sup({ view: "reports" }, "loading") },
          { label: "Unavailable (error)", route: sup({ view: "reports" }, "error") },
        ],
      },
      {
        number: "06",
        title: "System Notifications",
        items: [
          { label: "Read & unread", route: sup({ view: "notifications" }) },
          { label: "Filtered · Accounts", route: sup({ view: "notifications" }, "filtered") },
          { label: "No notifications (empty)", route: sup({ view: "notifications" }, "empty") },
        ],
      },
      {
        number: "07",
        title: "Profile & Settings",
        items: [
          { label: "Profile", route: sup({ view: "profile" }) },
          { label: "Security settings", route: sup({ view: "security" }) },
          { label: "Security · Reset link sent", route: sup({ view: "security" }, "passwordSent") },
          {
            label: "Security · Signing out sessions",
            route: sup({ view: "security" }, "revoking"),
          },
          { label: "Platform configuration", route: sup({ view: "config" }) },
          { label: "Config · Unsaved changes", route: sup({ view: "config" }, "dirty") },
          { label: "Config · Applying", route: sup({ view: "config" }, "saving") },
          { label: "Config · Applied (success)", route: sup({ view: "config" }, "saved") },
          { label: "Config · Failed (error)", route: sup({ view: "config" }, "failed") },
        ],
      },
    ],
  },
  nexus: {
    label: "Task 12",
    short: "Academic System",
    title: "Academic System · Student",
    note: "nexus",
    groups: [
      {
        number: "01",
        title: "Dashboard",
        items: [
          { label: "Default", route: student("nexus") },
          { label: "Loading", route: student("nexus", "nexusLoading") },
          { label: "Couldn’t load (error)", route: student("nexus", "nexusError") },
          { label: "No registered courses", route: student("nexus", "nexusEmpty") },
        ],
      },
      {
        number: "02",
        title: "My Courses",
        items: [
          { label: "Course list", route: student("nxCourses") },
          { label: "Loading", route: student("nxCourses", "coursesLoading") },
          { label: "Couldn’t load (error)", route: student("nxCourses", "coursesError") },
          { label: "No search results", route: student("nxCourses", "coursesNoResults") },
          { label: "No registered courses", route: student("nxCourses", "nexusEmpty") },
        ],
      },
      {
        number: "03",
        title: "Course Details",
        items: [
          { label: "Overview", route: student("nxCourse", "id:cs341") },
          { label: "Materials tab", route: student("nxCourse", "courseMaterials") },
          { label: "Assignments tab", route: student("nxCourse", "courseWork") },
          { label: "Announcements tab", route: student("nxCourse", "courseNews") },
          { label: "Loading", route: student("nxCourse", "courseLoading") },
          { label: "Couldn’t load (error)", route: student("nxCourse", "courseError") },
          { label: "Not registered (no access)", route: student("nxCourse", "id:cs441") },
        ],
      },
      {
        number: "04",
        title: "Course Materials",
        items: [
          { label: "By topic", route: student("nxMaterials") },
          { label: "Download fails, then retry", route: student("nxMaterials", "matsFail") },
          { label: "Loading", route: student("nxMaterials", "matsLoading") },
          { label: "Couldn’t load (error)", route: student("nxMaterials", "matsError") },
          { label: "No materials yet", route: student("nxMaterials", "matsEmpty") },
          { label: "No search results", route: student("nxMaterials", "matsNoResults") },
        ],
      },
      {
        number: "05",
        title: "Assignments",
        items: [
          { label: "All assignments", route: student("nxAssignments") },
          { label: "Loading", route: student("nxAssignments", "assignsLoading") },
          { label: "Couldn’t load (error)", route: student("nxAssignments", "assignsError") },
          { label: "No assignments yet", route: student("nxAssignments", "assignsEmpty") },
          { label: "No search results", route: student("nxAssignments", "assignsNoResults") },
          { label: "Detail · pending", route: student("nxAssignment", "id:a1") },
          { label: "Detail · overdue, late allowed", route: student("nxAssignment", "id:a8") },
          { label: "Detail · overdue, closed", route: student("nxAssignment", "id:a6") },
          { label: "Detail · submitted", route: student("nxAssignment", "id:a5") },
          { label: "Detail · graded with feedback", route: student("nxAssignment", "id:a2") },
          { label: "Detail · loading", route: student("nxAssignment", "assignLoading") },
          { label: "Detail · couldn’t load", route: student("nxAssignment", "assignError") },
        ],
      },
      {
        number: "06",
        title: "Submit Assignment",
        items: [
          { label: "Empty form", route: student("nxSubmit") },
          { label: "Validation errors", route: student("nxSubmit", "submitErrors") },
          { label: "Ready to send", route: student("nxSubmit", "submitFilled") },
          { label: "Submitting", route: student("nxSubmit", "submitSending") },
          { label: "Fails, then retry", route: student("nxSubmit", "submitFailed") },
          { label: "Late submission", route: student("nxSubmit", "id:a8") },
          { label: "Resubmission", route: student("nxSubmit", "id:a5") },
          { label: "Confirmation", route: student("nxSubmitted") },
        ],
      },
      {
        number: "07",
        title: "Grades",
        items: [
          { label: "Current semester", route: student("nxGrades") },
          { label: "Past semester", route: student("nxGrades", "gradesPast") },
          { label: "Loading", route: student("nxGrades", "gradesLoading") },
          { label: "Couldn’t load (error)", route: student("nxGrades", "gradesError") },
          { label: "No grades yet", route: student("nxGrades", "gradesEmpty") },
        ],
      },
      {
        number: "08",
        title: "Attendance",
        items: [
          { label: "Overview", route: student("nxAttendance") },
          { label: "Loading", route: student("nxAttendance", "attLoading") },
          { label: "Couldn’t load (error)", route: student("nxAttendance", "attError") },
          { label: "No records", route: student("nxAttendance", "nexusEmpty") },
          { label: "Course · at risk", route: student("nxAttendanceCourse") },
          { label: "Course · absences only", route: student("nxAttendanceCourse", "attAbsent") },
          { label: "Course · no absences", route: student("nxAttendanceCourse", "id:cs352") },
          { label: "Course · loading", route: student("nxAttendanceCourse", "attDetailLoading") },
          {
            label: "Course · couldn’t load",
            route: student("nxAttendanceCourse", "attDetailError"),
          },
        ],
      },
      {
        number: "09",
        title: "Academic Calendar",
        items: [
          { label: "Month view", route: student("nxCalendar") },
          { label: "Agenda view", route: student("nxCalendar", "calAgenda") },
          { label: "Loading", route: student("nxCalendar", "calLoading") },
          { label: "Couldn’t load (error)", route: student("nxCalendar", "calError") },
        ],
      },
    ],
  },
  nexusPro: {
    label: "Task 13",
    short: "Academic System · Prof",
    title: "Academic System · Professor",
    note: "nexusPro",
    groups: [
      {
        number: "01",
        title: "Dashboard",
        items: [
          { label: "Default", route: nxp({ v: "dash" }) },
          { label: "Loading", route: nxp({ v: "dash" }, "dashLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "dash" }, "dashError") },
          { label: "No assigned courses", route: nxp({ v: "dash" }, "dashEmpty") },
        ],
      },
      {
        number: "02",
        title: "Course Management",
        items: [
          { label: "My courses", route: nxp({ v: "courses" }) },
          { label: "Loading", route: nxp({ v: "courses" }, "coursesLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "courses" }, "coursesError") },
          { label: "No assigned courses", route: nxp({ v: "courses" }, "coursesEmpty") },
        ],
      },
      {
        number: "03",
        title: "Course Details & Roster",
        items: [
          { label: "Course details", route: nxp({ v: "course", courseId: "cs341" }) },
          { label: "Roster · No results", route: nxp({ v: "course", courseId: "cs341" }, "rosterNoResults") },
          { label: "Loading", route: nxp({ v: "course", courseId: "cs341" }, "courseLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "course", courseId: "cs341" }, "courseError") },
          { label: "Student record", route: nxp({ v: "student", courseId: "cs341", studentId: "20231457" }) },
        ],
      },
      {
        number: "04",
        title: "Course Materials",
        items: [
          { label: "Materials by topic", route: nxp({ v: "materials", courseId: "cs341" }) },
          { label: "Upload sheet", route: nxp({ v: "materials", courseId: "cs341" }, "matsForm") },
          { label: "Upload · Validation errors", route: nxp({ v: "materials", courseId: "cs341" }, "matsErrors") },
          { label: "Upload · Uploading", route: nxp({ v: "materials", courseId: "cs341" }, "matsUploading") },
          { label: "Upload · Failed (error)", route: nxp({ v: "materials", courseId: "cs341" }, "matsFail") },
          { label: "No materials (empty)", route: nxp({ v: "materials", courseId: "cs499" }) },
          { label: "Loading", route: nxp({ v: "materials", courseId: "cs341" }, "matsLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "materials", courseId: "cs341" }, "matsError") },
        ],
      },
      {
        number: "05",
        title: "Assignments",
        items: [
          { label: "Upcoming deadlines", route: nxp({ v: "assigns" }) },
          { label: "Expired deadlines", route: nxp({ v: "assigns" }, "assignsExpired") },
          { label: "Single course", route: nxp({ v: "assigns", courseId: "cs341" }) },
          { label: "Assignment detail", route: nxp({ v: "assign", id: "a1" }) },
          { label: "Remove confirmation", route: nxp({ v: "assign", id: "a1" }, "assignDelete") },
          { label: "New assignment", route: nxp({ v: "assignForm" }) },
          { label: "Edit assignment", route: nxp({ v: "assignForm", id: "a1" }) },
          { label: "New · Validation errors", route: nxp({ v: "assignForm" }, "assignErrors") },
          { label: "New · Publishing", route: nxp({ v: "assignForm" }, "assignSaving") },
          { label: "New · Failed (error)", route: nxp({ v: "assignForm" }, "assignFail") },
          { label: "Loading", route: nxp({ v: "assigns" }, "assignsLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "assigns" }, "assignsError") },
          { label: "No assignments (empty)", route: nxp({ v: "assigns" }, "assignsEmpty") },
        ],
      },
      {
        number: "06",
        title: "Submission Review & Grading",
        items: [
          { label: "Submissions · To grade", route: nxp({ v: "assign", id: "a1", tab: "grade" }) },
          { label: "Submissions · Graded", route: nxp({ v: "assign", id: "a1", tab: "graded" }) },
          { label: "Submissions · Missing", route: nxp({ v: "assign", id: "a1", tab: "missing" }) },
          { label: "Review & grade", route: nxp({ v: "grade", id: "a1", studentId: firstUngraded }) },
          { label: "Grade · Validation error", route: nxp({ v: "grade", id: "a1", studentId: firstUngraded }, "gradeError") },
          { label: "Gradebook", route: nxp({ v: "grades" }) },
          { label: "Gradebook · Loading", route: nxp({ v: "grades" }, "gradesLoading") },
          { label: "Gradebook · Error", route: nxp({ v: "grades" }, "gradesError") },
          { label: "Gradebook · Empty", route: nxp({ v: "grades" }, "gradesEmpty") },
        ],
      },
      {
        number: "07",
        title: "Attendance",
        items: [
          { label: "Record · Today’s class", route: nxp({ v: "attend", courseId: undefined }) },
          { label: "Unmarked students (validation)", route: nxp({ v: "attend" }, "attUnmarked") },
          { label: "Save failed (error)", route: nxp({ v: "attend" }, "attSaveError") },
          { label: "No class today (empty)", route: nxp({ v: "attend", courseId: "cs341" }) },
          { label: "Session history", route: nxp({ v: "attend" }, "attHistory") },
          { label: "Course summary", route: nxp({ v: "attend" }, "attSummary") },
          { label: "Loading roster", route: nxp({ v: "attend" }, "attLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "attend" }, "attError") },
        ],
      },
      {
        number: "08",
        title: "Announcements",
        items: [
          { label: "Published announcements", route: nxp({ v: "news" }) },
          { label: "New announcement", route: nxp({ v: "news" }, "newsForm") },
          { label: "New · Validation errors", route: nxp({ v: "news" }, "newsErrors") },
          { label: "New · Posting", route: nxp({ v: "news" }, "newsPublishing") },
          { label: "New · Failed (error)", route: nxp({ v: "news" }, "newsFail") },
          { label: "No announcements (empty)", route: nxp({ v: "news" }, "newsEmpty") },
          { label: "Loading", route: nxp({ v: "news" }, "newsLoading") },
          { label: "Couldn’t load (error)", route: nxp({ v: "news" }, "newsError") },
        ],
      },
    ],
  },
  ss: {
    label: "Task 14",
    short: "Performance Score",
    title: "Performance Score · Student",
    note: "ss",
    groups: [
      {
        number: "01",
        title: "Intelligence Dashboard",
        items: [
          { label: "Default", route: student("ss") },
          { label: "Loading", route: student("ss", "ssLoading") },
          { label: "Couldn’t load (error)", route: student("ss", "ssError") },
          { label: "New student (empty)", route: student("ss", "ssEmpty") },
        ],
      },
      {
        number: "02",
        title: "Intelligence Profile",
        items: [
          { label: "Profile", route: student("ssProfile") },
          { label: "Edit about & interests", route: student("ssProfile", "ssProfileEdit") },
          { label: "Edit · Validation errors", route: student("ssProfile", "ssProfileErrors") },
          { label: "Edit · Saving", route: student("ssProfile", "ssProfileSaving") },
          { label: "Edit · Failed (error)", route: student("ssProfile", "ssProfileFail") },
          { label: "New student (empty)", route: student("ssProfile", "ssEmpty") },
          { label: "Loading", route: student("ssProfile", "ssProfileLoading") },
          { label: "Couldn’t load (error)", route: student("ssProfile", "ssProfileError") },
        ],
      },
      {
        number: "03",
        title: "Skills & Competencies",
        items: [
          { label: "Skills by category", route: student("ssSkills") },
          { label: "Add skill", route: student("ssSkills", "ssSkillForm") },
          { label: "Add · Validation errors", route: student("ssSkills", "ssSkillErrors") },
          { label: "Add · Saving", route: student("ssSkills", "ssSkillSaving") },
          { label: "Add · Failed (error)", route: student("ssSkills", "ssSkillFail") },
          { label: "Verified skill (locked)", route: student("ssSkills", "ssSkillVerified") },
          { label: "Evidence rejected", route: student("ssSkills", "ssSkillRejected") },
          { label: "No skills (empty)", route: student("ssSkills", "ssEmpty") },
          { label: "Loading", route: student("ssSkills", "ssSkillsLoading") },
          { label: "Couldn’t load (error)", route: student("ssSkills", "ssSkillsError") },
        ],
      },
      {
        number: "04",
        title: "Projects & Achievements",
        items: [
          { label: "Projects", route: student("ssProjects") },
          { label: "Certifications", route: student("ssProjects", "ssCerts") },
          { label: "Activities & awards", route: student("ssProjects", "ssActivities") },
          { label: "New project", route: student("ssEntry") },
          { label: "Edit ongoing project", route: student("ssEntry", "ssEntryEdit") },
          { label: "Verified project (locked)", route: student("ssEntry", "ssEntryVerified") },
          { label: "Certification rejected", route: student("ssEntry", "ssEntryRejected") },
          { label: "New certification", route: student("ssEntry", "ssEntryCert") },
          { label: "New activity", route: student("ssEntry", "ssEntryActivity") },
          { label: "Form · Validation errors", route: student("ssEntry", "ssEntryErrors") },
          { label: "Form · Saving", route: student("ssEntry", "ssEntrySaving") },
          { label: "Form · Failed (error)", route: student("ssEntry", "ssEntryFail") },
          { label: "Nothing added (empty)", route: student("ssProjects", "ssEmpty") },
          { label: "Loading", route: student("ssProjects", "ssProjectsLoading") },
          { label: "Couldn’t load (error)", route: student("ssProjects", "ssProjectsError") },
        ],
      },
      {
        number: "05",
        title: "Technical Assessments",
        items: [
          { label: "All assessments", route: student("ssAssess") },
          { label: "Introduction", route: student("ssAssessIntro") },
          { label: "Intro · Resume in progress", route: student("ssAssessIntro", "ssIntroResume") },
          { label: "Intro · Locked", route: student("ssAssessIntro", "ssIntroLocked") },
          { label: "Question 1", route: student("ssAssessRun") },
          { label: "Question · Mid-way", route: student("ssAssessRun", "ssRunMid") },
          { label: "Question · Resume", route: student("ssAssessRun", "ssRunResume") },
          { label: "Submit confirmation", route: student("ssAssessRun", "ssRunSubmit") },
          { label: "Questions · Loading", route: student("ssAssessRun", "ssRunLoading") },
          { label: "Questions · Couldn’t load", route: student("ssAssessRun", "ssRunError") },
          { label: "Result · Passed", route: student("ssAssessResult") },
          { label: "Result · Below pass mark", route: student("ssAssessResult", "ssResultFail") },
          { label: "No assessments (empty)", route: student("ssAssess", "ssAssessEmpty") },
          { label: "Loading", route: student("ssAssess", "ssAssessLoading") },
          { label: "Couldn’t load (error)", route: student("ssAssess", "ssAssessError") },
        ],
      },
      {
        number: "06",
        title: "Matched Opportunities",
        items: [
          { label: "Best matches", route: student("ssMatches") },
          { label: "Match details", route: student("ssMatch") },
          { label: "No matches yet (empty)", route: student("ssMatches", "ssMatchesEmpty") },
          { label: "Loading", route: student("ssMatches", "ssMatchesLoading") },
          { label: "Couldn’t load (error)", route: student("ssMatches", "ssMatchesError") },
          { label: "Details · Loading", route: student("ssMatch", "ssMatchLoading") },
          { label: "Details · Couldn’t load", route: student("ssMatch", "ssMatchError") },
        ],
      },
      {
        number: "07",
        title: "Intelligence Report",
        items: [
          { label: "Report", route: student("ssReport") },
          { label: "Not enough data (empty)", route: student("ssReport", "ssReportEmpty") },
          { label: "Loading", route: student("ssReport", "ssReportLoading") },
          { label: "Couldn’t load (error)", route: student("ssReport", "ssReportError") },
        ],
      },
    ],
  },
  ssAdmin: {
    label: "Task 15",
    short: "SS Admin",
    title: "Performance Score · Admin",
    note: "ssAdmin",
    groups: [
      {
        number: "01",
        title: "Admin Dashboard",
        items: [
          { label: "Default", route: sxa({ v: "dash" }) },
          { label: "Loading", route: sxa({ v: "dash" }, "dashLoading") },
          { label: "Couldn’t load (error)", route: sxa({ v: "dash" }, "dashError") },
          { label: "No profiles in scope (empty)", route: sxa({ v: "dash" }, "scopeEmpty") },
        ],
      },
      {
        number: "02",
        title: "Student Profiles",
        items: [
          { label: "Student list", route: sxa({ v: "students" }) },
          { label: "Filter sheet", route: sxa({ v: "students" }, "studentsFilter") },
          { label: "Filtered list", route: sxa({ v: "students" }, "studentsFiltered") },
          { label: "Search · No results", route: sxa({ v: "students" }, "studentsNoResults") },
          { label: "No profiles (empty)", route: sxa({ v: "students" }, "scopeEmpty") },
          { label: "Loading", route: sxa({ v: "students" }, "studentsLoading") },
          { label: "Couldn’t load (error)", route: sxa({ v: "students" }, "studentsError") },
          { label: "Student profile", route: sxa({ v: "student", id: "20231457" }) },
          { label: "Profile · Loading", route: sxa({ v: "student", id: "20231457" }, "studentLoading") },
          { label: "Profile · Couldn’t load", route: sxa({ v: "student", id: "20231457" }, "studentError") },
          { label: "Not in scope (no access)", route: sxa({ v: "student", id: "20250000" }) },
        ],
      },
      {
        number: "03",
        title: "Achievement Verification",
        items: [
          { label: "Awaiting review", route: sxa({ v: "verify" }) },
          { label: "Verification history", route: sxa({ v: "verify", tab: "history" }) },
          { label: "Review submission", route: sxa({ v: "review", ref: "20231457|entry|e6" }) },
          { label: "Verify · Confirm sheet", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewVerify") },
          { label: "Verify · Saving", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewSaving") },
          { label: "Verify · Failed (error)", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewFail") },
          { label: "Reject · Reason sheet", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewReject") },
          { label: "Reject · Validation error", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewRejectErrors") },
          { label: "Evidence preview", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewFile") },
          { label: "Evidence · Couldn’t open", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewFileError") },
          { label: "Already decided (rejected)", route: sxa({ v: "review", ref: "20231457|entry|e7" }) },
          { label: "Skill evidence", route: sxa({ v: "review", ref: "20231457|skill|k8" }) },
          { label: "Queue empty", route: sxa({ v: "verify" }, "queueEmpty") },
          { label: "Queue · Loading", route: sxa({ v: "verify" }, "verifyLoading") },
          { label: "Queue · Couldn’t load", route: sxa({ v: "verify" }, "verifyError") },
          { label: "Review · Loading", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewLoading") },
          { label: "Review · Couldn’t load", route: sxa({ v: "review", ref: "20231457|entry|e6" }, "reviewError") },
          { label: "Not in scope (no access)", route: sxa({ v: "review", ref: "20250000|entry|x" }) },
        ],
      },
      {
        number: "04",
        title: "Technical Assessments",
        items: [
          { label: "All assessments", route: sxa({ v: "assessments" }) },
          { label: "Drafts", route: sxa({ v: "assessments" }, "assessDrafts") },
          { label: "Assessment · Participation", route: sxa({ v: "assessment", id: "sql" }) },
          { label: "Draft · Not ready to publish", route: sxa({ v: "assessment", id: "sec" }) },
          { label: "Question editor", route: sxa({ v: "assessment", id: "sql" }, "questionForm") },
          { label: "Question · Validation errors", route: sxa({ v: "assessment", id: "sql" }, "questionErrors") },
          { label: "Question · Save failed", route: sxa({ v: "assessment", id: "sec" }, "questionFail") },
          { label: "New assessment", route: sxa({ v: "assessForm" }) },
          { label: "Form · Validation errors", route: sxa({ v: "assessForm" }, "assessFormErrors") },
          { label: "Form · Saving", route: sxa({ v: "assessForm" }, "assessSaving") },
          { label: "Form · Failed (error)", route: sxa({ v: "assessForm" }, "assessFail") },
          { label: "Edit details", route: sxa({ v: "assessForm", id: "sql" }) },
          { label: "Student responses (read-only)", route: sxa({ v: "responses", id: "sql", studentId: "20231457" }) },
          { label: "No assessments (empty)", route: sxa({ v: "assessments" }, "assessEmpty") },
          { label: "Loading", route: sxa({ v: "assessments" }, "assessLoading") },
          { label: "Couldn’t load (error)", route: sxa({ v: "assessments" }, "assessError") },
          { label: "Detail · Loading", route: sxa({ v: "assessment", id: "sql" }, "assessDetailLoading") },
          { label: "Detail · Couldn’t load", route: sxa({ v: "assessment", id: "sql" }, "assessDetailError") },
        ],
      },
      {
        number: "05",
        title: "Opportunity Matching",
        items: [
          { label: "Overview", route: sxa({ v: "matching" }) },
          { label: "How scores work", route: sxa({ v: "matching" }, "matchingHow") },
          { label: "Ranked students", route: sxa({ v: "opp", id: "northwind-data-intern" }) },
          { label: "Match inspection", route: sxa({ v: "inspect", oppId: "northwind-data-intern", studentId: "20231457" }) },
          { label: "Inspection · Not eligible", route: sxa({ v: "inspect", oppId: "levant-junior-data-engineer", studentId: "20231457" }) },
          { label: "No open opportunities (empty)", route: sxa({ v: "matching" }, "matchingEmpty") },
          { label: "Ranking · No eligible matches", route: sxa({ v: "opp", id: "northwind-data-intern" }, "oppEmpty") },
          { label: "Loading", route: sxa({ v: "matching" }, "matchingLoading") },
          { label: "Couldn’t load (error)", route: sxa({ v: "matching" }, "matchingError") },
          { label: "Ranking · Loading", route: sxa({ v: "opp", id: "northwind-data-intern" }, "oppLoading") },
          { label: "Ranking · Couldn’t load", route: sxa({ v: "opp", id: "northwind-data-intern" }, "oppError") },
        ],
      },
      {
        number: "06",
        title: "Intelligence Reports",
        items: [
          { label: "Cohort report", route: sxa({ v: "reports" }) },
          { label: "Compare departments", route: sxa({ v: "reports" }, "reportsCompare") },
          { label: "Student report", route: sxa({ v: "report", id: "20231457" }) },
          { label: "No data (empty)", route: sxa({ v: "reports" }, "reportsEmpty") },
          { label: "Loading", route: sxa({ v: "reports" }, "reportsLoading") },
          { label: "Couldn’t load (error)", route: sxa({ v: "reports" }, "reportsError") },
        ],
      },
    ],
  },
};

/** Translate a gallery entry into the Expo Router location that renders it. */
export function hrefFor(route: Route): Href {
  switch (route.screen) {
    case "welcome":
      return "/welcome";
    case "login":
      return { pathname: "/login", params: { preset: route.preset } };
    case "setup":
      return { pathname: "/student-setup", params: { preset: route.preset } };
    case "forgot":
      return { pathname: "/forgot-password", params: { preset: route.preset } };
    case "reset":
      return { pathname: "/reset-password", params: { preset: route.preset } };
    case "student":
      return { pathname: "/student", params: { view: route.view, preset: route.preset } };
    case "professor":
      return { pathname: "/professor", params: { nav: JSON.stringify(route.nav), preset: route.preset } };
    case "employee":
      return { pathname: "/employee", params: { nav: JSON.stringify(route.nav), preset: route.preset } };
    case "admin":
      return { pathname: "/admin", params: { nav: JSON.stringify(route.nav), preset: route.preset } };
    case "super":
      return { pathname: "/superadmin", params: { nav: JSON.stringify(route.nav), preset: route.preset } };
  }
}
