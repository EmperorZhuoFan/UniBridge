import { ClipboardPlus, Inbox, Siren, UserCog } from "@/components/icons";
import type { AppNotification, NotificationConfig } from "@/components/NotificationsScreen";
import type { ServiceRequest, TimelineEntry } from "@/services/mock/requests";
import { initialRequests as facilitiesRequests } from "@/features/employee/data";

/* ---------- admin & scope ---------- */

export const admin = {
  firstName: "Nadia",
  name: "Nadia Farouk",
  staffId: "10077312",
  email: "n.farouk@unibridge.edu",
  title: "Head of Student Services Operations",
  role: "Administrator · Division level",
  division: "Student Services Division",
  reportsTo: "Dean of Student Affairs",
  office: "Building A, Room 112",
  joined: "Since 2014",
};

export type DeptId = "facilities" | "affairs" | "it";

export type Department = { id: DeptId; name: string; short: string; tint: string; dot: string };

export const departments: Department[] = [
  {
    id: "facilities",
    name: "Facilities & Campus Services",
    short: "Facilities",
    tint: "bg-teal-50 text-teal-700",
    dot: "bg-teal-500",
  },
  {
    id: "affairs",
    name: "Student Affairs",
    short: "Student Affairs",
    tint: "bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
  },
  {
    id: "it",
    name: "IT Services",
    short: "IT Services",
    tint: "bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
  },
];

export const deptById = Object.fromEntries(departments.map((d) => [d.id, d])) as Record<
  DeptId,
  Department
>;

/** Departments managed by other administrators; shown locked so scope is explicit. */
export const outOfScope = ["Registrar’s Office", "Finance & Student Accounts", "Admissions"];

export const adminPermissions = {
  allowed: [
    "View all requests in your division",
    "Assign and reassign requests",
    "View employee workload and details",
    "View division reports",
    "Manage Career opportunities and review applications for your units",
    "Verify or reject student evidence and manage assessments in Performance Score",
    "View student profiles and matching results in your authorized scope",
  ],
  notAllowed: [
    "Create, remove, or change user roles",
    "Manage departments outside your division",
    "System and security settings",
    "Edit student answers, add achievements for students, or change match scores",
  ],
};

export type AdminProfile = {
  phone: string;
  extension: string;
  dailySummary: boolean;
  urgentAlerts: boolean;
};

export const initialAdminProfile: AdminProfile = {
  phone: "+962 79 640 1188",
  extension: "1120",
  dailySummary: true,
  urgentAlerts: true,
};

/* ---------- employees in scope ---------- */

export type StaffMember = {
  id: string;
  name: string;
  title: string;
  dept: DeptId;
  categories: string[];
  capacity: number;
  /** Open requests outside the sample list, so workloads look realistic. */
  baseline: number;
  availability: "available" | "leave";
  leaveNote?: string;
  email: string;
  ext: string;
  resolvedMonth: number;
  avgResolution: string;
  rating: number;
};

