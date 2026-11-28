import { useLocalSearchParams, useRouter } from "expo-router";
import { StudentSetupScreen, type SetupPreset } from "@/features/auth/StudentSetupScreen";
import { useSession } from "@/hooks/useSession";
import { completeStudentSetup, lookupStudent } from "@/services/auth";
import { roleHome } from "@/services/auth/routing";

export default function StudentSetupRoute() {
  const router = useRouter();
  const { preset } = useLocalSearchParams<{ preset?: string }>();
  const { adoptUser } = useSession();
  return (
    <StudentSetupScreen
      key={preset ?? "default"}
      preset={(preset as SetupPreset) ?? "default"}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
      onSignIn={() => router.replace({ pathname: "/login", params: { preset: "default" } })}
      onLookup={lookupStudent}
      onSave={async (setupToken, input) => {
        const { user } = await completeStudentSetup(setupToken, input);
        adoptUser(user);
        router.replace({ pathname: roleHome[user.role], params: { preset: "boot" } });
      }}
    />
  );
}
