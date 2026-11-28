import { useState } from "react";
import { useSignOut } from "@/hooks/useSignOut";
import { RoleShell } from "@/components/RoleShell";
import { EmployeeApp, type EmpNav } from "@/features/employee/EmployeeApp";
import { useRoleParams } from "@/hooks/useRoleParams";

export default function EmployeeRoute() {
  const signOut = useSignOut();
  const { nav, preset, key } = useRoleParams<EmpNav>({ view: "home" });
  // Role apps keep their own screen stack; a deep link (new params) remounts them at that state.
  return <Host key={key} initial={nav} preset={preset} onSignOut={signOut} />;
}

function Host({
  initial,
  preset,
  onSignOut,
}: {
  initial: EmpNav;
  preset: string;
  onSignOut: () => void;
}) {
  const [, setNav] = useState(initial);
  return (
    <RoleShell role="employee">
      <EmployeeApp initial={initial} preset={preset} onNavChange={setNav} onSignOut={onSignOut} />
    </RoleShell>
  );
}
