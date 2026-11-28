import { Platform } from "react-native";

const ACCESS_TOKEN_KEY = "unibridge.access-token";

export async function readAccessToken(): Promise<string | undefined> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") return undefined;
    return window.sessionStorage.getItem(ACCESS_TOKEN_KEY) ?? undefined;
  }

  const SecureStore = await import("expo-secure-store");
  return (await SecureStore.getItemAsync(ACCESS_TOKEN_KEY)) ?? undefined;
}

export async function writeAccessToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") throw new Error("Browser session storage is unavailable.");
    window.sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
    return;
  }

  const SecureStore = await import("expo-secure-store");
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
}

export async function removeAccessToken(): Promise<void> {
  if (Platform.OS === "web") {
    if (typeof window === "undefined") throw new Error("Browser session storage is unavailable.");
    window.sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    return;
  }

  const SecureStore = await import("expo-secure-store");
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
}
