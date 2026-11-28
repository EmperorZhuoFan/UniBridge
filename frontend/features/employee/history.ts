import type { ServiceRequest, TimelineEntry } from "@/services/mock/requests";

/** Resolution details for resolved requests already seeded in `initialRequests`. */
const seededMeta: Record<
  string,
  Pick<ServiceRequest, "resolvedShort" | "resolvedAge" | "resolutionTime">
> = {
  "SR-2043": { resolvedShort: "19 Nov", resolvedAge: 8590, resolutionTime: "21 h 15 min" },
  "SR-2039": { resolvedShort: "17 Nov", resolvedAge: 9745, resolutionTime: "5 h 35 min" },
  "CMP-0309": { resolvedShort: "15 Nov", resolvedAge: 12700, resolutionTime: "1 h 50 min" },
};

export const withResolutionMeta = (list: ServiceRequest[]) =>
  list.map((r) => (seededMeta[r.id] ? { ...r, ...seededMeta[r.id] } : r));

/** "21 h 15 min" style duration from minutes. */
export function formatDuration(mins: number) {
  if (mins < 60) return `${Math.max(1, Math.round(mins))} min`;
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = Math.round(mins % 60);
  if (d) return h ? `${d} d ${h} h` : `${d} d`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const assign = (at: string): TimelineEntry => ({
  id: `as-${at}`,
  at,
  title: "Assigned to you",
  body: "Routed by Facilities & Campus Services",
  by: "UniBridge",
  tone: "assign",
});

function done(
  base: Omit<ServiceRequest, "status" | "attachments" | "timeline" | "kind"> & {
    kind?: ServiceRequest["kind"];
    assignedAt: string;
    resolvedAt: string;
    note: string;
    midpoint?: { at: string; body: string };
  },
): ServiceRequest {
  const { assignedAt, resolvedAt, note, midpoint, kind = "service", ...rest } = base;
  const complaint = kind === "complaint";
  return {
    ...rest,
    kind,
    status: "resolved",
    attachments: [],
    timeline: [
      {
        id: "t1",
        at: rest.submitted,
        title: complaint ? "Complaint submitted" : "Request submitted",
        by: rest.requester.name,
        tone: "submit",
      },
      assign(assignedAt),
      ...(midpoint
        ? [
            {
              id: "t2",
              at: midpoint.at,
              title: "Status changed to In progress",
              body: midpoint.body,
              by: "You",
              tone: "status" as const,
            },
          ]
        : []),
      { id: "t9", at: resolvedAt, title: "Resolved", body: note, by: "You", tone: "resolve" },
    ],
  };
}

/** Older requests this employee has already resolved. */
export const historyRequests: ServiceRequest[] = [
  done({
    id: "CMP-0301",
    kind: "complaint",
    title: "Loud air handler outside Library reading room",
    category: "Air conditioning",
    location: "Central Library · Reading room, ground floor",
    submitted: "Tue 11 Nov, 2:40 PM",
    submittedShort: "11 Nov",
    age: 18000,
    priority: "medium",
    requester: { name: "Hiba Sweis", id: "20230931", program: "General Program · Year 2" },
    description:
      "A constant rattling noise comes from the air handler beside the reading room. It’s impossible to concentrate during study hours.",
    assignedAt: "Tue 11 Nov, 2:45 PM",
    midpoint: {
      at: "Wed 12 Nov, 9:00 AM",
      body: "Inspected the unit. A loose fan bracket is the cause.",
    },
    resolvedAt: "Mon 17 Nov, 11:00 AM",
    note: "Tightened and replaced the fan bracket, then balanced the fan. Noise level back to normal.",
    resolvedShort: "17 Nov",
    resolvedAge: 9990,
    resolutionTime: "5 d 20 h",
  }),
  done({
    id: "SR-2036",
    title: "Clogged sink in Block C kitchenette",
    category: "Plumbing",
    location: "Al-Noor Residence · Block C · 2nd floor kitchenette",
    submitted: "Fri 14 Nov, 8:20 AM",
    submittedShort: "14 Nov",
    age: 14600,
    priority: "medium",
    requester: { name: "Salma Rizk", id: "20231207", program: "General Program · Year 2" },
    description:
      "The kitchenette sink drains very slowly and smells. Residents on the floor share it, so it’s getting worse every day.",
    assignedAt: "Fri 14 Nov, 8:24 AM",
    resolvedAt: "Fri 14 Nov, 1:05 PM",
    note: "Cleared the trap and flushed the line. Drain runs freely now. Asked residents to use the strainer.",
    resolvedShort: "14 Nov",
    resolvedAge: 14195,
    resolutionTime: "4 h 45 min",
  }),
  done({
    id: "SR-2030",
    title: "Entrance door sensor not opening for wheelchair access",
    category: "Accessibility",
    location: "Building E · Main entrance",
    submitted: "Wed 12 Nov, 11:00 AM",
    submittedShort: "12 Nov",
    age: 17000,
    priority: "high",
    requester: {
      name: "Mahmoud Qasem",
      id: "20222845",
      program: "Credit Program · Artificial Intelligence",
    },
    description:
      "The automatic door at the Building E entrance often doesn’t detect me. I have to wait for someone to open it manually.",
    assignedAt: "Wed 12 Nov, 11:03 AM",
    midpoint: {
      at: "Wed 12 Nov, 2:30 PM",
      body: "Door manually secured open. Replacement sensor ordered.",
    },
    resolvedAt: "Thu 13 Nov, 9:30 AM",
    note: "Replaced the motion sensor and recalibrated detection height for wheelchair users. Tested five times.",
    resolvedShort: "13 Nov",
    resolvedAge: 15850,
    resolutionTime: "22 h 30 min",
  }),
  done({
    id: "SR-2024",
    title: "Dorm door lock jammed, can’t enter room",
    category: "Housing maintenance",
    location: "Al-Noor Residence · Block A · Room 112",
    submitted: "Mon 10 Nov, 10:15 PM",
    submittedShort: "10 Nov",
    age: 19400,
    priority: "urgent",
    requester: { name: "Ibrahim Nimer", id: "20240566", program: "General Program · Year 1" },
    description:
      "My room key turns but the lock won’t release. I’m locked out and my laptop and books for tomorrow’s exam are inside.",
    assignedAt: "Mon 10 Nov, 10:16 PM",
    resolvedAt: "Mon 10 Nov, 11:20 PM",
    note: "Opened the door and replaced the lock cylinder. Two new keys handed over at the front desk.",
    resolvedShort: "10 Nov",
    resolvedAge: 19340,
    resolutionTime: "1 h 5 min",
  }),
  done({
    id: "CMP-0292",
    kind: "complaint",
    title: "Classrooms in Building C too cold, heating not working",
    category: "Air conditioning",
    location: "Building C · 2nd floor classrooms",
    submitted: "Tue 4 Nov, 9:00 AM",
    submittedShort: "4 Nov",
    age: 28800,
    priority: "high",
    requester: { name: "Aya Hammouri", id: "20221102", program: "General Program · IS · Year 4" },
    description:
      "The heating hasn’t worked on the second floor for three days. Students are attending lectures in their coats.",
    assignedAt: "Tue 4 Nov, 9:05 AM",
    midpoint: { at: "Tue 4 Nov, 11:30 AM", body: "Boiler zone valve fault found. Part ordered." },
    resolvedAt: "Thu 6 Nov, 3:00 PM",
    note: "Replaced the zone valve actuator and bled the system. All second-floor rooms now above 21°C.",
    resolvedShort: "6 Nov",
    resolvedAge: 25540,
    resolutionTime: "2 d 6 h",
  }),
  done({
    id: "SR-2011",
    title: "Whiteboard projector arm loose in Room A-204",
    category: "Classroom equipment",
    location: "Building A · Room A-204",
    submitted: "Wed 15 Oct, 12:30 PM",
    submittedShort: "15 Oct",
    age: 51000,
    priority: "low",
    requester: { name: "Karam Taha", id: "20231688", program: "General Program · IT · Year 3" },
    description:
      "The ceiling arm holding the projector sags and the image drifts off the whiteboard during lectures.",
    assignedAt: "Wed 15 Oct, 12:34 PM",
    resolvedAt: "Thu 16 Oct, 10:10 AM",
    note: "Re-mounted the arm with new anchors and re-aligned the projector.",
    resolvedShort: "16 Oct",
    resolvedAge: 52400,
    resolutionTime: "21 h 40 min",
  }),
];