export const staff: StaffMember[] = [
  {
    id: "yazan",
    name: "Yazan Mahmoud",
    title: "Facilities Services Officer",
    dept: "facilities",
    categories: [
      "Plumbing",
      "Electrical",
      "Air conditioning",
      "Housing maintenance",
      "Classroom equipment",
      "Accessibility",
    ],
    capacity: 8,
    baseline: 0,
    availability: "available",
    email: "y.mahmoud@unibridge.edu",
    ext: "2215",
    resolvedMonth: 38,
    avgResolution: "1.8 days",
    rating: 4.7,
  },
  {
    id: "hadi",
    name: "Hadi Saleh",
    title: "Maintenance Technician",
    dept: "facilities",
    categories: ["Plumbing", "Housing maintenance"],
    capacity: 8,
    baseline: 3,
    availability: "available",
    email: "h.saleh@unibridge.edu",
    ext: "2218",
    resolvedMonth: 29,
    avgResolution: "1.5 days",
    rating: 4.5,
  },
  {
    id: "reem",
    name: "Reem Tamimi",
    title: "Accessibility Coordinator",
    dept: "facilities",
    categories: ["Accessibility", "Classroom equipment"],
    capacity: 6,
    baseline: 1,
    availability: "available",
    email: "r.tamimi@unibridge.edu",
    ext: "2231",
    resolvedMonth: 14,
    avgResolution: "2.1 days",
    rating: 4.9,
  },
  {
    id: "fadi",
    name: "Fadi Odeh",
    title: "Electrician",
    dept: "facilities",
    categories: ["Electrical", "Air conditioning"],
    capacity: 8,
    baseline: 4,
    availability: "leave",
    leaveNote: "On leave until Thu 27 Nov",
    email: "f.odeh@unibridge.edu",
    ext: "2224",
    resolvedMonth: 21,
    avgResolution: "1.9 days",
    rating: 4.4,
  },
  {
    id: "hala",
    name: "Hala Mansour",
    title: "Student Affairs Officer",
    dept: "affairs",
    categories: ["Campus dining", "Campus life"],
    capacity: 6,
    baseline: 1,
    availability: "available",
    email: "h.mansour@unibridge.edu",
    ext: "1342",
    resolvedMonth: 24,
    avgResolution: "2.4 days",
    rating: 4.6,
  },
  {
    id: "basel",
    name: "Basel Jaber",
    title: "Student Support Specialist",
    dept: "affairs",
    categories: ["Campus life", "Lost & found"],
    capacity: 6,
    baseline: 0,
    availability: "available",
    email: "b.jaber@unibridge.edu",
    ext: "1347",
    resolvedMonth: 17,
    avgResolution: "1.2 days",
    rating: 4.8,
  },
  {
    id: "karim",
    name: "Karim Bitar",
    title: "IT Support Specialist",
    dept: "it",
    categories: ["Accounts", "Software"],
    capacity: 8,
    baseline: 0,
    availability: "available",
    email: "k.bitar@unibridge.edu",
    ext: "4410",
    resolvedMonth: 46,
    avgResolution: "0.9 days",
    rating: 4.6,
  },
  {
    id: "joud",
    name: "Joud Najjar",
    title: "Network Engineer",
    dept: "it",
    categories: ["Network"],
    capacity: 6,
    baseline: 1,
    availability: "available",
    email: "j.najjar@unibridge.edu",
    ext: "4422",
    resolvedMonth: 19,
    avgResolution: "1.1 days",
    rating: 4.5,
  },
  {
    id: "lina",
    name: "Lina Zoubi",
    title: "IT Technician",
    dept: "it",
    categories: ["Hardware", "Software"],
    capacity: 8,
    baseline: 0,
    availability: "available",
    email: "l.zoubi@unibridge.edu",
    ext: "4415",
    resolvedMonth: 33,
    avgResolution: "0.7 days",
    rating: 4.7,
  },
];

export const staffById = Object.fromEntries(staff.map((s) => [s.id, s])) as Record<
  string,
  StaffMember
>;

/* ---------- requests in scope ---------- */

export type AdminRequest = ServiceRequest & {
  department: DeptId;
  assigneeId?: string;
  /** Assigned to the department queue rather than a person. */ queued?: boolean;
};

export const isUnassigned = (r: AdminRequest) =>
  !r.assigneeId && !r.queued && r.status !== "resolved";

function asAdminTimeline(entries: TimelineEntry[], assignee: string): TimelineEntry[] {
  return entries.map((t) =>
    t.tone === "assign"
      ? { ...t, title: `Assigned to ${assignee}`, body: "Auto-routed by category", by: "UniBridge" }
      : t.by === "You"
        ? { ...t, by: assignee }
        : t,
  );
}

const fromFacilities: AdminRequest[] = facilitiesRequests.map((r) => ({
  ...r,
  department: "facilities",
  assigneeId: "yazan",
  timeline: asAdminTimeline(r.timeline, "Yazan Mahmoud"),
}));

const submitted = (by: string, at: string, complaint = false): TimelineEntry => ({
  id: `s-${at}`,
  at,
  title: complaint ? "Complaint submitted" : "Request submitted",
  by,
  tone: "submit",
});

