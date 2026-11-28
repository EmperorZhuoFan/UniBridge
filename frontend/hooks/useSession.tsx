import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, setAccessToken } from "@/services/api/client";
import { login, logout, restoreSession, type AuthUser, type LoginRequest } from "@/services/auth";
import { removeAccessToken } from "@/services/auth/tokenStorage";

/**
 * Session state. The backend is the source of truth: the user (and role) always comes from an
 * authenticated API response, never from anything the user typed or picked.
 */
type Session = {
  user: AuthUser | null;
  isReady: boolean;
  /** Authenticate against the backend; resolves with the registered user (and their role). */
  signIn: (req: LoginRequest) => Promise<AuthUser>;
  /** Adopt a user returned by another backend flow (e.g. completed student setup). */
  adoptUser: (user: AuthUser) => void;
  /** Replace the current user's data after an authenticated profile update. */
  updateUser: (user: AuthUser) => void;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);
  const generation = useRef(0);

  useEffect(() => {
    let active = true;
    const restoreGeneration = generation.current;

    async function restore() {
      try {
        const session = await restoreSession();
        if (active && generation.current === restoreGeneration) {
          if (session) setAccessToken(session.accessToken);
          setUser(session?.user ?? null);
        }
      } catch (error) {
        if (active && generation.current === restoreGeneration) {
          if (error instanceof ApiError && error.status === 401) {
            try {
              await removeAccessToken();
            } catch (storageError) {
              console.error("Could not clear an expired UniBridge session.", storageError);
            }
          } else {
            console.error("Could not restore the saved UniBridge session.", error);
          }
          setAccessToken(undefined);
          setUser(null);
        }
      } finally {
        if (active && generation.current === restoreGeneration) setIsReady(true);
      }
    }

    void restore();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (req: LoginRequest) => {
    const signInGeneration = ++generation.current;
    try {
      const { user: signedInUser } = await login(req);
      if (generation.current === signInGeneration) setUser(signedInUser);
      return signedInUser;
    } finally {
      if (generation.current === signInGeneration) setIsReady(true);
    }
  }, []);

  const adoptUser = useCallback((adoptedUser: AuthUser) => {
    generation.current += 1;
    setUser(adoptedUser);
    setIsReady(true);
  }, []);

  const updateUser = useCallback((updatedUser: AuthUser) => {
    setUser((current) => (current?.id === updatedUser.id ? updatedUser : current));
  }, []);

  const signOut = useCallback(async () => {
    generation.current += 1;
    setUser(null);
    setIsReady(true);
    await logout();
  }, []);

  const value = useMemo<Session>(
    () => ({ user, isReady, signIn, adoptUser, updateUser, signOut }),
    [user, isReady, signIn, adoptUser, updateUser, signOut],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside <SessionProvider>");
  return ctx;
}

