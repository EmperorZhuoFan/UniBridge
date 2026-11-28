import {
  AssignmentDetailScreen,
  AssignmentsScreen,
  SubmitScreen,
  SubmittedScreen,
} from "@/features/nexus/student/Assignments";
import { AttendanceCourseScreen, AttendanceScreen } from "@/features/nexus/student/Attendance";
import { NexusCalendar } from "@/features/nexus/student/Calendar";
import { CourseDetailScreen, CoursesScreen, MaterialsScreen } from "@/features/nexus/student/Courses";
import { NexusDashboard } from "@/features/nexus/student/Dashboard";
import { GradesScreen } from "@/features/nexus/student/Grades";
import type { NexusView } from "@/features/nexus/student/store";

/** Renders the Nexus screen for the current view. State lives in NexusProvider. */
export function NexusApp({
  view,
  preset,
  unread,
  onModules,
  onNotifications,
}: {
  view: NexusView;
  preset: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const chrome = { unread, onModules, onNotifications, preset };
  switch (view) {
    case "nexus":
      return <NexusDashboard {...chrome} />;
    case "nxCourses":
      return <CoursesScreen {...chrome} />;
    case "nxCourse":
      return <CourseDetailScreen preset={preset} />;
    case "nxMaterials":
      return <MaterialsScreen preset={preset} />;
    case "nxAssignments":
      return <AssignmentsScreen {...chrome} />;
    case "nxAssignment":
      return <AssignmentDetailScreen preset={preset} />;
    case "nxSubmit":
      return <SubmitScreen preset={preset} />;
    case "nxSubmitted":
      return <SubmittedScreen />;
    case "nxGrades":
      return <GradesScreen {...chrome} />;
    case "nxAttendance":
      return <AttendanceScreen {...chrome} />;
    case "nxAttendanceCourse":
      return <AttendanceCourseScreen preset={preset} />;
    case "nxCalendar":
      return <NexusCalendar {...chrome} />;
  }
}
