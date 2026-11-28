import { useState } from "react";
import { useSignOut } from "@/hooks/useSignOut";
import { RoleShell } from "@/components/RoleShell";
import { StudentApp, type StudentPreset, type StudentView } from "@/features/student/StudentApp";
import { useRoleParams } from "@/hooks/useRoleParams";

export default function StudentRoute() {
  const signOut = useSignOut();
  const { view, preset, key } = useRoleParams<undefined>(undefined);
  // The student shell is controlled by its route: `view` is the open screen. A deep link
  // (new params) remounts it at that state.
  return (
    <Host
      key={key}
      initialView={(view as StudentView | undefined) ?? "home"}
      preset={preset as StudentPreset}
      onSignOut={signOut}
    />
  );
}

function Host({
  initialView,
  preset,
  onSignOut,
}: {
  initialView: StudentView;
  preset: StudentPreset;
  onSignOut: () => void;
}) {
  const [view, setView] = useState<StudentView>(initialView);
  return (
    <RoleShell role="student">
      <StudentApp view={view} preset={preset} onNavigate={setView} onSignOut={onSignOut} />
    </RoleShell>
  );
}
