import type { ImageSourcePropType } from "react-native";
/** Shared complaint & service request model used by employee and admin interfaces. */

export type RequestStatus = "pending" | "in_progress" | "resolved";
export type Priority = "urgent" | "high" | "medium" | "low";
export type RequestKind = "service" | "complaint";

export type Attachment = { name: string; kind: "image" | "pdf"; size: string; src?: ImageSourcePropType };

export type TimelineEntry = {
  id: string;
  at: string;
  title: string;
  body?: string;
  by: string;
  tone: "submit" | "assign" | "status" | "note" | "resolve";
  /** "internal" entries are staff-only and never shown to the student. */
  visibility?: "student" | "internal";
};

export type ServiceRequest = {
  id: string;
  kind: RequestKind;
  title: string;
  category: string;
  location: string;
  submitted: string;
  submittedShort: string;
  /** Minutes since submission, used for sorting recent first. */
  age: number;
  priority: Priority;
  status: RequestStatus;
  requester: { name: string; id: string; program: string };
  description: string;
  attachments: Attachment[];
  attention?: string;
  timeline: TimelineEntry[];
  /** Set once a request is resolved; powers the employee request history. */
  resolvedShort?: string;
  /** Minutes since resolution, used to order history most recent first. */
  resolvedAge?: number;
  resolutionTime?: string;
};

export const statusOrder: RequestStatus[] = ["pending", "in_progress", "resolved"];
export const priorityRank: Record<Priority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
