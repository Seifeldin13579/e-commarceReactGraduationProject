"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getCurrentAuthUserAction,
  signOutAction,
} from "@/app/actions/auth";
import type { VerifyTokenDecoded } from "@/types/auth";

interface AuthSessionContextValue {
  user: VerifyTokenDecoded | null;
  isLoading: boolean;
  refreshSession: () => Promise<VerifyTokenDecoded | null>;
  signOut: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<VerifyTokenDecoded | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const refreshPromise = useRef<Promise<VerifyTokenDecoded | null> | null>(null);

  const refreshSession = useCallback(() => {
    if (refreshPromise.current) return refreshPromise.current;

    setIsLoading(true);
    refreshPromise.current = getCurrentAuthUserAction()
      .then((sessionUser) => {
        setUser(sessionUser);
        return sessionUser;
      })
      .finally(() => {
        setIsLoading(false);
        refreshPromise.current = null;
      });

    return refreshPromise.current;
  }, []);

  const signOut = useCallback(async () => {
    await signOutAction();
    setUser(null);
  }, []);

  useEffect(() => {
    void refreshSession().catch(() => setUser(null));
  }, [refreshSession]);

  const value = useMemo(
    () => ({ user, isLoading, refreshSession, signOut }),
    [user, isLoading, refreshSession, signOut],
  );

  return (
    <AuthSessionContext.Provider value={value}>
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const context = useContext(AuthSessionContext);
  if (!context) {
    throw new Error("useAuthSession must be used inside AuthSessionProvider.");
  }
  return context;
}
