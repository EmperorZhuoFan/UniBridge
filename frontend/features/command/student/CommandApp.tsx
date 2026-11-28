import { CalendarScreen, EventFormScreen } from "@/features/command/student/CalendarScreens";
import { AssistantScreen } from "@/features/command/student/AssistantScreen";
import { GoalDetailScreen, GoalFormScreen, GoalsScreen } from "@/features/command/student/GoalScreens";
import { CommandHome } from "@/features/command/student/HomeScreen";
import { InsightsScreen } from "@/features/command/student/InsightsScreen";
import { NoteDetailScreen, NoteFormScreen, NotesScreen } from "@/features/command/student/NoteScreens";
import { ProjectDetailScreen, ProjectFormScreen, ProjectsScreen } from "@/features/command/student/ProjectScreens";
import { TaskDetailScreen, TaskFormScreen } from "@/features/command/student/TaskScreens";
import { TasksScreen } from "@/features/command/student/TasksScreen";
import type { CommandView } from "@/features/command/student/workspace";

/** Renders the Personal Command Center screen for the current view. State lives in CommandProvider. */
export function CommandApp({
  view,
  preset,
  unread,
  onModules,
  onNotifications,
}: {
  view: CommandView;
  preset: string;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const chrome = { unread, onModules, onNotifications, preset };
  switch (view) {
    case "assistant":
      return <CommandHome {...chrome} />;
    case "tasks":
      return <TasksScreen {...chrome} />;
    case "task":
      return <TaskDetailScreen preset={preset} />;
    case "taskForm":
      return <TaskFormScreen preset={preset} />;
    case "projects":
      return <ProjectsScreen {...chrome} />;
    case "project":
      return <ProjectDetailScreen preset={preset} />;
    case "projectForm":
      return <ProjectFormScreen preset={preset} />;
    case "notes":
      return <NotesScreen {...chrome} />;
    case "note":
      return <NoteDetailScreen preset={preset} />;
    case "noteForm":
      return <NoteFormScreen preset={preset} />;
    case "calendar":
      return <CalendarScreen {...chrome} />;
    case "eventForm":
      return <EventFormScreen preset={preset} />;
    case "goals":
      return <GoalsScreen {...chrome} />;
    case "goal":
      return <GoalDetailScreen preset={preset} />;
    case "goalForm":
      return <GoalFormScreen preset={preset} />;
    case "ai":
      return <AssistantScreen preset={preset} />;
    case "insights":
      return <InsightsScreen {...chrome} />;
  }
}
