import { useRouter } from "expo-router";
import { useSession } from "@/hooks/useSession";

/** Clears the session (and access token), then returns to the welcome screen. */
export function useSignOut() {
  const router = useRouter();
  const { signOut } = useSession();
  return async () => {
    try {
      await signOut();
    } catch (error) {
      console.error("Could not clear the stored UniBridge session.", error);
    } finally {
      router.replace("/welcome");
    }
  };
}
