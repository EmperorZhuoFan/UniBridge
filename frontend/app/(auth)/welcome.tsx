import { useEffect } from "react";
import { useRouter } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { WelcomeScreen } from "@/features/auth/WelcomeScreen";

export default function WelcomeRoute() {
  const router = useRouter();
  // The welcome hero is dark, so the status bar icons turn light while it is shown.
  useEffect(() => {
    setStatusBarStyle("light");
    return () => setStatusBarStyle("dark");
  }, []);
  return (
    <WelcomeScreen
      onLogin={() => router.push({ pathname: "/login", params: { preset: "default" } })}
      onGetStarted={() => router.push("/student-setup")}
    />
  );
}
