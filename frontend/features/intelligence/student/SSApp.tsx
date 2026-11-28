import { AssessScreen, IntroScreen, ResultScreen, RunScreen } from "@/features/intelligence/student/Assess";
import { SSDashboard } from "@/features/intelligence/student/Dashboard";
import { MatchDetailScreen, MatchesScreen } from "@/features/intelligence/student/Matches";
import { EntryScreen, ProjectsScreen } from "@/features/intelligence/student/Projects";
import { ProfileScreen } from "@/features/intelligence/student/Profile";
import { ReportScreen } from "@/features/intelligence/student/Report";
import { SkillsScreen } from "@/features/intelligence/student/Skills";
import type { View } from "@/features/intelligence/student/data";

/** Renders the SS System screen for the current view. State lives in SSProvider. */
export function SSApp({
  view,
  unread,
  onModules,
  onNotifications,
}: {
  view: View;
  unread: number;
  onModules: () => void;
  onNotifications: () => void;
}) {
  const chrome = { unread, onModules, onNotifications };
  switch (view) {
    case "ss":
      return <SSDashboard {...chrome} />;
    case "ssProfile":
      return <ProfileScreen {...chrome} />;
    case "ssSkills":
      return <SkillsScreen {...chrome} />;
    case "ssProjects":
      return <ProjectsScreen {...chrome} />;
    case "ssEntry":
      return <EntryScreen />;
    case "ssAssess":
      return <AssessScreen {...chrome} />;
    case "ssAssessIntro":
      return <IntroScreen />;
    case "ssAssessRun":
      return <RunScreen />;
    case "ssAssessResult":
      return <ResultScreen />;
    case "ssMatches":
      return <MatchesScreen {...chrome} />;
    case "ssMatch":
      return <MatchDetailScreen />;
    case "ssReport":
      return <ReportScreen {...chrome} />;
  }
}
