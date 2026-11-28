import { useLocalSearchParams, useRouter } from "expo-router";
import { ResetPasswordScreen, type ResetPreset } from "@/features/auth/ResetPasswordScreen";

export default function ResetPasswordRoute() {
  const router = useRouter();
  const { preset } = useLocalSearchParams<{ preset?: string }>();
  return (
    <ResetPasswordScreen
      key={preset ?? "default"}
      preset={(preset as ResetPreset) ?? "default"}
      onBackToLogin={() => router.replace({ pathname: "/login", params: { preset: "default" } })}
      onRequestNew={() => router.replace({ pathname: "/forgot-password", params: { preset: "default" } })}
    />
  );
}
