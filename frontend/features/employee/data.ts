import { ClipboardPlus, MessageSquareText, Siren } from "@/components/icons";
import leakPhoto from "@/assets/images/attachment-ceiling-leak.jpg";
import type { AppNotification, NotificationConfig } from "@/components/NotificationsScreen";
import type { ServiceRequest, TimelineEntry } from "@/services/mock/requests";

export * from "@/services/mock/requests";

export const employee = {
  firstName: "Yazan",
  name: "Yazan Mahmoud",
  staffId: "30087214",
  email: "y.mahmoud@unibridge.edu",
  title: "Facilities Services Officer",
  department: "Facilities & Campus Services",
  unit: "Maintenance & Housing Support",
  supervisor: "Eng. Samer Qasem",
  location: "Facilities Office, Building F",
  shift: "Sun–Thu · 8:00 AM – 4:00 PM",
  joined: "Since 2019",
  categories: [
    "Housing maintenance",
    "Plumbing",
    "Electrical",
    "Air conditioning",
    "Classroom equipment",
    "Accessibility",
  ],
  coverage: ["Al-Noor Residence", "Building C", "Building E", "Central Library"],
};

export type EmployeeProfile = { phone: string; extension: string; certifications: string[] };

export const initialEmployeeProfile: EmployeeProfile = {
  phone: "+962 79 812 3360",
  extension: "2215",
  certifications: ["HVAC Technician Level 2", "Electrical Safety", "First Aid"],
};

/* ---------- requests ---------- */

const assign = (at: string): TimelineEntry => ({
  id: `as-${at}`,
  at,
  title: "Assigned to you",
  body: "Routed by Facilities & Campus Services",
  by: "UniBridge",
  tone: "assign",
});

