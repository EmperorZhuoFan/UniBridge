import { Activity, KeyRound, Megaphone, UserCog } from "@/components/icons";
import type { AppNotification, NotificationConfig } from "@/components/NotificationsScreen";

/* ---------- super admin ---------- */

export const superAdmin = {
  firstName: "Tariq",
  name: "Dr. Tariq Bishara",
  id: "10000001",
  email: "t.bishara@unibridge.edu",
  phone: "+962 79 555 0100",
  title: "Platform Super Administrator",
  office: "Central Administration, Room 401",
  reportsTo: "Vice President for Digital Transformation",
  joined: "Since 2012",
};

/* ---------- roles & users ---------- */

export type Role = "student" | "professor" | "employee" | "admin" | "super";
export const roleOrder: Role[] = ["student", "professor", "employee", "admin", "super"];

/** Registered accounts per role across the whole platform. */
export const roleTotals: Record<Role, number> = {
  student: 11842,
  professor: 486,
  employee: 312,
  admin: 24,
  super: 2,
};
export const totalUsers = Object.values(roleTotals).reduce((n, v) => n + v, 0);

export type UserStatus = "active" | "inactive" | "pending";

export type PermissionId = "assign" | "workload" | "reports" | "status";
export const permissionList: { id: PermissionId; label: string; hint: string }[] = [
  { id: "assign", label: "Assign requests", hint: "Assign and reassign requests to employees" },
  { id: "workload", label: "View employee workload", hint: "See open requests and capacity" },
  { id: "reports", label: "View department reports", hint: "Statistics for assigned departments" },
  { id: "status", label: "Update request status", hint: "Move requests between statuses" },
];

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Faculty, department or division label. */
  unit: string;
  status: UserStatus;
  lastActive: string;
  joined: string;
  phone: string;
  statusNote?: string;
  /* staff-only */
  title?: string;
  dept?: string;
  scopes?: string[];
  perms?: PermissionId[];
  responsibilities?: string;
  actions7d?: number;
  dailyActions?: number[];
  lastAction?: string;
};

