"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Button, Card, Input } from "@/components/ui";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePermissions } from "@/lib/permissions";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const { user, signIn, signUp, signInDemo } = useAuth();
  const { users, setCurrentUserId } = usePermissions();

  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [info, setInfo] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      if (mode === "login") {
        const res = await signIn(email, password);
        if (!res.ok) {
          setError(res.error ?? "Credenciales inválidas.");
        } else {
          const matched = users.find(
            (u) => u.email?.toLowerCase() === email.trim().toLowerCase()
          );
          if (matched) setCurrentUserId(matched.id);
          router.replace("/");
        }
      } else {
        const res = await signUp(email, password, fullName);
        if (!res.ok) {
          setError(res.error ?? "No se pudo registrar la cuenta.");
        } else {
          setInfo(res.message ?? "Cuenta creada.");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRoleAccess = (profileId: string) => {
    const profile = users.find((u) => u.id === profileId) ?? users[0];
    if (!profile) return;
    setCurrentUserId(profile.id);
    signInDemo(profile.email ?? `${profile.id}@logik.tech`, profile.name);
    router.replace("/");
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F6F8FB]">
      {/* Left Brand Panel (#0A0A0A Industrial Suizo) */}
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0A0A0A] text-white p-10 xl:p-14 border-r border-[#1E293B]">
        <div className="space-y-8">
          <LogikLogo theme="dark" size="lg" showAccentRule />
          <div className="space-y-3 max-w-sm">
            <p className="font-mono text-xs uppercase tracking-widest text-[#0052FF] font-semibold">
              Tecnología con criterio
            </p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white leading-tight">
              Plataforma operativa unificada de LogiK.
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Punto de venta multi-moneda, inventario refurbished por serial
              S/N, laboratorio de servicio técnico, garantías y TV Estadio en
              tiempo real.
            </p>
          </div>
        </div>

        <div className="space-y-3 border-t border-[#1E293B] pt-6 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-white font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#0052FF]" />
            Autenticación respaldada por Supabase Auth + Permisos JSONB
          </div>
          <div className="flex items-center gap-4 pt-1">
            <Link
              href="/catalogo"
              className="text-slate-300 hover:text-white underline underline-offset-4"
            >
              Catálogo Público
            </Link>
            <Link
              href="/seguimiento/LGK-ST-0148"
              className="text-slate-300 hover:text-white underline underline-offset-4"
            >
              Seguimiento Cliente
            </Link>
            <Link
              href="/tv-estadio"
              className="text-slate-300 hover:text-white underline underline-offset-4"
            >
              TV Estadio
            </Link>
          </div>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden flex justify-center">
            <LogikLogo theme="light" size="md" showAccentRule />
          </div>

          <Card padding="lg" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#0A0A0A]">
                  {mode === "login" ? "Acceso al Panel" : "Crear Cuenta"}
                </h2>
                <p className="text-xs text-[#475569] mt-0.5">
                  Ingresa con tus credenciales de equipo LogiK.
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setError(null);
                    setInfo(null);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1",
                    mode === "login"
                      ? "bg-[#0A0A0A] text-white"
                      : "text-[#475569]"
                  )}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setError(null);
                    setInfo(null);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1",
                    mode === "register"
                      ? "bg-[#0A0A0A] text-white"
                      : "text-[#475569]"
                  )}
                >
                  Registro
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-semibold text-[#BE123C]">
                {error}
              </div>
            )}

            {info && (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#047857]">
                {info}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <Input
                  label="Nombre Completo"
                  placeholder="Ej. Rubén B."
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  leftIcon={<User className="h-4 w-4" />}
                  required
                />
              )}

              <Input
                label="Correo Electrónico"
                type="email"
                placeholder="usuario@logik.tech"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="h-4 w-4" />}
                required
              />

              <Input
                label="Contraseña"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="h-4 w-4" />}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                shape="pill"
                fullWidth
                disabled={submitting}
              >
                {submitting
                  ? "Verificando..."
                  : mode === "login"
                  ? "Iniciar Sesión"
                  : "Crear Cuenta en Supabase"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Acceso Rápido por Rol para pruebas inmediatas */}
            <div className="border-t border-[#F1F5F9] pt-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="field-label inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-[#0052FF]" />
                  Acceso Rápido por Rol (Demo)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {users.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => handleQuickRoleAccess(profile.id)}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2 text-left transition-colors hover:border-[#0052FF]/50 hover:bg-white"
                  >
                    <p className="text-xs font-bold text-[#0A0A0A]">
                      {profile.role}
                    </p>
                    <p className="text-[11px] text-[#475569] truncate">
                      {profile.name}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
