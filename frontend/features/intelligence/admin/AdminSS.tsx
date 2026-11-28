import { AssessFormScreen, AssessmentScreen, AssessmentsScreen, ResponsesScreen } from "@/features/intelligence/admin/Assessments";
import { Dashboard } from "@/features/intelligence/admin/Dashboard";
import { InspectScreen, MatchingScreen, OppScreen } from "@/features/intelligence/admin/Matching";
import { ReportsScreen, StudentReportScreen } from "@/features/intelligence/admin/Reports";
import { StudentScreen, StudentsScreen } from "@/features/intelligence/admin/Students";
import { ReviewScreen, VerifyScreen } from "@/features/intelligence/admin/Verification";
import { SxProvider, useSx, type SxNav } from "@/features/intelligence/admin/store";
import { View } from "@/components/native";

export type { SxNav };

function Screen() {
  const { nav } = useSx();
  let content;
  switch (nav.v) {
    case "dash": content = <Dashboard />; break;
    case "students": content = <StudentsScreen />; break;
    case "student": content = <StudentScreen id={nav.id} />; break;
    case "verify": content = <VerifyScreen tab={nav.tab} />; break;
    case "review": content = <ReviewScreen itemRef={nav.ref} />; break;
    case "assessments": content = <AssessmentsScreen />; break;
    case "assessment": content = <AssessmentScreen id={nav.id} />; break;
    case "assessForm": content = <AssessFormScreen id={nav.id} />; break;
    case "responses": content = <ResponsesScreen id={nav.id} studentId={nav.studentId} />; break;
    case "matching": content = <MatchingScreen />; break;
    case "opp": content = <OppScreen id={nav.id} />; break;
    case "inspect": content = <InspectScreen oppId={nav.oppId} studentId={nav.studentId} />; break;
    case "reports": content = <ReportsScreen tab={nav.tab} />; break;
    case "report": content = <StudentReportScreen id={nav.id} />; break;
  }
  return <View key={JSON.stringify(nav)} className="flex min-h-0 flex-1 animate-screen-in flex-col">{content}</View>;
}

/**
 * SS System for administrators. Reached from the modules menu. Everything is limited to the
 * faculties assigned to this administrator, and the only student data an admin can change is a
 * verification decision.
 */
export function AdminSS({
  initial,
  preset,
  chrome,
  onNav,
  onDepth,
}: {
  initial: SxNav;
  preset: string;
  chrome: { unread: number; onModules: () => void; onNotifications: () => void };
  onNav: (n: SxNav) => void;
  onDepth: (deep: boolean) => void;
}) {
  return (
    <SxProvider initial={initial} preset={preset} chrome={chrome} onNav={onNav} onDepth={onDepth}>
      <Screen />
    </SxProvider>
  );
}