export const initialUsers: User[] = [
  {
    id: "20231457",
    name: "Layla Haddad",
    email: "l.haddad@unibridge.edu",
    role: "student",
    unit: "General Program · CS · Year 3",
    status: "active",
    lastActive: "12 min ago",
    joined: "Sep 2023",
    phone: "+962 79 555 0142",
  },
  {
    id: "20240912",
    name: "Rawan Khoury",
    email: "r.khoury@unibridge.edu",
    role: "student",
    unit: "General Program · Year 1",
    status: "active",
    lastActive: "2 h ago",
    joined: "Sep 2024",
    phone: "+962 78 220 9031",
  },
  {
    id: "20230667",
    name: "Adam Hamdan",
    email: "a.hamdan@unibridge.edu",
    role: "student",
    unit: "General Program · Year 2",
    status: "inactive",
    lastActive: "41 days ago",
    joined: "Sep 2023",
    phone: "+962 79 774 1180",
    statusNote: "Deactivated on Apr 2 · Leave of absence confirmed by the Registrar",
  },
  {
    id: "20231520",
    name: "Maya Qasem",
    email: "m.qasem@unibridge.edu",
    role: "student",
    unit: "General Program · IS · Year 3",
    status: "active",
    lastActive: "Yesterday",
    joined: "Sep 2023",
    phone: "+962 77 410 6652",
  },
  {
    id: "20250188",
    name: "Dana Rimawi",
    email: "d.rimawi@unibridge.edu",
    role: "student",
    unit: "General Program · Year 1",
    status: "pending",
    lastActive: "Never signed in",
    joined: "Today",
    phone: "+962 79 118 3304",
    statusNote: "Invitation sent today. The account activates on first sign-in.",
  },
  {
    id: "10045821",
    name: "Dr. Rania Khalil",
    email: "r.khalil@unibridge.edu",
    role: "professor",
    unit: "CS — Computer Science",
    status: "active",
    lastActive: "Just now",
    joined: "Aug 2016",
    phone: "+962 79 612 3340",
  },
  {
    id: "10038877",
    name: "Dr. Hana Barakat",
    email: "h.barakat@unibridge.edu",
    role: "professor",
    unit: "IT — Information Technology",
    status: "active",
    lastActive: "3 h ago",
    joined: "Feb 2014",
    phone: "+962 79 880 5521",
  },
  {
    id: "10052310",
    name: "Dr. Sami Obeidat",
    email: "s.obeidat@unibridge.edu",
    role: "professor",
    unit: "IS — Information Systems",
    status: "inactive",
    lastActive: "96 days ago",
    joined: "Sep 2019",
    phone: "+962 78 902 7714",
    statusNote: "Deactivated on Mar 14 · Contract ended",
  },
  {
    id: "30087214",
    name: "Yazan Mahmoud",
    email: "y.mahmoud@unibridge.edu",
    role: "employee",
    unit: "Facilities & Campus Services",
    status: "active",
    lastActive: "6 min ago",
    joined: "Mar 2019",
    phone: "+962 79 812 3360",
    title: "Facilities Services Officer",
    dept: "facilities",
    responsibilities: "Housing maintenance, plumbing, electrical and classroom equipment requests.",
    actions7d: 63,
    dailyActions: [9, 11, 8, 12, 10, 6, 7],
    lastAction: "Resolved SR-2061 · Shower drain clogged",
  },
  {
    id: "30091156",
    name: "Lina Zoubi",
    email: "l.zoubi@unibridge.edu",
    role: "employee",
    unit: "IT Services",
    status: "active",
    lastActive: "1 h ago",
    joined: "Jan 2022",
    phone: "+962 77 302 8845",
    title: "IT Technician",
    dept: "it",
    responsibilities: "Account access, lab equipment and campus Wi-Fi support requests.",
    actions7d: 47,
    dailyActions: [7, 8, 5, 9, 8, 4, 6],
    lastAction: "Updated SR-2058 · Wi-Fi dropouts in Library",
  },
  {
    id: "30079402",
    name: "Fadi Odeh",
    email: "f.odeh@unibridge.edu",
    role: "employee",
    unit: "Facilities & Campus Services",
    status: "active",
    lastActive: "3 days ago",
    joined: "May 2017",
    phone: "+962 79 450 2218",
    statusNote: "On approved leave until Sunday",
    title: "Electrician",
    dept: "facilities",
    responsibilities: "Electrical faults and lighting across academic buildings.",
    actions7d: 4,
    dailyActions: [4, 0, 0, 0, 0, 0, 0],
    lastAction: "Reassigned CMP-0319 to Yazan Mahmoud",
  },
  {
    id: "30102288",
    name: "Aya Tamimi",
    email: "a.tamimi@unibridge.edu",
    role: "employee",
    unit: "Registrar’s Office",
    status: "active",
    lastActive: "25 min ago",
    joined: "Oct 2023",
    phone: "+962 78 640 1129",
    title: "Records Officer",
    dept: "registrar",
    responsibilities: "Transcript, enrollment letter and records correction requests.",
    actions7d: 38,
    dailyActions: [6, 5, 7, 6, 5, 4, 5],
    lastAction: "Resolved SR-2049 · Enrollment letter",
  },
  {
    id: "10077312",
    name: "Nadia Farouk",
    email: "n.farouk@unibridge.edu",
    role: "admin",
    unit: "Student Services Division",
    status: "active",
    lastActive: "Just now",
    joined: "Jun 2014",
    phone: "+962 79 640 1188",
    title: "Head of Student Services Operations",
    dept: "affairs",
    scopes: ["facilities", "affairs", "it"],
    perms: ["assign", "workload", "reports"],
    responsibilities: "Oversees Facilities, Student Affairs and IT request handling for students.",
    actions7d: 54,
    dailyActions: [10, 9, 12, 8, 7, 4, 4],
    lastAction: "Assigned SR-2064 to Hadi Saleh",
  },
  {
    id: "10061145",
    name: "Khaled Nasser",
    email: "k.nasser@unibridge.edu",
    role: "admin",
    unit: "Registrar’s Office",
    status: "active",
    lastActive: "40 min ago",
    joined: "Aug 2015",
    phone: "+962 79 233 7706",
    title: "University Registrar",
    dept: "registrar",
    scopes: ["registrar"],
    perms: ["assign", "workload", "reports", "status"],
    responsibilities: "Owns academic records, enrollment verification and transcript requests.",
    actions7d: 31,
    dailyActions: [6, 5, 5, 4, 5, 3, 3],
    lastAction: "Viewed Registrar monthly report",
  },
  {
    id: "10083390",
    name: "Rana Odeh",
    email: "r.odeh@unibridge.edu",
    role: "admin",
    unit: "Finance & Student Accounts",
    status: "active",
    lastActive: "Yesterday",
    joined: "Jan 2021",
    phone: "+962 77 118 9020",
    title: "Student Accounts Manager",
    dept: "finance",
    scopes: ["finance"],
    perms: ["assign", "workload"],
    responsibilities: "Handles tuition, payment and refund-related requests.",
    actions7d: 12,
    dailyActions: [3, 2, 2, 3, 2, 0, 0],
    lastAction: "Assigned SR-2044 to Finance queue",
  },
  {
    id: "10090021",
    name: "Tamer Zayed",
    email: "t.zayed@unibridge.edu",
    role: "admin",
    unit: "Admissions",
    status: "pending",
    lastActive: "Never signed in",
    joined: "Today",
    phone: "+962 79 004 7718",
    statusNote: "Invitation sent today. Scope can be edited before first sign-in.",
    title: "Admissions Coordinator",
    dept: "admissions",
    scopes: ["admissions"],
    perms: ["assign", "workload", "reports"],
    responsibilities: "Admissions inquiries and applicant document requests.",
    actions7d: 0,
    dailyActions: [0, 0, 0, 0, 0, 0, 0],
    lastAction: "No activity yet",
  },
  {
    id: "10000001",
    name: superAdmin.name,
    email: superAdmin.email,
    role: "super",
    unit: "Central Administration",
    status: "active",
    lastActive: "Just now",
    joined: "Jan 2012",
    phone: superAdmin.phone,
    statusNote: "Protected account. Role and status can’t be changed from the app.",
  },
  {
    id: "10000002",
    name: "Salma Jaber",
    email: "s.jaber@unibridge.edu",
    role: "super",
    unit: "Central Administration",
    status: "active",
    lastActive: "5 h ago",
    joined: "Mar 2018",
    phone: "+962 79 555 0102",
    statusNote: "Protected account. Role and status can’t be changed from the app.",
  },
];

