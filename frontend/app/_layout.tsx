import "../global.css";
import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import { SessionProvider } from "@/hooks/useSession";
import { setTransport } from "@/services/api/client";
import { mockFetch } from "@/services/mock/backend";

// Development only: serve /auth and /onboarding from the in-app stand-in for FastAPI.
if (process.env.EXPO_PUBLIC_USE_MOCK_API === "1") setTransport(mockFetch);

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: "fade", contentStyle: { backgroundColor: "#ffffff" } }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(student)" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(professor)" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(employee)" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(admin)" options={{ gestureEnabled: false }} />
          <Stack.Screen name="(superadmin)" options={{ gestureEnabled: false }} />
          <Stack.Screen name="gallery" options={{ animation: "slide_from_right" }} />
        </Stack>
      </SessionProvider>
    </SafeAreaProvider>
  );
}
