import { Briefcase, ClipboardList, Network, Radar, Sparkles, type LucideIcon } from "@/components/icons";

export type ModuleId = "services" | "career" | "assistant" | "nexus" | "ss";

export type Module = {
  id: ModuleId;
  name: string;
  short: string;
  description: string;
  icon: LucideIcon;
  /** Tile background + icon color classes. */
  tint: string;
  /** Solid color for the large icon tile on module landing screens. */
  solid: string;
};

export const modules: Module[] = [
  {
    id: "services",
    name: "University Services",
    short: "Services",
    description: "Service requests, complaints & issue tracking",
    icon: ClipboardList,
    tint: "bg-teal-50 text-teal-700",
    solid: "bg-teal-600",
  },
  {
    id: "career",
    name: "Career & Development",
    short: "Career",
    description: "Internships, jobs & development opportunities",
    icon: Briefcase,
    tint: "bg-violet-50 text-violet-700",
    solid: "bg-violet-600",
  },
  {
    id: "assistant",
    name: "Personal Command Center",
    short: "Assistant",
    description: "Your AI-powered personal command center",
    icon: Sparkles,
    tint: "bg-amber-50 text-amber-700",
    solid: "bg-amber-500",
  },
  {
    id: "nexus",
    name: "Academic System",
    short: "Academic System",
    description: "University courses, assignments, grades and attendance",
    icon: Network,
    tint: "bg-sky-50 text-sky-700",
    solid: "bg-sky-600",
  },
  {
    id: "ss",
    name: "Performance Score",
    short: "Performance Score",
    description: "Student performance, skills and opportunity matching",
    icon: Radar,
    tint: "bg-emerald-50 text-emerald-700",
    solid: "bg-emerald-600",
  },
];

/**
 * Which modules each role can open. Students use all five; staff roles only get the modules that
 * have a screen for their responsibilities, so nobody lands on a module they can’t use.
 */
export type ModuleRole = "student" | "professor" | "employee" | "admin";
export const roleModules: Record<ModuleRole, ModuleId[]> = {
  student: ["services", "career", "assistant", "nexus", "ss"],
  professor: ["nexus"],
  employee: ["services"],
  admin: ["services", "career", "ss"],
};

export const moduleById = Object.fromEntries(modules.map((m) => [m.id, m])) as Record<
  ModuleId,
  Module
>;
