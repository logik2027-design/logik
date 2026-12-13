"use client";

import * as React from "react";
import { supabase } from "@/lib/supabase";

const DEMO_SESSION_KEY = "logik_demo_session_v1";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  isDemo?: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  sendMagicLink: (
    email: string
  ) => Promise<{ ok: boolean; message?: string; error?: string }>;
  verifyOtpCode: (
    email: string,
    token: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  signUp: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ ok: boolean; message?: string; error?: string }>;
  signInDemo: (email: string, name: string) => void;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let mounted = true;

    async function init() {
      // 1. Verificar sesión real de Supabase Auth
      if (supabase) {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (mounted && session?.user) {
            setUser({
              id: session.user.id,
              email: session.user.email ?? "usuario@logik.tech",
              name:
                (session.user.user_metadata?.full_name as string) ||
                session.user.email?.split("@")[0] ||
                "Usuario LogiK",
            });
            setLoading(false);
            return;
          }
        } catch {
          // ignore
        }
      }

      // 2. Verificar sesión demo local (si el usuario eligió acceso rápido)
      try {
        const rawDemo = window.sessionStorage.getItem(DEMO_SESSION_KEY);
        if (mounted && rawDemo) {
          const parsed = JSON.parse(rawDemo) as AuthUser;
          if (parsed?.email) {
            setUser(parsed);
          }
        }
      } catch {
        // ignore
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void init();

    const sub = supabase?.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? "usuario@logik.tech",
          name:
            (session.user.user_metadata?.full_name as string) ||
            session.user.email?.split("@")[0] ||
            "Usuario LogiK",
        });
      }
    });

    return () => {
      mounted = false;
      sub?.data.subscription.unsubscribe();
    };
  }, []);

  const sendMagicLink = React.useCallback(async (email: string) => {
    if (!supabase) {
      return { ok: false, error: "Supabase no está configurado." };
    }
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/` : undefined;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: redirectTo,
        shouldCreateUser: true,
      },
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return {
      ok: true,
      message:
        "Te enviamos un enlace mágico y un código de 6 dígitos a tu correo.",
    };
  }, []);

  const verifyOtpCode = React.useCallback(
    async (email: string, token: string) => {
      if (!supabase) {
        return { ok: false, error: "Supabase no está configurado." };
      }
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: "email",
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data.user) {
        setUser({
          id: data.user.id,
          email: data.user.email ?? email.trim(),
          name:
            (data.user.user_metadata?.full_name as string) ||
            email.split("@")[0],
        });
      }
      return { ok: true };
    },
    []
  );

  const signIn = React.useCallback(async (email: string, password: string) => {
    if (!supabase) {
      return { ok: false, error: "Supabase no está configurado en .env.local." };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data.user) {
      setUser({
        id: data.user.id,
        email: data.user.email ?? email.trim(),
        name:
          (data.user.user_metadata?.full_name as string) ||
          email.split("@")[0],
      });
    }
    return { ok: true };
  }, []);

  const signUp = React.useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!supabase) {
        return {
          ok: false,
          error: "Supabase no está configurado en .env.local.",
        };
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data.session?.user) {
        setUser({
          id: data.session.user.id,
          email: data.session.user.email ?? email.trim(),
          name: fullName.trim() || email.split("@")[0],
        });
        return { ok: true, message: "Cuenta creada y sesión iniciada." };
      }
      return {
        ok: true,
        message:
          "Cuenta registrada. Revisa tu correo para confirmar o inicia sesión si la confirmación está desactivada.",
      };
    },
    []
  );

  const signInDemo = React.useCallback((email: string, name: string) => {
    const demoUser: AuthUser = {
      id: `demo-${email}`,
      email,
      name,
      isDemo: true,
    };
    setUser(demoUser);
    try {
      window.sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
    } catch {
      // ignore
    }
  }, []);

  const signOut = React.useCallback(async () => {
    setUser(null);
    try {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
    } catch {
      // ignore
    }
    if (supabase) {
      await supabase.auth.signOut();
    }
  }, []);

  const value = React.useMemo(
    () => ({
      user,
      loading,
      sendMagicLink,
      verifyOtpCode,
      signIn,
      signUp,
      signInDemo,
      signOut,
    }),
    [
      user,
      loading,
      sendMagicLink,
      verifyOtpCode,
      signIn,
      signUp,
      signInDemo,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