/* ---------- departments ---------- */

export type Department = {
  id: string;
  name: string;
  short: string;
  tint: string;
  dot: string;
  headId?: string;
  description: string;
};

export const initialDepartments: Department[] = [
  {
    id: "facilities",
    name: "Facilities & Campus Services",
    short: "Facilities",
    tint: "bg-teal-50 text-teal-700",
    dot: "bg-teal-500",
    headId: "10077312",
    description: "Maintenance, housing support, classroom equipment and accessibility.",
  },
  {
    id: "affairs",
    name: "Student Affairs",
    short: "Student Affairs",
    tint: "bg-violet-50 text-violet-700",
    dot: "bg-violet-500",
    headId: "10077312",
    description: "Student support, clubs, welfare and disciplinary matters.",
  },
  {
    id: "it",
    name: "IT Services",
    short: "IT Services",
    tint: "bg-sky-50 text-sky-700",
    dot: "bg-sky-500",
    headId: "10077312",
    description: "Accounts, networks, lab equipment and software access.",
  },
  {
    id: "registrar",
    name: "Registrar’s Office",
    short: "Registrar",
    tint: "bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
    headId: "10061145",
    description: "Academic records, enrollment verification and transcripts.",
  },
  {
    id: "finance",
    name: "Finance & Student Accounts",
    short: "Finance",
    tint: "bg-rose-50 text-rose-700",
    dot: "bg-rose-500",
    headId: "10083390",
    description: "Tuition, payments, refunds and scholarships accounting.",
  },
  {
    id: "admissions",
    name: "Admissions",
    short: "Admissions",
    tint: "bg-emerald-50 text-emerald-700",
    dot: "bg-emerald-500",
    headId: "10090021",
    description: "Applicant inquiries, document checks and admission letters.",
  },
];

/** Cumulative request statistics per department (platform lifetime, current semester). */
export type DeptStats = {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  sla: number;
  avgResolution: string;
  complaints: number;
};