const others: AdminRequest[] = [
  {
    id: "SR-2064",
    kind: "service",
    title: "Shower drain clogged, water not draining",
    category: "Plumbing",
    department: "facilities",
    location: "Al-Noor Residence · Block C · Room 220",
    submitted: "Today, 8:15 AM",
    submittedShort: "Today, 8:15 AM",
    age: 15,
    priority: "medium",
    status: "pending",
    requester: { name: "Rawan Khoury", id: "20240912", program: "General Program · Year 1" },
    description:
      "The shower drain is completely blocked. Water stays in the tray for over an hour after showering.",
    attachments: [{ name: "shower_tray.jpg", kind: "image", size: "1.1 MB" }],
    attention: "Awaiting assignment",
    timeline: [submitted("Rawan Khoury", "Today, 8:15 AM")],
  },
  {
    id: "SR-2063",
    kind: "service",
    title: "Accessible desk needed in Lecture Hall A2",
    category: "Accessibility",
    department: "facilities",
    location: "Building A · Lecture Hall A2",
    submitted: "Today, 8:02 AM",
    submittedShort: "Today, 8:02 AM",
    age: 28,
    priority: "high",
    status: "pending",
    requester: { name: "Adam Hamdan", id: "20230667", program: "General Program · Year 2" },
    description:
      "I use a wheelchair and the desks in A2 are fixed and too low. I have a midterm in this hall on Thursday and need an accessible desk.",
    attachments: [{ name: "accessibility_letter.pdf", kind: "pdf", size: "180 KB" }],
    attention: "Awaiting assignment · exam Thursday",
    timeline: [submitted("Adam Hamdan", "Today, 8:02 AM")],
  },
  {
    id: "CMP-0330",
    kind: "complaint",
    title: "Student card charged twice at cafeteria",
    category: "Campus dining",
    department: "affairs",
    location: "Main Cafeteria · Building S",
    submitted: "Today, 7:40 AM",
    submittedShort: "Today, 7:40 AM",
    age: 50,
    priority: "medium",
    status: "pending",
    requester: { name: "Maya Qasem", id: "20231520", program: "General Program · IS · Year 3" },
    description:
      "My breakfast was charged twice (2.75 JD each) to my student card this morning. The cashier said to submit a complaint.",
    attachments: [{ name: "card_statement.png", kind: "image", size: "420 KB" }],
    attention: "Awaiting assignment",
    timeline: [submitted("Maya Qasem", "Today, 7:40 AM", true)],
  },
  {
    id: "SR-2062",
    kind: "service",
    title: "Campus Wi-Fi keeps disconnecting in Block B",
    category: "Network",
    department: "it",
    location: "Al-Noor Residence · Block B · 2nd floor",
    submitted: "Today, 7:10 AM",
    submittedShort: "Today, 7:10 AM",
    age: 80,
    priority: "high",
    status: "pending",
    requester: {
      name: "Karim Ayoub",
      id: "20222078",
      program: "General Program · IT · Year 4",
    },
    description:
      "The UniBridge-Residence network drops every few minutes on the second floor of Block B. At least eight rooms are affected.",
    attachments: [],
    attention: "Awaiting assignment · 8 rooms affected",
    timeline: [submitted("Karim Ayoub", "Today, 7:10 AM")],
  },
  {
    id: "SR-2058",
    kind: "service",
    title: "Student email password reset link not working",
    category: "Accounts",
    department: "it",
    location: "Online",
    submitted: "Sun 23 Nov, 3:20 PM",
    submittedShort: "Yesterday",
    age: 1030,
    priority: "medium",
    status: "in_progress",
    requester: { name: "Leen Shami", id: "20240235", program: "General Program · Year 1" },
    description:
      "The reset link I receive says it has expired as soon as I open it. I can’t access my student email.",
    attachments: [],
    assigneeId: "karim",
    timeline: [
      submitted("Leen Shami", "Sun 23 Nov, 3:20 PM"),
      {
        id: "a",
        at: "Sun 23 Nov, 3:22 PM",
        title: "Assigned to Karim Bitar",
        body: "Auto-routed by category",
        by: "UniBridge",
        tone: "assign",
      },
      {
        id: "b",
        at: "Sun 23 Nov, 4:05 PM",
        title: "Status changed to In progress",
        body: "Account sync issue identified; reset scheduled.",
        by: "Karim Bitar",
        tone: "status",
      },
    ],
  },
  {
    id: "CMP-0325",
    kind: "complaint",
    title: "Construction noise during exam hours",
    category: "Campus life",
    department: "affairs",
    location: "Building E · North side",
    submitted: "Sat 22 Nov, 10:30 AM",
    submittedShort: "22 Nov",
    age: 2700,
    priority: "high",
    status: "in_progress",
    requester: {
      name: "Zaid Farah",
      id: "20221349",
      program: "General Program · IS · Year 4",
    },
    description:
      "Drilling next to Building E continues during morning exams. It’s very hard to concentrate.",
    attachments: [],
    assigneeId: "hala",
    timeline: [
      submitted("Zaid Farah", "Sat 22 Nov, 10:30 AM", true),
      {
        id: "a",
        at: "Sat 22 Nov, 10:45 AM",
        title: "Assigned to Hala Mansour",
        by: "Nadia Farouk",
        tone: "assign",
      },
      {
        id: "b",
        at: "Sun 23 Nov, 9:00 AM",
        title: "Status changed to In progress",
        body: "Coordinating quiet hours with the contractor.",
        by: "Hala Mansour",
        tone: "status",
      },
    ],
  },
  {
    id: "SR-2054",
    kind: "service",
    title: "Lab PCs missing MATLAB license",
    category: "Software",
    department: "it",
    location: "Building E · Computer Lab E-204",
    submitted: "Sat 22 Nov, 1:10 PM",
    submittedShort: "22 Nov",
    age: 2550,
    priority: "medium",
    status: "pending",
    requester: {
      name: "Tala Masri",
      id: "20230981",
      program: "Credit Program · Artificial Intelligence",
    },
    description:
      "MATLAB shows a license error on all PCs in E-204. We have a lab assignment due Wednesday.",
    attachments: [],
    assigneeId: "karim",
    timeline: [
      submitted("Tala Masri", "Sat 22 Nov, 1:10 PM"),
      {
        id: "a",
        at: "Sat 22 Nov, 1:12 PM",
        title: "Assigned to Karim Bitar",
        body: "Auto-routed by category",
        by: "UniBridge",
        tone: "assign",
      },
    ],
  },
  {
    id: "CMP-0312",
    kind: "complaint",
    title: "Cafeteria card payments failing",
    category: "Campus dining",
    department: "affairs",
    location: "Main Cafeteria · Building S",
    submitted: "Wed 19 Nov, 12:40 PM",
    submittedShort: "19 Nov",
    age: 7300,
    priority: "medium",
    status: "resolved",
    requester: { name: "Layla Haddad", id: "20231457", program: "General Program · CS · Year 3" },
    description:
      "Card payments at the cafeteria have failed three times this week, and I had to pay cash.",
    attachments: [],
    assigneeId: "hala",
    timeline: [
      submitted("Layla Haddad", "Wed 19 Nov, 12:40 PM", true),
      {
        id: "a",
        at: "Wed 19 Nov, 12:50 PM",
        title: "Assigned to Hala Mansour",
        by: "Nadia Farouk",
        tone: "assign",
      },
      {
        id: "b",
        at: "Sun 23 Nov, 11:15 AM",
        title: "Resolved",
        body: "Card reader firmware updated by the vendor. Payments tested successfully.",
        by: "Hala Mansour",
        tone: "resolve",
      },
    ],
  },
  {
    id: "SR-2059",
    kind: "service",
    title: "Library print station jammed",
    category: "Hardware",
    department: "it",
    location: "Central Library · Ground floor",
    submitted: "Sun 23 Nov, 10:00 AM",
    submittedShort: "Yesterday",
    age: 1350,
    priority: "low",
    status: "resolved",
    requester: { name: "Faris Karam", id: "20240477", program: "General Program · Year 1" },
    description: "Printer 2 at the library station shows a paper jam and won’t print.",
    attachments: [],
    assigneeId: "lina",
    timeline: [
      submitted("Faris Karam", "Sun 23 Nov, 10:00 AM"),
      {
        id: "a",
        at: "Sun 23 Nov, 10:02 AM",
        title: "Assigned to Lina Zoubi",
        body: "Auto-routed by category",
        by: "UniBridge",
        tone: "assign",
      },
      {
        id: "b",
        at: "Sun 23 Nov, 11:30 AM",
        title: "Resolved",
        body: "Cleared jam and replaced the pickup roller.",
        by: "Lina Zoubi",
        tone: "resolve",
      },
    ],
  },
  {
    id: "SR-2046",
    kind: "service",
    title: "Lost laptop reported in Central Library",
    category: "Lost & found",
    department: "affairs",
    location: "Central Library · 3rd floor",
    submitted: "Tue 18 Nov, 6:15 PM",
    submittedShort: "18 Nov",
    age: 8400,
    priority: "medium",
    status: "resolved",
    requester: { name: "Yara Sabbagh", id: "20230402", program: "General Program · IS · Year 3" },
    description: "I left my grey laptop at a study table on the 3rd floor around 5 PM.",
    attachments: [],
    assigneeId: "basel",
    timeline: [
      submitted("Yara Sabbagh", "Tue 18 Nov, 6:15 PM"),
      {
        id: "a",
        at: "Tue 18 Nov, 6:20 PM",
        title: "Assigned to Basel Jaber",
        by: "Nadia Farouk",
        tone: "assign",
      },
      {
        id: "b",
        at: "Wed 19 Nov, 9:10 AM",
        title: "Resolved",
        body: "Laptop handed in by security and returned to the student.",
        by: "Basel Jaber",
        tone: "resolve",
      },
    ],
  },
];

