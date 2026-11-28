import { BookOpenCheck, Ellipsis, FileText, Monitor, Wrench, type LucideIcon } from "@/components/icons";
import type { Attachment, RequestStatus } from "@/services/mock/requests";

export type { RequestStatus, Attachment };

export type CategoryId = "academic" | "administrative" | "technical" | "facilities" | "other";

export type Category = {
  id: CategoryId;
  label: string;
  /** One line explaining what belongs here. */
  blurb: string;
  examples: string;
  icon: LucideIcon;
  tint: string;
  bar: string;
};

export const categories: Category[] = [
  {
    id: "academic",
    label: "Academic Issues",
    blurb: "Grades, courses, exams, and instructors",
    examples: "Grade discrepancy, course registration, exam schedule clash",
    icon: BookOpenCheck,
    tint: "bg-brand-50 text-brand-700",
    bar: "bg-brand-500",
  },
  {
    id: "administrative",
    label: "Administrative Issues",
    blurb: "Documents, records, fees, and student ID",
    examples: "Transcript, enrollment letter, ID card, fee statement",
    icon: FileText,
    tint: "bg-violet-50 text-violet-700",
    bar: "bg-violet-500",
  },
  {
    id: "technical",
    label: "Technical Issues",
    blurb: "Accounts, Wi-Fi, portals, and lab software",
    examples: "Login problems, Wi-Fi drops, software licenses",
    icon: Monitor,
    tint: "bg-sky-50 text-sky-700",
    bar: "bg-sky-500",
  },
  {
    id: "facilities",
    label: "Facilities & Maintenance",
    blurb: "Housing, classrooms, and campus buildings",
    examples: "Air conditioning, leaks, broken furniture, lighting",
    icon: Wrench,
    tint: "bg-teal-50 text-teal-700",
    bar: "bg-teal-500",
  },
  {
    id: "other",
    label: "Other",
    blurb: "Anything that doesn’t fit the categories above",
    examples: "Dining, transport, safety, general feedback",
    icon: Ellipsis,
    tint: "bg-slate-100 text-slate-600",
    bar: "bg-slate-400",
  },
];

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c])) as Record<
  CategoryId,
  Category
>;

export type StatusStep = { status: RequestStatus; at: string; note?: string };

export type StudentRequest = {
  id: string;
  title: string;
  description: string;
  category: CategoryId;
  /** e.g. "Sat 22 Nov 2025 · 9:14 PM" */
  submitted: string;
  /** e.g. "22 Nov" */
  submittedShort: string;
  /** Minutes since submission; used to order most recent first. */
  age: number;
  status: RequestStatus;
  /** Present once the request has been routed to a department. */
  department?: string;
  response?: {
    from: string;
    role: string;
    at: string;
    text: string;
    kind: "update" | "resolution";
  };
  attachments: Attachment[];
  /** One entry for each status the request has reached, in order. */
  steps: StatusStep[];
};

export const isActive = (r: StudentRequest) => r.status !== "resolved";