export const deptStats: Record<string, DeptStats> = {
  facilities: { total: 1640, pending: 70, inProgress: 144, resolved: 1426, sla: 93, avgResolution: "1d 6h", complaints: 402 },
  affairs: { total: 1022, pending: 44, inProgress: 87, resolved: 891, sla: 91, avgResolution: "1d 14h", complaints: 318 },
  it: { total: 1184, pending: 56, inProgress: 112, resolved: 1016, sla: 88, avgResolution: "9h", complaints: 214 },
  registrar: { total: 698, pending: 33, inProgress: 63, resolved: 602, sla: 82, avgResolution: "2d 3h", complaints: 141 },
  finance: { total: 412, pending: 22, inProgress: 42, resolved: 348, sla: 90, avgResolution: "1d 20h", complaints: 129 },
  admissions: { total: 290, pending: 13, inProgress: 26, resolved: 251, sla: 94, avgResolution: "1d 2h", complaints: 80 },
};
export const emptyStats: DeptStats = {
  total: 0, pending: 0, inProgress: 0, resolved: 0, sla: 0, avgResolution: "–", complaints: 0,
};

/* ---------- platform overview ---------- */

export const requestTotals = {
  total: 5246,
  complaints: 1284,
  services: 3962,
  pending: 238,
  inProgress: 474,
  resolved: 4534,
};

export const opportunityTotals = {
  published: 148,
  open: 112,
  closed: 36,
  applications: 2316,
  newThisWeek: 9,
};

export type ActivityKind = "account" | "permission" | "department" | "request" | "announcement";
export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  actor: string;
  text: string;
  time: string;
};

export const recentActivity: ActivityItem[] = [
  { id: "r1", kind: "permission", actor: "Salma Jaber", text: "granted Assign requests to Tamer Zayed", time: "14 min ago" },
  { id: "r2", kind: "account", actor: "Khaled Nasser", text: "requested a password reset for Aya Tamimi", time: "38 min ago" },
  { id: "r3", kind: "request", actor: "Nadia Farouk", text: "assigned SR-2064 to Hadi Saleh", time: "1 h ago" },
  { id: "r4", kind: "department", actor: "Salma Jaber", text: "updated the Admissions department head", time: "3 h ago" },
  { id: "r5", kind: "announcement", actor: "UniBridge", text: "published “Spring registration opens Sunday”", time: "Yesterday" },
];

export type SystemAlert = {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  body: string;
  action: string;
  target: "users" | "staff" | "departments" | "notifications";
};

export const systemAlerts: SystemAlert[] = [
  {
    id: "al1",
    severity: "critical",
    title: "Repeated failed sign-ins",
    body: "41 failed attempts on 3 administrator accounts in the last hour.",
    action: "Review accounts",
    target: "staff",
  },
  {
    id: "al2",
    severity: "warning",
    title: "Registrar below on-time target",
    body: "On-time resolution is 82%, under the 90% target for 2 weeks.",
    action: "Open department",
    target: "departments",
  },
  {
    id: "al3",
    severity: "info",
    title: "2 invitations awaiting activation",
    body: "Dana Rimawi and Tamer Zayed haven’t signed in yet.",
    action: "View users",
    target: "users",
  },
];

/* ---------- reports ---------- */

export type Period = "week" | "month" | "semester";

export type Report = {
  label: string;
  activeUsers: number;
  activeDelta: string;
  submitted: number;
  submittedDelta: string;
  resolutionRate: number;
  firstResponse: string;
  avgResolution: string;
  slaMet: number;
  usageTrend: { label: string; value: number }[];
  requestTrend: { label: string; submitted: number; resolved: number }[];
  moduleUsage: { name: string; share: number; color: string }[];
  newOpportunities: number;
  newApplications: number;
  applicationStages: { label: string; value: number; color: string }[];
  opportunityTypes: { name: string; count: number }[];
};

const modules = (a: number, b: number, c: number, d: number, e: number) => [
  { name: "University Services", share: a, color: "bg-teal-500" },
  { name: "Career & Development", share: b, color: "bg-brand-500" },
  { name: "AI Assistant", share: c, color: "bg-violet-500" },
  { name: "Academic System", share: d, color: "bg-sky-500" },
  { name: "Performance Score", share: e, color: "bg-amber-500" },
];

