import { useState } from "react";
import { useSignOut } from "@/hooks/useSignOut";
import { RoleShell } from "@/components/RoleShell";
import { SuperAdminApp, type SuperNav } from "@/features/superadmin/SuperAdminApp";
import { useRoleParams } from "@/hooks/useRoleParams";

export default function SuperAdminRoute() {
  const signOut = useSignOut();
  const { nav, preset, key } = useRoleParams<SuperNav>({ view: "home" });
  // Role apps keep their own screen stack; a deep link (new params) remounts them at that state.
  return <Host key={key} initial={nav} preset={preset} onSignOut={signOut} />;
}

function Host({
  initial,
  preset,
  onSignOut,
}: {
  initial: SuperNav;
  preset: string;
  onSignOut: () => void;
}) {
  const [, setNav] = useState(initial);
  return (
    <RoleShell role="superadmin">
      <SuperAdminApp initial={initial} preset={preset} onNavChange={setNav} onSignOut={onSignOut} />
    </RoleShell>
  );
}
