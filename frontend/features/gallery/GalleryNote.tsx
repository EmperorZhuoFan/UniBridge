import { Text, View } from "@/components/native";
import type { TaskId } from "./screens";

const code =
  "rounded bg-white px-1 py-0.5 font-mono text-[12px] text-brand-800 ring-1 ring-slate-200";

/** Scope notes shown beneath each module in the gallery (what that role can and cannot do). */
export function GalleryNote({ note }: { note: TaskId }) {
  return (
    <View className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-[12.5px] leading-5 text-slate-600">
    {note === "auth" ? (
      <>
        <Text className="font-semibold text-slate-800">Try the live flow</Text>
        <Text className="mt-1">
          Sign in with an institutional email or full three-part name plus the university ID code;
          the backend returns the role and opens the right dashboard. With the development mock
          backend: <Text className={code}>l.haddad@unibridge.edu</Text> +{" "}
          <Text className={code}>20231457</Text> (student), <Text className={code}>r.khalil@unibridge.edu</Text> +{" "}
          <Text className={code}>10045821</Text> (professor), <Text className={code}>y.mahmoud@unibridge.edu</Text> +{" "}
          <Text className={code}>30087214</Text> (employee), <Text className={code}>n.farouk@unibridge.edu</Text> +{" "}
          <Text className={code}>10077312</Text> (admin), <Text className={code}>t.bishara@unibridge.edu</Text> +{" "}
          <Text className={code}>10000001</Text> (super admin). First-time student setup:{" "}
          <Text className={code}>Omar Khaled Saleh</Text> + <Text className={code}>20234418</Text>. Three wrong
          attempts lock sign-in.
        </Text>
      </>
    ) : note === "admin" ? (
      <>
        <Text className="font-semibold text-slate-800">Admin scope</Text>
        <Text className="mt-1">
          Tabs: Home, Requests, Employees, Reports, Profile. Data is limited to the Student
          Services Division (3 departments, 9 staff); other departments are locked. Sign in as{" "}
          <Text className={code}>n.farouk@unibridge.edu</Text>.
        </Text>
      </>
    ) : note === "super" ? (
      <>
        <Text className="font-semibold text-slate-800">Super admin scope</Text>
        <Text className="mt-1">
          Tabs: Home, Users, Staff, Reports, Profile. Highest permission level, platform-wide.
          Controls marked{" "}
          <Text className="font-semibold text-brand-800">Super admin only</Text> (accounts,
          roles, scope, departments, configuration) never appear for regular admins. Sign in
          as <Text className={code}>t.bishara@unibridge.edu</Text>.
        </Text>
      </>
    ) : note === "services" ? (
      <>
        <Text className="font-semibold text-slate-800">Student scope</Text>
        <Text className="mt-1">
          Reached from the Services tab. Students can submit, search, and track only their own
          requests. Assignment, status changes, and department management are not available
          here. Submit a request to see it appear in Pending.
        </Text>
      </>
    ) : note === "ssAdmin" ? (
      <>
        <Text className="font-semibold text-slate-800">Authorized scope only</Text>
        <Text className="mt-1">
          Sign in as <Text className={code}>n.farouk@unibridge.edu</Text>, then open the
          modules menu (grid icon) → Performance Score. This admin sees students in the General
          Program (CS, IT, IS) and the Credit Program (AI, Cybersecurity). Admins can verify or reject submitted evidence, manage
          assessments and view matching, but can’t edit student answers, add achievements or
          change scores. Try verifying a submission under Verification.
        </Text>
      </>
    ) : note === "ss" ? (
      <>
        <Text className="font-semibold text-slate-800">Own profile only</Text>
        <Text className="mt-1">
          Reached from the modules menu (grid icon) → Performance Score. Students edit only their own
          skills, projects and interests. Assessment results and verification decisions are
          read-only, and match scores are guidance, not a promise of selection. Try the React
          assessment, then check Matches.
        </Text>
      </>
    ) : note === "nexusPro" ? (
      <>
        <Text className="font-semibold text-slate-800">Assigned courses only</Text>
        <Text className="mt-1">
          Sign in as <Text className={code}>r.khalil@unibridge.edu</Text>, then open the
          modules menu (grid icon) → Academic System. Professors manage materials, assignments,
          grades, attendance and announcements only for the courses assigned to them, and
          only for students registered in those courses. Try grading a submission under
          Assignments.
        </Text>
      </>
    ) : note === "nexus" ? (
      <>
        <Text className="font-semibold text-slate-800">Registered courses only</Text>
        <Text className="mt-1">
          Reached from the modules menu (grid icon) → Academic System. Students see only the courses
          they are registered in, and grades and attendance are read-only. The only thing a
          student can change is their own submissions. Try submitting Assignment 3 under
          Assignments.
        </Text>
      </>
    ) : note === "command" ? (
      <>
        <Text className="font-semibold text-slate-800">Private workspace</Text>
        <Text className="mt-1">
          Reached from the Assistant tab. Every task, note and goal belongs to the signed-in
          student only. The assistant proposes changes and nothing is applied until the
          student reviews and confirms. Try “Plan my day”, then Review & apply.
        </Text>
      </>
    ) : note === "adminCareer" ? (
      <>
        <Text className="font-semibold text-slate-800">Admin scope</Text>
        <Text className="mt-1">
          Open it from the modules button (grid icon) → Career & Development. Tabs: Home,
          Opportunities, Applications, Overview, Profile. Data is limited to Career Services
          Office and Student Activities Office; other units are locked. Sign in as{" "}
          <Text className={code}>n.farouk@unibridge.edu</Text>.
        </Text>
      </>
    ) : note === "career" ? (
      <>
        <Text className="font-semibold text-slate-800">Student scope</Text>
        <Text className="mt-1">
          Reached from the Career tab. Students can browse opportunities, apply, and view only
          their own applications. Posting opportunities and reviewing applicants are not
          available here. Open an opportunity and tap Apply Now to try the full flow.
        </Text>
      </>
    ) : note === "empServices" ? (
      <>
        <Text className="font-semibold text-slate-800">Employee scope</Text>
        <Text className="mt-1">
          Tabs: Home, Requests, History, Profile. Only requests assigned to this employee can
          be opened or processed. Assigning to others and admin tools are not available.
          Process a request, confirm, and it moves to History when resolved.
        </Text>
      </>
    ) : note === "employee" ? (
      <>
        <Text className="font-semibold text-slate-800">Employee scope</Text>
        <Text className="mt-1">
          Tabs: Home, Requests, Profile. Only requests assigned to this employee are listed or
          editable; reassigned requests show a no-access state. Sign in as{" "}
          <Text className={code}>y.mahmoud@unibridge.edu</Text> to land here.
        </Text>
      </>
    ) : note === "professor" ? (
      <>
        <Text className="font-semibold text-slate-800">Professor scope</Text>
        <Text className="mt-1">
          Tabs: Home, Courses, Assignments, Attendance, Profile. Assignments can only target a
          course the professor teaches, and reach only its registered students. Sign in as{" "}
          <Text className={code}>r.khalil@unibridge.edu</Text> to land here.
        </Text>
      </>
    ) : (
      <>
        <Text className="font-semibold text-slate-800">Navigation model</Text>
        <Text className="mt-1">
          The bottom bar holds Home, Services, Career, Assistant, and Profile. Academic System and Performance Score
          System open from the modules button (grid icon) in every tab header and from Quick
          access on Home.
        </Text>
      </>
    )}
    </View>
  );
}