export const initialRequests: ServiceRequest[] = [
  {
    id: "SR-2061",
    kind: "service",
    title: "Water leaking from bathroom ceiling",
    category: "Plumbing",
    location: "Al-Noor Residence · Block D · Room 108",
    submitted: "Today, 7:52 AM",
    submittedShort: "Today, 7:52 AM",
    age: 38,
    priority: "urgent",
    status: "pending",
    requester: { name: "Omar Saleh", id: "20234418", program: "General Program · CS · Year 3" },
    description:
      "Water has been dripping from the bathroom ceiling since early this morning, right next to the light fixture. The stain is getting bigger and there’s a puddle on the floor. I turned off the bathroom light to be safe.",
    attachments: [
      { name: "ceiling_leak.jpg", kind: "image", size: "1.8 MB", src: leakPhoto },
      { name: "floor_puddle.jpg", kind: "image", size: "1.2 MB" },
    ],
    attention: "Respond within 22 min",
    timeline: [
      {
        id: "t1",
        at: "Today, 7:52 AM",
        title: "Request submitted",
        by: "Omar Saleh",
        tone: "submit",
      },
      assign("Today, 7:53 AM"),
    ],
  },
  {
    id: "CMP-0327",
    kind: "complaint",
    title: "No hot water in Block D for three days",
    category: "Plumbing",
    location: "Al-Noor Residence · Block D",
    submitted: "Sun 23 Nov, 6:20 PM",
    submittedShort: "Yesterday",
    age: 860,
    priority: "urgent",
    status: "pending",
    requester: { name: "Sara Khoury", id: "20221093", program: "General Program · CS · Year 4" },
    description:
      "Residents on all floors of Block D have had no hot water since Friday. We reported it at the front desk twice but nothing changed. Several students have exams this week and this is affecting all of us.",
    attachments: [{ name: "resident_signatures.pdf", kind: "pdf", size: "240 KB" }],
    attention: "Overdue by 2 h",
    timeline: [
      {
        id: "t1",
        at: "Sun 23 Nov, 6:20 PM",
        title: "Complaint submitted",
        by: "Sara Khoury",
        tone: "submit",
      },
      assign("Sun 23 Nov, 6:24 PM"),
    ],
  },
  {
    id: "CMP-0321",
    kind: "complaint",
    title: "Elevator in Engineering Building still out of service",
    category: "Accessibility",
    location: "Building E · Main elevator",
    submitted: "Fri 21 Nov, 10:05 AM",
    submittedShort: "21 Nov",
    age: 4300,
    priority: "high",
    status: "in_progress",
    requester: { name: "Hamza Odeh", id: "20230756", program: "Credit Program · Cybersecurity" },
    description:
      "I use a wheelchair and the only elevator in Building E has been out of service for a week. My labs are on the third floor and I’ve missed two sessions. Please share when it will be fixed.",
    attachments: [],
    attention: "Open 3 days · accessibility",
    timeline: [
      {
        id: "t1",
        at: "Fri 21 Nov, 10:05 AM",
        title: "Complaint submitted",
        by: "Hamza Odeh",
        tone: "submit",
      },
      assign("Fri 21 Nov, 10:12 AM"),
      {
        id: "t3",
        at: "Fri 21 Nov, 1:40 PM",
        title: "Status changed to In progress",
        body: "Contacted the elevator contractor. Replacement part ordered, expected Tuesday.",
        by: "You",
        tone: "status",
      },
    ],
  },
  {
    id: "SR-2048",
    kind: "service",
    title: "Air conditioning not cooling",
    category: "Air conditioning",
    location: "Al-Noor Residence · Block B · Room 214",
    submitted: "Sat 22 Nov, 9:14 PM",
    submittedShort: "22 Nov",
    age: 2100,
    priority: "high",
    status: "in_progress",
    requester: { name: "Layla Haddad", id: "20231457", program: "General Program · CS · Year 3" },
    description:
      "The AC unit turns on but only blows warm air. The display shows error code E4. It’s been like this for two days and the room gets very hot in the afternoon.",
    attachments: [{ name: "ac_display_E4.jpg", kind: "image", size: "980 KB" }],
    timeline: [
      {
        id: "t1",
        at: "Sat 22 Nov, 9:14 PM",
        title: "Request submitted",
        by: "Layla Haddad",
        tone: "submit",
      },
      assign("Sat 22 Nov, 9:20 PM"),
      {
        id: "t3",
        at: "Today, 8:05 AM",
        title: "Status changed to In progress",
        body: "Technician scheduled for today between 11 AM and 1 PM.",
        by: "You",
        tone: "status",
      },
    ],
  },
  {
    id: "SR-2057",
    kind: "service",
    title: "Projector not turning on in lecture room",
    category: "Classroom equipment",
    location: "Building C · Room C-105",
    submitted: "Sun 23 Nov, 11:30 AM",
    submittedShort: "Yesterday",
    age: 1250,
    priority: "medium",
    status: "in_progress",
    requester: { name: "Yousef Nasser", id: "20232210", program: "Class representative · CS 341" },
    description:
      "The ceiling projector in C-105 doesn’t power on. The class uses it for Database Systems on Tuesday at 9 AM.",
    attachments: [],
    timeline: [
      {
        id: "t1",
        at: "Sun 23 Nov, 11:30 AM",
        title: "Request submitted",
        by: "Yousef Nasser",
        tone: "submit",
      },
      assign("Sun 23 Nov, 11:31 AM"),
      {
        id: "t3",
        at: "Sun 23 Nov, 2:10 PM",
        title: "Status changed to In progress",
        body: "Replacement lamp requested from AV store.",
        by: "You",
        tone: "status",
      },
    ],
  },
  {
    id: "SR-2055",
    kind: "service",
    title: "Power sockets not working at study desks",
    category: "Electrical",
    location: "Central Library · 2nd floor, east wing",
    submitted: "Sun 23 Nov, 9:02 AM",
    submittedShort: "Yesterday",
    age: 1400,
    priority: "medium",
    status: "pending",
    requester: { name: "Noor Barakat", id: "20240388", program: "Credit Program · Artificial Intelligence" },
    description:
      "None of the sockets on desks 14–22 work. Many students need to charge laptops while studying for finals.",
    attachments: [{ name: "desk_sockets.jpg", kind: "image", size: "1.4 MB" }],
    timeline: [
      {
        id: "t1",
        at: "Sun 23 Nov, 9:02 AM",
        title: "Request submitted",
        by: "Noor Barakat",
        tone: "submit",
      },
      assign("Sun 23 Nov, 9:05 AM"),
    ],
  },
  {
    id: "SR-2050",
    kind: "service",
    title: "Window latch broken, window won’t close",
    category: "Housing maintenance",
    location: "Al-Noor Residence · Block A · Room 305",
    submitted: "Thu 20 Nov, 4:45 PM",
    submittedShort: "20 Nov",
    age: 5800,
    priority: "low",
    status: "pending",
    requester: { name: "Dana Hijazi", id: "20231874", program: "General Program · IT · Year 3" },
    description:
      "The latch on the bedroom window is broken so it doesn’t close fully. It’s fine during the day but cold at night.",
    attachments: [],
    timeline: [
      {
        id: "t1",
        at: "Thu 20 Nov, 4:45 PM",
        title: "Request submitted",
        by: "Dana Hijazi",
        tone: "submit",
      },
      assign("Thu 20 Nov, 4:50 PM"),
    ],
  },
  {
    id: "SR-2043",
    kind: "service",
    title: "Broken desk chair in Data Lab",
    category: "Classroom equipment",
    location: "Building C · Data Lab C-301",
    submitted: "Tue 18 Nov, 1:15 PM",
    submittedShort: "18 Nov",
    age: 8600,
    priority: "low",
    status: "resolved",
    requester: { name: "Rami Azzam", id: "20220541", program: "General Program · CS · Year 4" },
    description:
      "One of the lab chairs at station 6 has a broken backrest and isn’t safe to sit on.",
    attachments: [],
    timeline: [
      {
        id: "t1",
        at: "Tue 18 Nov, 1:15 PM",
        title: "Request submitted",
        by: "Rami Azzam",
        tone: "submit",
      },
      assign("Tue 18 Nov, 1:16 PM"),
      {
        id: "t3",
        at: "Wed 19 Nov, 10:30 AM",
        title: "Resolved",
        body: "Chair replaced with a new one from storage. Broken chair removed for repair.",
        by: "You",
        tone: "resolve",
      },
    ],
  },
  {
    id: "SR-2039",
    kind: "service",
    title: "Flickering lights in Lecture Hall A2",
    category: "Electrical",
    location: "Building A · Lecture Hall A2",
    submitted: "Mon 17 Nov, 9:40 AM",
    submittedShort: "17 Nov",
    age: 9900,
    priority: "medium",
    status: "resolved",
    requester: { name: "Lina Darwish", id: "20230119", program: "General Program · Year 2" },
    description:
      "Two rows of ceiling lights flicker constantly during lectures, which makes it hard to focus and causes headaches.",
    attachments: [],
    timeline: [
      {
        id: "t1",
        at: "Mon 17 Nov, 9:40 AM",
        title: "Request submitted",
        by: "Lina Darwish",
        tone: "submit",
      },
      assign("Mon 17 Nov, 9:42 AM"),
      {
        id: "t3",
        at: "Mon 17 Nov, 3:15 PM",
        title: "Resolved",
        body: "Replaced two faulty ballasts and four tubes. Tested all rows.",
        by: "You",
        tone: "resolve",
      },
    ],
  },
  {
    id: "CMP-0309",
    kind: "complaint",
    title: "Restrooms on Engineering 1st floor not cleaned",
    category: "Housing maintenance",
    location: "Building E · 1st floor",
    submitted: "Sat 15 Nov, 12:10 PM",
    submittedShort: "15 Nov",
    age: 12500,
    priority: "medium",
    status: "resolved",
    requester: {
      name: "Tariq Mansour",
      id: "20221766",
      program: "Credit Program · Cybersecurity",
    },
    description:
      "The restrooms haven’t been cleaned for two days and there’s no soap or paper towels.",
    attachments: [],
    timeline: [
      {
        id: "t1",
        at: "Sat 15 Nov, 12:10 PM",
        title: "Complaint submitted",
        by: "Tariq Mansour",
        tone: "submit",
      },
      assign("Sat 15 Nov, 12:15 PM"),
      {
        id: "t3",
        at: "Sat 15 Nov, 2:00 PM",
        title: "Resolved",
        body: "Cleaning crew dispatched and supplies restocked. Added the floor to the daily checklist.",
        by: "You",
        tone: "resolve",
      },
    ],
  },
];