export const reports: Record<Period, Report> = {
  week: {
    label: "Last 7 days",
    activeUsers: 8214,
    activeDelta: "+3.4% vs prior week",
    submitted: 412,
    submittedDelta: "+18 vs prior week",
    resolutionRate: 86,
    firstResponse: "2h 10m",
    avgResolution: "1d 4h",
    slaMet: 89,
    usageTrend: [
      { label: "Mon", value: 6120 },
      { label: "Tue", value: 6480 },
      { label: "Wed", value: 6710 },
      { label: "Thu", value: 6390 },
      { label: "Fri", value: 4210 },
      { label: "Sat", value: 2980 },
      { label: "Sun", value: 5870 },
    ],
    requestTrend: [
      { label: "Mon", submitted: 71, resolved: 62 },
      { label: "Tue", submitted: 78, resolved: 69 },
      { label: "Wed", submitted: 82, resolved: 74 },
      { label: "Thu", submitted: 69, resolved: 71 },
      { label: "Fri", submitted: 38, resolved: 41 },
      { label: "Sat", submitted: 22, resolved: 24 },
      { label: "Sun", submitted: 52, resolved: 44 },
    ],
    moduleUsage: modules(34, 22, 24, 12, 8),
    newOpportunities: 9,
    newApplications: 164,
    applicationStages: [
      { label: "Under review", value: 82, color: "bg-brand-500" },
      { label: "Shortlisted", value: 38, color: "bg-sky-500" },
      { label: "Accepted", value: 17, color: "bg-emerald-500" },
      { label: "Declined", value: 27, color: "bg-slate-300" },
    ],
    opportunityTypes: [
      { name: "Internships", count: 4 },
      { name: "Jobs", count: 3 },
      { name: "Scholarships", count: 1 },
      { name: "Training", count: 1 },
    ],
  },
  month: {
    label: "Last 30 days",
    activeUsers: 10936,
    activeDelta: "+5.1% vs prior month",
    submitted: 1762,
    submittedDelta: "+94 vs prior month",
    resolutionRate: 88,
    firstResponse: "2h 32m",
    avgResolution: "1d 7h",
    slaMet: 90,
    usageTrend: [
      { label: "W1", value: 7840 },
      { label: "W2", value: 8120 },
      { label: "W3", value: 8390 },
      { label: "W4", value: 8214 },
    ],
    requestTrend: [
      { label: "W1", submitted: 421, resolved: 388 },
      { label: "W2", submitted: 447, resolved: 421 },
      { label: "W3", submitted: 482, resolved: 455 },
      { label: "W4", submitted: 412, resolved: 438 },
    ],
    moduleUsage: modules(33, 24, 23, 12, 8),
    newOpportunities: 31,
    newApplications: 702,
    applicationStages: [
      { label: "Under review", value: 318, color: "bg-brand-500" },
      { label: "Shortlisted", value: 164, color: "bg-sky-500" },
      { label: "Accepted", value: 92, color: "bg-emerald-500" },
      { label: "Declined", value: 128, color: "bg-slate-300" },
    ],
    opportunityTypes: [
      { name: "Internships", count: 13 },
      { name: "Jobs", count: 10 },
      { name: "Scholarships", count: 4 },
      { name: "Training", count: 4 },
    ],
  },
  semester: {
    label: "Spring semester",
    activeUsers: 11604,
    activeDelta: "+7.9% vs last semester",
    submitted: 5246,
    submittedDelta: "+412 vs last semester",
    resolutionRate: 86,
    firstResponse: "2h 48m",
    avgResolution: "1d 9h",
    slaMet: 88,
    usageTrend: [
      { label: "Jan", value: 7420 },
      { label: "Feb", value: 8630 },
      { label: "Mar", value: 9480 },
      { label: "Apr", value: 10120 },
      { label: "May", value: 10936 },
      { label: "Jun", value: 8214 },
    ],
    requestTrend: [
      { label: "Jan", submitted: 702, resolved: 640 },
      { label: "Feb", submitted: 884, resolved: 801 },
      { label: "Mar", submitted: 1012, resolved: 931 },
      { label: "Apr", submitted: 988, resolved: 960 },
      { label: "May", submitted: 1130, resolved: 1076 },
      { label: "Jun", submitted: 530, resolved: 126 },
    ],
    moduleUsage: modules(32, 25, 22, 13, 8),
    newOpportunities: 148,
    newApplications: 2316,
    applicationStages: [
      { label: "Under review", value: 842, color: "bg-brand-500" },
      { label: "Shortlisted", value: 391, color: "bg-sky-500" },
      { label: "Accepted", value: 287, color: "bg-emerald-500" },
      { label: "Declined", value: 796, color: "bg-slate-300" },
    ],
    opportunityTypes: [
      { name: "Internships", count: 54 },
      { name: "Jobs", count: 41 },
      { name: "Scholarships", count: 27 },
      { name: "Training", count: 26 },
    ],
  },
};

