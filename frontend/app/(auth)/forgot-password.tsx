import { useLocalSearchParams, useRouter } from "expo-router";
import { ForgotPasswordScreen, type ForgotPreset } from "@/features/auth/ForgotPasswordScreen";

export default function ForgotPasswordRoute() {
  const router = useRouter();
  const { preset } = useLocalSearchParams<{ preset?: string }>();
  return (
    <ForgotPasswordScreen
      key={preset ?? "default"}
      preset={(preset as ForgotPreset) ?? "default"}
      initialIdentifier=""
      onBack={() => (router.canGoBack() ? router.back() : router.replace("/login"))}
      onOpenLink={() => router.push({ pathname: "/reset-password", params: { preset: "default" } })}
    />
  );
}
