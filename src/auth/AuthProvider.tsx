import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import type { AppUser } from "../types";
import { apiClient } from "../lib/apiClient";

interface AuthContextValue {
  session: Session | null;
  user: AppUser | null;
  loading: boolean;
  error?: string | null;
  signOut: () => Promise<void>;
  authError?: (error: string | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<{
    username: string;
    avatarUrl: string | null;
  } | null>(null);
  // const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) {
      setProfile(null);
      return;
    }
    apiClient
      .get<{ username: string; avatarUrl: string | null }>("/api/me")
      .then(setProfile);
  }, [session]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const user: AppUser | null = session?.user
    ? {
        id: session.user.id,
        email: session.user.email ?? "",
        username: session.user.user_metadata.username ?? "",
        avatarUrl: profile?.avatarUrl ?? null,
      }
    : null;

  // const authError = (error: string | null) => {
  //   if (error) {
  //     setError(error);
  //     console.error("[AUTH ERROR] ", error);
  //   } else {
  //     setError(null);
  //   }
  // };

  return (
    <AuthContext.Provider value={{ session, user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