/* ---------- notifications ---------- */

export type SuperNotificationCategory = "platform" | "activity" | "accounts" | "announcements";

export const superNotificationConfig: NotificationConfig<SuperNotificationCategory> = {
  categories: {
    platform: { icon: Activity, tint: "bg-red-50 text-red-600", label: "Platform event", filterLabel: "Platform" },
    activity: { icon: UserCog, tint: "bg-teal-50 text-teal-700", label: "Admin activity", filterLabel: "Activity" },
    accounts: { icon: KeyRound, tint: "bg-brand-50 text-brand-700", label: "Account & permission change", filterLabel: "Accounts" },
    announcements: { icon: Megaphone, tint: "bg-amber-50 text-amber-700", label: "System announcement", filterLabel: "Announcements" },
  },
  sampleFilter: "accounts",
  emptyText:
    "Platform events, administrative activity, account and permission changes, and system announcements will appear here.",
};

export const initialSuperNotifications: AppNotification<SuperNotificationCategory>[] = [
  { id: "n1", category: "platform", title: "Repeated failed sign-ins detected", body: "41 failed attempts across 3 administrator accounts in the last hour. Accounts remain active.", time: "9m ago", group: "Today", read: false },
  { id: "n2", category: "accounts", title: "Permission granted by Salma Jaber", body: "Tamer Zayed now has Assign requests for Admissions.", time: "14m ago", group: "Today", read: false },
  { id: "n3", category: "activity", title: "Admin reassigned 6 requests", body: "Nadia Farouk moved 6 requests from Fadi Odeh (on leave) to Yazan Mahmoud.", time: "1h ago", group: "Today", read: false },
  { id: "n4", category: "platform", title: "Registrar on-time rate dropped to 82%", body: "Below the 90% target for the second week in a row.", time: "4h ago", group: "Today", read: true },
  { id: "n5", category: "accounts", title: "Account deactivated", body: "Adam Hamdan (20230667) was deactivated after a confirmed leave of absence.", time: "Yesterday", group: "Yesterday", read: true },
  { id: "n6", category: "announcements", title: "Maintenance window scheduled", body: "UniBridge will be read-only on Friday 1:00–2:30 AM for a database upgrade.", time: "Yesterday", group: "Yesterday", read: true },
  { id: "n7", category: "accounts", title: "2 invitations still pending", body: "Dana Rimawi and Tamer Zayed haven’t activated their accounts yet.", time: "Yesterday", group: "Yesterday", read: false },
  { id: "n8", category: "activity", title: "Weekly administrator summary", body: "4 administrators performed 148 actions last week. Registrar led with 31.", time: "Mon", group: "Earlier", read: true },
  { id: "n9", category: "announcements", title: "Spring registration opens Sunday", body: "Announcement delivered to 11,842 students and 486 professors.", time: "Sun", group: "Earlier", read: true },
];

/* ---------- security ---------- */

export const sessions = [
  { id: "s1", device: "iPhone 15 · UniBridge app", place: "Amman, Jordan", when: "Active now", current: true },
  { id: "s2", device: "MacBook Pro · Safari", place: "Amman, Jordan", when: "2 h ago", current: false },
  { id: "s3", device: "Windows PC · Chrome", place: "Zarqa, Jordan", when: "Yesterday, 4:12 PM", current: false },
];

export const superOnlyCapabilities = [
  "Create, deactivate and reactivate any account",
  "Assign and change user roles",
  "Grant administrative scope and permissions",
  "Create and edit departments",
  "Platform-wide reports and configuration",
  "Security and authentication policy",
];