export const initialAdminRequests: AdminRequest[] = [...others, ...fromFacilities];

export const categories = [...new Set(initialAdminRequests.map((r) => r.category))].sort();

export function openLoad(member: StaffMember, requests: AdminRequest[]) {
  return (
    member.baseline +
    requests.filter((r) => r.assigneeId === member.id && r.status !== "resolved").length
  );
}

/* ---------- reports ---------- */

export type Period = "week" | "month" | "semester";

export type Report = {
  label: string;
  total: number;
  delta: string;
  pending: number;
  inProgress: number;
  resolved: number;
  complaints: number;
  firstResponse: string;
  resolution: string;
  slaMet: number;
  trend: { label: string; submitted: number; resolved: number }[];
  categories: { name: string; count: number }[];
  departments: { id: DeptId; requests: number; avg: string; sla: number }[];
};

export const reports: Record<Period, Report> = {
  week: {
    label: "17–23 Nov",
    total: 64,
    delta: "+12% vs last week",
    pending: 9,
    inProgress: 5,
    resolved: 50,
    complaints: 19,
    firstResponse: "1.4 h",
    resolution: "1.9 days",
    slaMet: 87,
    trend: [
      { label: "Mon", submitted: 11, resolved: 8 },
      { label: "Tue", submitted: 9, resolved: 7 },
      { label: "Wed", submitted: 13, resolved: 9 },
      { label: "Thu", submitted: 10, resolved: 6 },
      { label: "Fri", submitted: 4, resolved: 3 },
      { label: "Sat", submitted: 7, resolved: 3 },
      { label: "Sun", submitted: 10, resolved: 5 },
    ],
    categories: [
      { name: "Plumbing", count: 14 },
      { name: "Electrical", count: 10 },
      { name: "Network", count: 9 },
      { name: "Campus dining", count: 8 },
      { name: "Accessibility", count: 6 },
      { name: "Other", count: 17 },
    ],
    departments: [
      { id: "facilities", requests: 36, avg: "2.1 days", sla: 82 },
      { id: "affairs", requests: 13, avg: "2.3 days", sla: 89 },
      { id: "it", requests: 15, avg: "0.9 days", sla: 96 },
    ],
  },
  month: {
    label: "November 2025",
    total: 248,
    delta: "+6% vs October",
    pending: 9,
    inProgress: 5,
    resolved: 234,
    complaints: 71,
    firstResponse: "1.6 h",
    resolution: "2.0 days",
    slaMet: 85,
    trend: [
      { label: "Wk 1", submitted: 58, resolved: 55 },
      { label: "Wk 2", submitted: 61, resolved: 60 },
      { label: "Wk 3", submitted: 65, resolved: 69 },
      { label: "Wk 4", submitted: 64, resolved: 41 },
    ],
    categories: [
      { name: "Plumbing", count: 52 },
      { name: "Electrical", count: 41 },
      { name: "Network", count: 37 },
      { name: "Campus dining", count: 29 },
      { name: "Accessibility", count: 18 },
      { name: "Other", count: 71 },
    ],
    departments: [
      { id: "facilities", requests: 139, avg: "2.2 days", sla: 80 },
      { id: "affairs", requests: 51, avg: "2.4 days", sla: 88 },
      { id: "it", requests: 58, avg: "1.0 days", sla: 95 },
    ],
  },
  semester: {
    label: "Fall 2025 · to date",
    total: 886,
    delta: "+9% vs Fall 2024",
    pending: 9,
    inProgress: 5,
    resolved: 872,
    complaints: 251,
    firstResponse: "1.8 h",
    resolution: "2.2 days",
    slaMet: 84,
    trend: [
      { label: "Sep", submitted: 342, resolved: 330 },
      { label: "Oct", submitted: 296, resolved: 301 },
      { label: "Nov", submitted: 248, resolved: 225 },
    ],
    categories: [
      { name: "Plumbing", count: 221 },
      { name: "Electrical", count: 187 },
      { name: "Network", count: 176 },
      { name: "Campus dining", count: 112 },
      { name: "Accessibility", count: 74 },
      { name: "Other", count: 116 },
    ],
    departments: [
      { id: "facilities", requests: 486, avg: "2.3 days", sla: 81 },
      { id: "affairs", requests: 186, avg: "2.5 days", sla: 87 },
      { id: "it", requests: 214, avg: "1.1 days", sla: 94 },
    ],
  },
};

