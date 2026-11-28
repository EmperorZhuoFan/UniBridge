import { useState } from "react";
import { Download, FileText } from "@/components/icons";
import { Button } from "@/components/Button";
import { Sheet } from "@/components/Sheet";
import { ReviewSubmissionScreen } from "@/features/professor/AssignmentsScreen";
import { AssignmentFormScreen, AssignmentScreen, AssignmentsScreen } from "@/features/nexus/professor/Assignments";
import { AttendanceScreen } from "@/features/nexus/professor/Attendance";
import { CourseScreen, CoursesScreen, StudentRecordScreen } from "@/features/nexus/professor/Courses";
import { Dashboard } from "@/features/nexus/professor/Dashboard";
import { GradesScreen } from "@/features/nexus/professor/Grades";
import { MaterialsScreen } from "@/features/nexus/professor/Materials";
import { NewsScreen } from "@/features/nexus/professor/News";
import { NxProvider, useNx, type NxNav } from "@/features/nexus/professor/store";
import { Text, View } from "@/components/native";

export type { NxNav };

function Screen() {
  const { nav, assignments, gradeSubmission, replace, back, toast, preset } = useNx();
  const [file, setFile] = useState<string>();

  let content;
  switch (nav.v) {
    case "dash":
      content = <Dashboard />;
      break;
    case "courses":
      content = <CoursesScreen />;
      break;
    case "course":
      content = <CourseScreen courseId={nav.courseId} />;
      break;
    case "student":
      content = <StudentRecordScreen courseId={nav.courseId} studentId={nav.studentId} />;
      break;
    case "materials":
      content = <MaterialsScreen courseId={nav.courseId} />;
      break;
    case "assigns":
      content = <AssignmentsScreen courseId={nav.courseId} />;
      break;
    case "assign":
      content = <AssignmentScreen id={nav.id} tab={nav.tab} />;
      break;
    case "assignForm":
      content = <AssignmentFormScreen courseId={nav.courseId} id={nav.id} />;
      break;
    case "grade": {
      const a = assignments.find((x) => x.id === nav.id)!;
      content = (
        <>
          <ReviewSubmissionScreen
            key={nav.studentId}
            assignment={a}
            studentId={nav.studentId}
            preset={preset}
            onBack={back}
            onOpenFile={setFile}
            onSave={(grade, feedback, next) => {
              gradeSubmission(a.id, nav.studentId, grade, feedback);
              toast(next ? "Grade saved · next submission" : "Grade saved");
              if (next) replace({ v: "grade", id: a.id, studentId: next });
              else back();
            }}
          />
          {file && (
            <Sheet
              title="Submitted file"
              titleId="nx-file"
              onClose={() => setFile(undefined)}
              footer={
                <View className="space-y-2.5">
                  <Button
                    icon={<Download className="size-[18px]" aria-hidden />}
                    onPress={() => {
                      toast(`Downloaded ${file}`);
                      setFile(undefined);
                    }}
                  >
                    Download
                  </Button>
                  <Button variant="secondary" onPress={() => setFile(undefined)}>
                    Close
                  </Button>
                </View>
              }
            >
              <View className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <View className="grid size-11 place-items-center rounded-lg bg-white text-rose-500 ring-1 ring-slate-200">
                  <FileText className="size-5" aria-hidden />
                </View>
                <View className="min-w-0">
                  <Text className="block truncate text-[14px] font-semibold text-slate-900">{file}</Text>
                  <Text className="block text-[12px] text-slate-500">PDF · 1.4 MB · 6 pages</Text>
                </View>
              </View>
              <View className="space-y-2 rounded-xl bg-slate-100 p-4" aria-hidden>
                {[90, 100, 70, 95, 60, 85, 40].map((w, i) => (
                  <View key={i} className="h-2 rounded-full bg-slate-300/70" style={{ width: `${w}%` }} />
                ))}
              </View>
            </Sheet>
          )}
        </>
      );
      break;
    }
    case "grades":
      content = <GradesScreen courseId={nav.courseId} />;
      break;
    case "attend":
      content = <AttendanceScreen courseId={nav.courseId} tab={nav.tab} />;
      break;
    case "news":
      content = <NewsScreen courseId={nav.courseId} />;
      break;
  }
  return <View key={JSON.stringify(nav)} className="flex min-h-0 flex-1 animate-screen-in flex-col">{content}</View>;
}

/**
 * Nexus for professors. Reached from the modules menu. Everything is limited to the courses
 * assigned to the professor and the students registered in them.
 */
export function ProfessorNexus({
  initial,
  preset,
  chrome,
  onNav,
  onDepth,
}: {
  initial: NxNav;
  preset: string;
  chrome: { unread: number; onModules: () => void; onNotifications: () => void };
  onNav: (n: NxNav) => void;
  onDepth: (deep: boolean) => void;
}) {
  return (
    <NxProvider initial={initial} preset={preset} chrome={chrome} onNav={onNav} onDepth={onDepth}>
      <Screen />
    </NxProvider>
  );
}