/** Request that was reassigned away, used for the "no access" state. */
export const reassignedRequest = {
  id: "SR-2052",
  title: "Leaking radiator valve",
  newOwner: "HVAC Team · Building Services",
};

/* ---------- notifications ---------- */

export type EmpNotificationCategory = "assigned" | "update" | "attention";

export const employeeNotificationConfig: NotificationConfig<EmpNotificationCategory> = {
  categories: {
    assigned: {
      icon: ClipboardPlus,
      tint: "bg-brand-50 text-brand-700",
      label: "Newly assigned",
      filterLabel: "Assigned",
    },
    update: {
      icon: MessageSquareText,
      tint: "bg-teal-50 text-teal-700",
      label: "Request update",
      filterLabel: "Updates",
    },
    attention: {
      icon: Siren,
      tint: "bg-red-50 text-red-600",
      label: "Needs attention",
      filterLabel: "Attention",
    },
  },
  sampleFilter: "attention",
  emptyText: "New assignments, request updates, and urgent alerts will appear here.",
};

export const initialEmployeeNotifications: AppNotification<EmpNotificationCategory>[] = [
  {
    id: "e1",
    category: "assigned",
    title: "New urgent request: SR-2061",
    body: "Water leaking from bathroom ceiling · Al-Noor Residence, Block D, Room 108.",
    time: "38m ago",
    group: "Today",
    read: false,
  },
  {
    id: "e2",
    category: "attention",
    title: "CMP-0327 is overdue",
    body: "No hot water in Block D. The response deadline passed 2 hours ago.",
    time: "1h ago",
    group: "Today",
    read: false,
  },
  {
    id: "e3",
    category: "update",
    title: "Layla Haddad replied on SR-2048",
    body: "“I’ll be in my room between 11 and 1. Thank you!”",
    time: "2h ago",
    group: "Today",
    read: false,
  },
  {
    id: "e4",
    category: "attention",
    title: "CMP-0321 open for 3 days",
    body: "Accessibility complaint in Building E. Share an update with the student.",
    time: "3h ago",
    group: "Today",
    read: true,
  },
  {
    id: "e5",
    category: "assigned",
    title: "New request: SR-2057",
    body: "Projector not turning on · Building C, Room C-105.",
    time: "Yesterday, 11:31 AM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "e6",
    category: "assigned",
    title: "New request: SR-2055",
    body: "Power sockets not working · Central Library, 2nd floor.",
    time: "Yesterday, 9:05 AM",
    group: "Yesterday",
    read: false,
  },
  {
    id: "e7",
    category: "update",
    title: "SR-2052 was reassigned",
    body: "Moved to HVAC Team · Building Services by your supervisor.",
    time: "21 Nov",
    group: "Earlier",
    read: true,
  },
  {
    id: "e8",
    category: "update",
    title: "Rami Azzam rated SR-2043",
    body: "5 of 5 · “Fixed the next morning, thanks!”",
    time: "19 Nov",
    group: "Earlier",
    read: true,
  },
];