/* ---------- notifications ---------- */

export type AdminNotificationCategory = "new" | "unassigned" | "employee" | "attention";

export const adminNotificationConfig: NotificationConfig<AdminNotificationCategory> = {
  categories: {
    new: {
      icon: ClipboardPlus,
      tint: "bg-brand-50 text-brand-700",
      label: "New submission",
      filterLabel: "New",
    },
    unassigned: {
      icon: Inbox,
      tint: "bg-amber-50 text-amber-700",
      label: "Awaiting assignment",
      filterLabel: "Unassigned",
    },
    employee: {
      icon: UserCog,
      tint: "bg-teal-50 text-teal-700",
      label: "Employee update",
      filterLabel: "Employees",
    },
    attention: {
      icon: Siren,
      tint: "bg-red-50 text-red-600",
      label: "Needs attention",
      filterLabel: "Attention",
    },
  },
  sampleFilter: "unassigned",
  emptyText:
    "New submissions, unassigned requests, employee updates, and escalations will appear here.",
};

export const initialAdminNotifications: AppNotification<AdminNotificationCategory>[] = [
  {
    id: "a1",
    category: "unassigned",
    title: "4 requests awaiting assignment",
    body: "SR-2064, SR-2063, CMP-0330, and SR-2062 need an owner.",
    time: "10m ago",
    group: "Today",
    read: false,
  },
  {
    id: "a2",
    category: "new",
    title: "New request: SR-2063 · High priority",
    body: "Accessible desk needed in Lecture Hall A2 before Thursday’s exam.",
    time: "28m ago",
    group: "Today",
    read: false,
  },
  {
    id: "a3",
    category: "attention",
    title: "CMP-0327 is overdue",
    body: "No hot water in Block D. Assigned to Yazan Mahmoud, no response for 2 h.",
    time: "1h ago",
    group: "Today",
    read: false,
  },
  {
    id: "a4",
    category: "attention",
    title: "Yazan Mahmoud is near capacity",
    body: "7 of 8 open requests. Consider reassigning new plumbing requests.",
    time: "1h ago",
    group: "Today",
    read: false,
  },
  {
    id: "a5",
    category: "employee",
    title: "Hala Mansour resolved CMP-0312",
    body: "Cafeteria card payments failing · Student Affairs.",
    time: "Yesterday, 11:15 AM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "a6",
    category: "employee",
    title: "Fadi Odeh is on leave until Thursday",
    body: "4 open electrical requests may need temporary reassignment.",
    time: "Yesterday, 8:30 AM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "a7",
    category: "new",
    title: "New complaint: CMP-0327",
    body: "No hot water in Block D for three days · Plumbing.",
    time: "23 Nov",
    group: "Earlier",
    read: true,
  },
  {
    id: "a8",
    category: "employee",
    title: "Karim Bitar started SR-2058",
    body: "Student email password reset link not working.",
    time: "23 Nov",
    group: "Earlier",
    read: true,
  },
];
