import { BookOpen } from "@/components/icons";
import type { Announcement, Deadline } from "@/features/student/data";
import { api } from "@/services/api/client";

type CourseDto = {
  course_id: number;
  course_code: string;
  course_name: string;
  credit_hours: number;
};

type AssignmentDto = {
  assignment_id: number;
  course_id: number;
  title: string;
  due_date: string | null;
};

type AnnouncementDto = {
  announcement_id: number;
  title: string;
  content: string;
  created_at: string;
};

export type StudentDashboardData = {
  courseCount: number;
  termCredits: number;
  deadlines: Deadline[];
  announcements: Announcement[];
};

function formatDue(date: Date) {
  return date.toLocaleString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatAnnouncementTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export async function fetchStudentDashboard(): Promise<StudentDashboardData> {
  const [courses, assignments, notices] = await Promise.all([
    api<CourseDto[]>("/courses/"),
    api<AssignmentDto[]>("/academic/assignments"),
    api<AnnouncementDto[]>("/academic/announcements"),
  ]);
  const courseById = new Map(courses.map((course) => [course.course_id, course]));
  const now = Date.now();
  const weekFromNow = now + 7 * 24 * 60 * 60 * 1000;

  const deadlines = assignments
    .flatMap((assignment) => {
      if (!assignment.due_date) return [];
      const dueDate = new Date(assignment.due_date);
      const dueTime = dueDate.getTime();
      const course = courseById.get(assignment.course_id);
      if (
        !course ||
        Number.isNaN(dueTime) ||
        dueTime < now ||
        dueTime > weekFromNow
      ) {
        return [];
      }

      const remaining = dueTime - now;
      return [{
        dueTime,
        item: {
          id: String(assignment.assignment_id),
          course: course.course_code,
          title: assignment.title,
          type: "Assignment",
          due: formatDue(dueDate),
          urgency:
            remaining <= 24 * 60 * 60 * 1000
              ? "urgent" as const
              : "soon" as const,
          color:
            remaining <= 24 * 60 * 60 * 1000
              ? "bg-rose-500"
              : "bg-amber-500",
        },
      }];
    })
    .sort((left, right) => left.dueTime - right.dueTime)
    .map(({ item }) => item);

  const announcements: Announcement[] = notices.map((notice) => ({
    id: String(notice.announcement_id),
    source: "Course announcement",
    title: notice.title,
    content: notice.content,
    time: formatAnnouncementTime(notice.created_at),
    icon: BookOpen,
  }));

  return {
    courseCount: courses.length,
    termCredits: courses.reduce((total, course) => total + course.credit_hours, 0),
    deadlines,
    announcements,
  };
}