export const initialStudentRequests: StudentRequest[] = [
  {
    id: "SR-2066",
    title: "Can’t log in to the course portal",
    description:
      "Since this morning the course portal says “Invalid credentials” even though my password works for email and the library. I have a lab submission due tomorrow night and can’t open the assignment page.",
    category: "technical",
    submitted: "Today · 8:40 AM",
    submittedShort: "Today",
    age: 95,
    status: "pending",
    attachments: [{ name: "portal_login_error.png", kind: "image", size: "310 KB" }],
    steps: [
      {
        status: "pending",
        at: "Today · 8:40 AM",
        note: "Request received and queued for routing.",
      },
    ],
  },
  {
    id: "SR-2062",
    title: "Official transcript for scholarship application",
    description:
      "I need a sealed English transcript with the Dean’s Honor List note for the DAAD scholarship. The submission deadline is 5 December and it must be collected in person or sent directly to the scholarship office.",
    category: "administrative",
    submitted: "Sun 23 Nov · 3:10 PM",
    submittedShort: "23 Nov",
    age: 1170,
    status: "pending",
    department: "Registrar’s Office",
    attachments: [{ name: "scholarship_call.pdf", kind: "pdf", size: "420 KB" }],
    steps: [
      {
        status: "pending",
        at: "Sun 23 Nov · 3:15 PM",
        note: "Routed to the Registrar’s Office. Waiting for a staff member to pick it up.",
      },
    ],
  },
  {
    id: "SR-2048",
    title: "Air conditioning not cooling in my room",
    description:
      "The AC unit turns on but only blows warm air. The display shows error code E4. It’s been like this for two days and the room gets very hot in the afternoon. Al-Noor Residence, Block B, Room 214.",
    category: "facilities",
    submitted: "Sat 22 Nov · 9:14 PM",
    submittedShort: "22 Nov",
    age: 2100,
    status: "in_progress",
    department: "Facilities & Campus Services",
    response: {
      from: "Yazan Mahmoud",
      role: "Facilities Services Officer",
      at: "Today · 8:05 AM",
      kind: "update",
      text: "A technician is scheduled today between 11 AM and 1 PM. Please make sure someone can let them in, or leave your key at the Block B front desk.",
    },
    attachments: [{ name: "ac_display_E4.jpg", kind: "image", size: "980 KB" }],
    steps: [
      { status: "pending", at: "Sat 22 Nov · 9:14 PM", note: "Request received." },
      {
        status: "in_progress",
        at: "Today · 8:05 AM",
        note: "Assigned to Facilities & Campus Services. Technician visit scheduled.",
      },
    ],
  },
  {
    id: "CMP-0329",
    title: "MATH 220 Quiz 3 graded incorrectly",
    description:
      "Question 4 on Quiz 3 was marked wrong, but my answer matches the solution posted by the instructor (λ = 3 with multiplicity 2). I lost 4 points, which moved my quiz grade from 18/20 to 14/20. I’d like the paper reviewed.",
    category: "academic",
    submitted: "Thu 20 Nov · 1:25 PM",
    submittedShort: "20 Nov",
    age: 5200,
    status: "in_progress",
    department: "Academic Affairs",
    response: {
      from: "Rania Aboud",
      role: "Academic Affairs Coordinator",
      at: "Fri 21 Nov · 10:30 AM",
      kind: "update",
      text: "We have asked the course instructor to re-grade your Quiz 3 paper. You will hear back within 3 working days. No action is needed from you.",
    },
    attachments: [
      { name: "quiz3_question4.jpg", kind: "image", size: "1.4 MB" },
      { name: "posted_solution.pdf", kind: "pdf", size: "96 KB" },
    ],
    steps: [
      { status: "pending", at: "Thu 20 Nov · 1:25 PM", note: "Complaint received." },
      {
        status: "in_progress",
        at: "Fri 21 Nov · 10:30 AM",
        note: "Under review by Academic Affairs and the course instructor.",
      },
    ],
  },
  {
    id: "CMP-0312",
    title: "Cafeteria card payments keep failing",
    description:
      "Card payments at the main cafeteria have failed three times this week, and I had to pay cash. The balance on my student card is still correct in the app.",
    category: "other",
    submitted: "Wed 19 Nov · 12:40 PM",
    submittedShort: "19 Nov",
    age: 7300,
    status: "resolved",
    department: "Student Affairs",
    response: {
      from: "Hala Mansour",
      role: "Student Affairs Officer",
      at: "Sun 23 Nov · 11:15 AM",
      kind: "resolution",
      text: "The card reader firmware was updated by the vendor and payments were tested successfully. If you still see a failed payment, reply with the date and time so we can trace it.",
    },
    attachments: [],
    steps: [
      { status: "pending", at: "Wed 19 Nov · 12:40 PM", note: "Complaint received." },
      { status: "in_progress", at: "Wed 19 Nov · 12:50 PM", note: "Assigned to Student Affairs." },
      { status: "resolved", at: "Sun 23 Nov · 11:15 AM", note: "Issue fixed and verified." },
    ],
  },
  {
    id: "SR-2031",
    title: "MATLAB license expired on lab computers",
    description:
      "All PCs in Lab E-204 show “License expired” when starting MATLAB. I need it for the CS 365 numerical methods assignment.",
    category: "technical",
    submitted: "Wed 12 Nov · 9:05 AM",
    submittedShort: "12 Nov",
    age: 17000,
    status: "resolved",
    department: "IT Services",
    response: {
      from: "Lina Zoubi",
      role: "IT Support Specialist",
      at: "Wed 12 Nov · 2:20 PM",
      kind: "resolution",
      text: "The campus license was renewed and activated on all lab machines. Restart MATLAB once to pick up the new license.",
    },
    attachments: [],
    steps: [
      { status: "pending", at: "Wed 12 Nov · 9:05 AM", note: "Request received." },
      { status: "in_progress", at: "Wed 12 Nov · 9:30 AM", note: "Assigned to IT Services." },
      {
        status: "resolved",
        at: "Wed 12 Nov · 2:20 PM",
        note: "License renewed on all lab machines.",
      },
    ],
  },
  {
    id: "SR-2017",
    title: "Replacement for lost student ID card",
    description:
      "I lost my student ID card last week and need a replacement for building access and library borrowing. I have already reported it lost through the app.",
    category: "administrative",
    submitted: "Mon 3 Nov · 11:00 AM",
    submittedShort: "3 Nov",
    age: 30000,
    status: "resolved",
    department: "Student Affairs",
    response: {
      from: "Hala Mansour",
      role: "Student Affairs Officer",
      at: "Wed 5 Nov · 1:45 PM",
      kind: "resolution",
      text: "Your new ID card is ready for pickup at the Student Affairs desk, Building S, Sun–Thu 9 AM–3 PM. Bring a photo ID and the 5 JD replacement fee.",
    },
    attachments: [],
    steps: [
      { status: "pending", at: "Mon 3 Nov · 11:00 AM", note: "Request received." },
      { status: "in_progress", at: "Mon 3 Nov · 11:40 AM", note: "Card being printed." },
      { status: "resolved", at: "Wed 5 Nov · 1:45 PM", note: "Ready for pickup." },
    ],
  },
  {
    id: "CMP-0288",
    title: "Broken chairs in Lab E-204",
    description:
      "At least six chairs in Lab E-204 have broken backrests or loose wheels. Two students nearly fell during last week’s lab session.",
    category: "facilities",
    submitted: "Wed 29 Oct · 4:10 PM",
    submittedShort: "29 Oct",
    age: 36000,
    status: "resolved",
    department: "Facilities & Campus Services",
    response: {
      from: "Yazan Mahmoud",
      role: "Facilities Services Officer",
      at: "Mon 3 Nov · 9:50 AM",
      kind: "resolution",
      text: "Eight damaged chairs were removed and replaced with new ones. Thank you for flagging this.",
    },
    attachments: [],
    steps: [
      { status: "pending", at: "Wed 29 Oct · 4:10 PM", note: "Complaint received." },
      {
        status: "in_progress",
        at: "Thu 30 Oct · 8:15 AM",
        note: "Assigned to Facilities & Campus Services.",
      },
      { status: "resolved", at: "Mon 3 Nov · 9:50 AM", note: "Chairs replaced." },
    ],
  },
];

