import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AppRole = "admin" | "user";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  role: AppRole | null;
  isAdmin: boolean;
  isDemo: boolean;
  /** True when the user can access premium features (signed in or demo). */
  hasAccess: boolean;
  loading: boolean;
  enterDemo: () => void;
  exitDemo: () => void;
  signOut: () => Promise<void>;
  authPromptOpen: boolean;
  authPromptMessage: string;
  openAuthPrompt: (message?: string) => void;
  closeAuthPrompt: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_KEY = "ma_demo_mode";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AppRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(
    () => localStorage.getItem(DEMO_KEY) === "true",
  );
  const [authPromptOpen, setAuthPromptOpen] = useState(false);
  const DEFAULT_PROMPT =
    "Sign in to unlock AI Intelligence, Valuator, and Transition Hub";
  const [authPromptMessage, setAuthPromptMessage] = useState(DEFAULT_PROMPT);

  const fetchRole = async (userId: string) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (data?.some((r) => r.role === "admin")) {
      setRole("admin");
    } else if (data && data.length > 0) {
      setRole("user");
    } else {
      setRole("user");
    }
  };

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        // defer supabase call to avoid deadlock
        setTimeout(() => fetchRole(sess.user.id), 0);
        localStorage.removeItem(DEMO_KEY);
        setIsDemo(false);
      } else {
        setRole(null);
      }
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data: { session: sess } }) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        fetchRole(sess.user.id);
      }
      setLoading(false);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const enterDemo = () => {
    localStorage.setItem(DEMO_KEY, "true");
    setIsDemo(true);
  };

  const exitDemo = () => {
    localStorage.removeItem(DEMO_KEY);
    setIsDemo(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    exitDemo();
    setRole(null);
  };

  const openAuthPrompt = (message?: string) => {
    setAuthPromptMessage(message ?? DEFAULT_PROMPT);
    setAuthPromptOpen(true);
  };
  const closeAuthPrompt = () => setAuthPromptOpen(false);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        role,
        isAdmin: role === "admin",
        isDemo,
        hasAccess: !!user || isDemo,
        loading,
        enterDemo,
        exitDemo,
        signOut,
        authPromptOpen,
        authPromptMessage,
        openAuthPrompt,
        closeAuthPrompt,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
