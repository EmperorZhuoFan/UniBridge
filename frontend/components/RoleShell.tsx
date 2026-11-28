import type { ReactNode } from "react";
import { Redirect } from "expo-router";
import { KeyboardShell, Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";
import { roleHome } from "@/services/auth/routing";
import type { Role } from "@/services/auth";

/** Full-screen host for a role app: keyboard avoidance plus the screen-in transition. */
export function RoleShell({ role, children }: { role: Role; children: ReactNode }) {
  const { user, isReady } = useSession();

  if (!isReady) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-sm text-slate-500">Restoring your session…</Text>
      </View>
    );
  }
  if (!user) return <Redirect href="/welcome" />;
  if (user.role !== role) return <Redirect href={roleHome[user.role]} />;

  return (
    <KeyboardShell className="flex-1 bg-white">
      <View className="min-h-0 flex-1 animate-screen-in">{children}</View>
    </KeyboardShell>
  );
}
