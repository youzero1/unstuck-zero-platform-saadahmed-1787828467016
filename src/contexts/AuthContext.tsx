import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { User, Session } from "@supabase/supabase-js";
import { identifyUser, resetUser, trackEvent } from "@/lib/analytics";
import EarlyAccessWelcome, { type WelcomeVariant } from "@/components/EarlyAccessWelcome";

const WELCOME_KEY = (userId: string) => `summon_early_access_welcome_${userId}`;

// Permissive profile shape while generated types only cover a subset of the live schema.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Profile = Record<string, any>;

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  showWelcome: boolean;
  welcomeVariant: WelcomeVariant;
  dismissWelcome: () => void;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName?: string) => Promise<{ data: any; error: any }>;
  signInWithGoogle: () => Promise<void>;
  signInWithGitHub: (redirectTo?: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  resendConfirmation: (email: string) => Promise<{ error: any }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null, session: null, profile: null, loading: true,
  showWelcome: false,
  welcomeVariant: "builder",
  dismissWelcome: () => {},
  signIn: async () => ({ error: null }),
  signUp: async () => ({ data: null, error: null }),
  signInWithGoogle: async () => {},
  signInWithGitHub: async () => {},
  signOut: async () => {},
  resetPassword: async () => ({ error: null }),
  resendConfirmation: async () => ({ error: null }),
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const initializedRef = useRef(false);
  const [showWelcome, setShowWelcome] = useState(false);


  const fetchProfile = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
      setProfile(data);
    } catch {
      setProfile(null);
    }
  }, []);

  // CRITICAL FIX: Prevent deadlock by ensuring only one profile fetch at a time
  const profileFetchLock = useRef(false);
  const fetchProfileSafe = useCallback(async (userId: string) => {
    if (profileFetchLock.current) return;
    profileFetchLock.current = true;
    try {
      await fetchProfile(userId);
    } finally {
      profileFetchLock.current = false;
    }
  }, [fetchProfile]);

  const refreshProfile = useCallback(async () => {
    if (user) await fetchProfile(user.id);
  }, [user, fetchProfile]);

  useEffect(() => {
    // Set up auth listener FIRST, then get initial session
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        identifyUser(session.user.id);
        if (_event === 'SIGNED_IN') trackEvent('login');
        // CRITICAL FIX: Use queueMicrotask instead of setTimeout to avoid deadlock
        // This ensures profile fetch happens after the auth state change completes
        queueMicrotask(() => fetchProfileSafe(session.user.id));
      } else {
        resetUser();
        setProfile(null);
      }
      setLoading(false);
      initializedRef.current = true;
    });

    // Only use getSession as fallback if onAuthStateChange hasn't fired yet
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!initializedRef.current) {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) fetchProfileSafe(session.user.id);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfileSafe]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: window.location.origin + '/dashboard', data: { full_name: fullName } },
    });
    if (!error) trackEvent('signup', { method: 'email' });
    return { data, error };
  };

  const resendConfirmation = async (email: string) => {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: window.location.origin + '/dashboard' },
    });
    return { error };
  };

  const getRedirectTo = () => {
    const origin = window.location.origin;
    return origin + '/dashboard';
  };

  const signInWithGoogle = async () => {
    trackEvent('signup', { method: 'google' });
    const { lovable } = await import("@/integrations/lovable");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result && "error" in result && result.error) {
      throw result.error instanceof Error ? result.error : new Error(String(result.error));
    }
  };

  const signInWithGitHub = async (redirectTo?: string) => {
    trackEvent('signup', { method: 'github' });
    await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: redirectTo || getRedirectTo() } });
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setUser(null);
    setSession(null);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/login',
    });
    return { error };
  };

  const welcomeVariant: WelcomeVariant =
    profile?.["role"] === "developer" || profile?.["dev_application_status"] === "approved"
      ? "developer"
      : "builder";

  // Show the early-access welcome once per user, after the profile is known.
  useEffect(() => {
    if (!user) { setShowWelcome(false); return; }
    if (typeof window === "undefined") return;
    try {
      if (window.localStorage.getItem(WELCOME_KEY(user.id))) return;
      setShowWelcome(true);
    } catch {
      /* storage unavailable */
    }
  }, [user]);

  const dismissWelcome = useCallback(() => {
    setShowWelcome(false);
    if (typeof window === "undefined" || !user) return;
    try {
      window.localStorage.setItem(WELCOME_KEY(user.id), "1");
    } catch {
      /* storage unavailable */
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, session, profile, loading, showWelcome, welcomeVariant, dismissWelcome, signIn, signUp, signInWithGoogle, signInWithGitHub, signOut, resetPassword, resendConfirmation, refreshProfile }}>
      {children}
      <EarlyAccessWelcome open={showWelcome} variant={welcomeVariant} onDismiss={dismissWelcome} />
    </AuthContext.Provider>
  );
}


export const useAuth = () => useContext(AuthContext);
