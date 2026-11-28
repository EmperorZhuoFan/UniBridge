import { Redirect } from "expo-router";
import { Text, View } from "@/components/native";
import { useSession } from "@/hooks/useSession";
import { roleHome } from "@/services/auth/routing";

/** Restore the authenticated role on app startup; signed-out users start at welcome. */
export default function Index() {
  const { user, isReady } = useSession();

  if (!isReady) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <Text className="text-sm text-slate-500">Restoring your session…</Text>
      </View>
    );
  }

  return <Redirect href={user ? roleHome[user.role] : "/welcome"} />;
}
