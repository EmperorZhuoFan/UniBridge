import { useState } from "react";
import { useSignOut } from "@/hooks/useSignOut";
import { RoleShell } from "@/components/RoleShell";
import { ProfessorApp, type ProfNav } from "@/features/professor/ProfessorApp";
import { useRoleParams } from "@/hooks/useRoleParams";

export default function ProfessorRoute() {
  const signOut = useSignOut();
  const { nav, preset, key } = useRoleParams<ProfNav>({ view: "home" });
  // Role apps keep their own screen stack; a deep link (new params) remounts them at that state.
  return <Host key={key} initial={nav} preset={preset} onSignOut={signOut} />;
}

function Host({
  initial,
  preset,
  onSignOut,
}: {
  initial: ProfNav;
  preset: string;
  onSignOut: () => void;
}) {
  const [, setNav] = useState(initial);
  return (
    <RoleShell role="professor">
      <ProfessorApp initial={initial} preset={preset} onNavChange={setNav} onSignOut={onSignOut} />
    </RoleShell>
  );
}
