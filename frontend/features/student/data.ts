import {
  Bell,
  BookOpen,
  Briefcase,
  ClipboardList,
  FileClock,
  GraduationCap,
  type LucideIcon,
} from "@/components/icons";
import type {
  AppNotification as BaseNotification,
  NotificationConfig,
} from "@/components/NotificationsScreen";
export * from "@/services/mock/modules";
import { academicLine, departmentLabel, laylaAcademic, programName, yearLabel } from "@/services/mock/academics";

export const student = {
  firstName: "Layla",
  name: "Layla Haddad",
  id: "20231457",
  email: "l.haddad@unibridge.edu",
  /** General Program, Year 3, chose CS after Year 2. See data/academics.ts for the structure. */
  academic: laylaAcademic,
  program: programName(laylaAcademic),
  department: departmentLabel(laylaAcademic),
  year: yearLabel(laylaAcademic)!,
  /** "General Program · CS · Year 3" */
  track: academicLine(laylaAcademic),
  advisor: "Dr. Omar Nasser",
  enrollment: "Full-time · Fall 2025",
  expectedGraduation: "June 2027",
  standing: "Good standing · Dean’s List",
  gpa: 3.72,
  gpaChange: 0.08,
  creditsDone: 82,
  creditsTotal: 120,
  courses: 6,
  termCredits: 18,
  semesterWeek: 12,
  semesterWeeks: 15,
};

export type EditableProfile = {
  phone: string;
  about: string;
  skills: string[];
  interests: string[];
};

export const initialProfile: EditableProfile = {
  phone: "+962 79 555 0142",
  about:
    "Third-year CS student focused on data systems. Building tools that make campus life simpler.",
  skills: ["Python", "SQL", "React", "Data Analysis", "UI Design", "Public Speaking"],
  interests: ["Machine Learning", "Robotics", "Entrepreneurship", "Photography"],
};

export type Deadline = {
  id: string;
  course: string;
  title: string;
  type: string;
  due: string;
  urgency: "urgent" | "soon" | "later";
  color: string;
};

export const deadlines: Deadline[] = [
  {
    id: "d1",
    course: "CS 341",
    title: "Schema Normalization",
    type: "Assignment 3",
    due: "Tomorrow · 11:59 PM",
    urgency: "urgent",
    color: "bg-rose-500",
  },
  {
    id: "d2",
    course: "MATH 220",
    title: "Eigenvalues & Diagonalization",
    type: "Quiz 4",
    due: "Wed, 26 Nov · 10:00 AM",
    urgency: "soon",
    color: "bg-amber-500",
  },
  {
    id: "d3",
    course: "CS 365",
    title: "Sprint 2 Demo & Report",
    type: "Project",
    due: "Fri, 28 Nov · 2:00 PM",
    urgency: "later",
    color: "bg-brand-500",
  },
];

export type Announcement = {
  id: string;
  source: string;
  title: string;
  content?: string;
  time: string;
  important?: boolean;
  icon: LucideIcon;
};

export const announcements: Announcement[] = [
  {
    id: "a1",
    source: "Registrar’s Office",
    title: "Spring 2026 course registration opens on 2 December",
    time: "2h ago",
    important: true,
    icon: GraduationCap,
  },
  {
    id: "a2",
    source: "Central Library",
    title: "Extended hours: open until 2 AM during finals, 8–19 Dec",
    time: "Yesterday",
    icon: BookOpen,
  },
  {
    id: "a3",
    source: "IT Services",
    title: "Campus Wi-Fi maintenance this Saturday, 6–9 AM",
    time: "2 days ago",
    icon: Bell,
  },
];

export type NotificationCategory = "assignment" | "service" | "opportunity" | "academic";

export type AppNotification = BaseNotification<NotificationCategory>;

export const studentNotificationConfig: NotificationConfig<NotificationCategory> = {
  categories: {
    assignment: {
      icon: FileClock,
      tint: "bg-rose-50 text-rose-600",
      label: "Assignment reminder",
      filterLabel: "Assignments",
    },
    service: {
      icon: ClipboardList,
      tint: "bg-teal-50 text-teal-700",
      label: "Request update",
      filterLabel: "Requests",
    },
    opportunity: {
      icon: Briefcase,
      tint: "bg-violet-50 text-violet-700",
      label: "Opportunity",
      filterLabel: "Opportunities",
    },
    academic: {
      icon: GraduationCap,
      tint: "bg-brand-50 text-brand-700",
      label: "Academic",
      filterLabel: "Academic",
    },
  },
  sampleFilter: "opportunity",
  emptyText:
    "Assignment reminders, request updates, opportunities, and academic news will appear here.",
};

export const initialNotifications: AppNotification[] = [
  {
    id: "n1",
    category: "assignment",
    title: "Assignment 3 is due tomorrow",
    body: "CS 341 · Schema Normalization closes at 11:59 PM. You haven’t submitted yet.",
    time: "2h ago",
    group: "Today",
    read: false,
  },
  {
    id: "n2",
    category: "service",
    title: "Request SR-2048 is in progress",
    body: "Facilities assigned a technician to your dorm air-conditioning request.",
    time: "4h ago",
    group: "Today",
    read: false,
  },
  {
    id: "n3",
    category: "opportunity",
    title: "New opportunity: Summer Data Analyst Intern",
    body: "Northwind Analytics is accepting applications until 15 December.",
    time: "6h ago",
    group: "Today",
    read: false,
  },
  {
    id: "n4",
    category: "academic",
    title: "Midterm grade posted for MATH 220",
    body: "Your midterm result for Linear Algebra is now available.",
    time: "Yesterday, 5:40 PM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "n5",
    category: "service",
    title: "Complaint CMP-0312 resolved",
    body: "Student Affairs closed your complaint about cafeteria card payments. Tap to rate the resolution.",
    time: "Yesterday, 11:15 AM",
    group: "Yesterday",
    read: false,
  },
  {
    id: "n6",
    category: "academic",
    title: "Spring 2026 registration opens 2 December",
    body: "Meet your advisor, Dr. Omar Nasser, to approve your course plan.",
    time: "20 Nov",
    group: "Earlier",
    read: true,
  },
  {
    id: "n7",
    category: "opportunity",
    title: "Research assistant position, AI Lab",
    body: "The CS Department is recruiting two undergraduate assistants.",
    time: "19 Nov",
    group: "Earlier",
    read: true,
  },
  {
    id: "n8",
    category: "assignment",
    title: "Lab 5 report graded",
    body: "CS 352 · Operating Systems. Feedback from your instructor is available.",
    time: "18 Nov",
    group: "Earlier",
    read: true,
  },
];