/** Sequential reference IDs for new submissions (the highest seeded ID is SR-2066). */
export function nextRequestId(existing: StudentRequest[]) {
  const max = existing.reduce((n, r) => {
    const m = /^SR-(\d+)$/.exec(r.id);
    return m ? Math.max(n, Number(m[1])) : n;
  }, 2066);
  return `SR-${max + 1}`;
}

export function formatSize(bytes: number) {
  return bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Sample work-in-progress shown by the validation/attached review presets. */
export const sampleAttachments: Attachment[] = [
  { name: "water_stain_ceiling.jpg", kind: "image", size: "1.6 MB" },
  { name: "email_from_instructor.pdf", kind: "pdf", size: "212 KB" },
];

function nowLabel() {
  return new Date()
    .toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    .replace(/\u202f/g, " ");
}

export type NewRequestInput = {
  title: string;
  description: string;
  category: CategoryId;
  attachments: Attachment[];
};

/** A freshly submitted request always starts as Pending with no department or response. */
export function buildRequest(input: NewRequestInput, id: string): StudentRequest {
  const at = `Today · ${nowLabel()}`;
  return {
    id,
    ...input,
    submitted: at,
    submittedShort: "Today",
    age: 0,
    status: "pending",
    steps: [{ status: "pending", at, note: "Request received and queued for routing." }],
  };
}

export const sampleSubmitted: NewRequestInput = {
  title: "Water stain spreading on ceiling of Lab E-204",
  description:
    "A brown water stain has appeared above the projector screen in Lab E-204 and it has doubled in size since last Tuesday. Water drips onto the front desk when it rains. Please inspect it before it affects the electrical equipment.",
  category: "facilities",
  attachments: sampleAttachments,
};
