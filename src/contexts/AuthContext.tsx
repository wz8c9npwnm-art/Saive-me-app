import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseClient, isSupabaseConfigured } from '../services/supabase/client';
import { authService } from '../services/auth/authService';
import type { UserProfile, UserRole } from '../types/domain';

interface AuthContextValue {
  supabaseConfigured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  emailVerified: boolean;
  isPasswordRecovery: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
  clearPasswordRecovery: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabaseConfigured = isSupabaseConfigured();
  const [loading, setLoading] = useState<boolean>(supabaseConfigured);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const loadProfileForUser = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      return;
    }
    const fetched = await authService.fetchProfile(user.id);
    setProfile(fetched);
  }, []);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setLoading(false);
      return;
    }

    let mounted = true;

    const bootstrap = async () => {
      try {
        const { data } = await client.auth.getSession();
        if (!mounted) return;
        setSession(data.session);
        await loadProfileForUser(data.session?.user ?? null);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    bootstrap();

    const { data: subscription } = client.auth.onAuthStateChange(
      (event, nextSession) => {
        if (!mounted) return;
        setSession(nextSession);

        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }

        if (!nextSession?.user) {
          setProfile(null);
          return;
        }

        // Load authoritative role and profile from public.profiles on the database.
        void loadProfileForUser(nextSession.user);
      }
    );

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [loadProfileForUser]);

  const refreshProfile = useCallback(async () => {
    await loadProfileForUser(session?.user ?? null);
  }, [loadProfileForUser, session?.user]);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setSession(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  }, []);

  const clearPasswordRecovery = useCallback(() => {
    setIsPasswordRecovery(false);
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null;
    const emailVerified = Boolean(user?.email_confirmed_at);
    // Role comes strictly from public.profiles (backend database), never user_metadata.
    const role: UserRole | null = profile?.role ?? null;

    return {
      supabaseConfigured,
      loading,
      session,
      user,
      profile,
      role,
      emailVerified,
      isPasswordRecovery,
      refreshProfile,
      signOut,
      clearPasswordRecovery,
    };
  }, [
    supabaseConfigured,
    loading,
    session,
    profile,
    isPasswordRecovery,
    refreshProfile,
    signOut,
    clearPasswordRecovery,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
