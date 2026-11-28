import { useLocalSearchParams, useRouter } from "expo-router";
import { LoginScreen, type LoginPreset } from "@/features/auth/LoginScreen";
import { useSession } from "@/hooks/useSession";
import { postLoginRoute } from "@/services/auth/routing";

export default function LoginRoute() {
  const router = useRouter();
  const { preset } = useLocalSearchParams<{ preset?: string }>();
  const { signIn } = useSession();
  return (
    <LoginScreen
      key={preset ?? "default"}
      preset={(preset as LoginPreset) ?? "default"}
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/welcome"))}
      onGetStarted={() => router.push("/student-setup")}
      onSubmit={async (credentials) => {
        // The backend validates the credentials and returns the registered role; we only route on it.
        const user = await signIn(credentials);
        router.replace({ pathname: postLoginRoute(user), params: { preset: "boot" } });
      }}
    />
  );
}
