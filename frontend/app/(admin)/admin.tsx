import { useState } from "react";
import { useSignOut } from "@/hooks/useSignOut";
import { RoleShell } from "@/components/RoleShell";
import { AdminApp, type AdminNav } from "@/features/admin/AdminApp";
import { useRoleParams } from "@/hooks/useRoleParams";

export default function AdminRoute() {
  const signOut = useSignOut();
  const { nav, preset, key } = useRoleParams<AdminNav>({ view: "home" });
  // Role apps keep their own screen stack; a deep link (new params) remounts them at that state.
  return <Host key={key} initial={nav} preset={preset} onSignOut={signOut} />;
}

function Host({
  initial,
  preset,
  onSignOut,
}: {
  initial: AdminNav;
  preset: string;
  onSignOut: () => void;
}) {
  const [, setNav] = useState(initial);
  return (
    <RoleShell role="admin">
      <AdminApp initial={initial} preset={preset} onNavChange={setNav} onSignOut={onSignOut} />
    </RoleShell>
  );
}
