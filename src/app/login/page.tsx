"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Button, Input } from "@/components/ui";
import { useAuth } from "@/components/auth/AuthProvider";
import { usePermissions } from "@/lib/permissions";
import { cn } from "@/lib/utils";

type LoginMode = "passwordless" | "password" | "register";

export default function LoginPage() {
  const router = useRouter();
  const {
    user,
    sendMagicLink,
    verifyOtpCode,
    signIn,
    signUp,
    signInDemo,
  } = useAuth();
  const { setCurrentUserId } = usePermissions();

  const [mode, setMode] = React.useState<LoginMode>("passwordless");
  const [email, setEmail] = React.useState("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [infoMsg, setInfoMsg] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (user) {
      router.replace("/");
    }
  }, [user, router]);

  const handlePasswordlessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      if (!otpSent) {
        const res = await sendMagicLink(email);
        if (!res.ok) {
          setErrorMsg(res.error ?? "No se pudo enviar el enlace de acceso.");
        } else {
          setOtpSent(true);
          setInfoMsg(
            res.message ??
              "Revisa tu correo: haz clic en el enlace mágico o ingresa el código de 6 dígitos."
          );
        }
      } else {
        const res = await verifyOtpCode(email, otpCode);
        if (!res.ok) {
          setErrorMsg(res.error ?? "Código inválido o expirado.");
        } else {
          router.replace("/");
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      if (mode === "password") {
        const res = await signIn(email, password);
        if (!res.ok) setErrorMsg(res.error ?? "Credenciales inválidas.");
        else router.replace("/");
      } else {
        const res = await signUp(email, password, fullName);
        if (!res.ok) setErrorMsg(res.error ?? "No se pudo crear la cuenta.");
        else setInfoMsg(res.message ?? "Cuenta registrada correctamente.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = (
    userId: string,
    demoEmail: string,
    demoName: string
  ) => {
    setCurrentUserId(userId);
    signInDemo(demoEmail, demoName);
    router.replace("/");
  };

  return (
    <div className="min-h-screen bg-[#090D0B] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        {/* Tarjeta principal centrada — Laboratorio de Precisión LogiK */}
        <div className="rounded-2xl border border-[#222B26] bg-white p-7 sm:p-8 shadow-[0_12px_40px_rgba(0,0,0,0.45)] space-y-6">
          {/* Logo + subtítulo */}
          <div className="flex flex-col items-center text-center space-y-2">
            <LogikLogo theme="light" size="lg" showAccentRule />
            <p className="text-xs font-medium text-[#4B5550]">
              Tecnología con criterio · Plataforma ERP Unificada
            </p>
          </div>

          {/* Selector de método de acceso */}
          <div className="grid grid-cols-3 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-1 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("passwordless");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={cn(
                "inline-flex items-center justify-center gap-1 rounded-lg py-1.5 transition-all",
                mode === "passwordless"
                  ? "bg-[#B6FF00] text-[#090D0B] font-bold"
                  : "text-[#4B5550] hover:text-[#090D0B]"
              )}
            >
              <Sparkles className="h-3 w-3" />
              Sin Clave
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("password");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={cn(
                "inline-flex items-center justify-center gap-1 rounded-lg py-1.5 transition-all",
                mode === "password"
                  ? "bg-[#090D0B] text-white"
                  : "text-[#4B5550] hover:text-[#090D0B]"
              )}
            >
              <KeyRound className="h-3 w-3" />
              Contraseña
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={cn(
                "rounded-lg py-1.5 transition-all",
                mode === "register"
                  ? "bg-[#090D0B] text-white"
                  : "text-[#4B5550] hover:text-[#090D0B]"
              )}
            >
              Crear Cuenta
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FFF1F2] px-3.5 py-2.5 text-xs font-medium text-[#BE123C]">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857]">
              {infoMsg}
            </div>
          )}

          {/* MODO 1: PASSWORDLESS (MAGIC LINK + OTP 6 DÍGITOS) */}
          {mode === "passwordless" ? (
            <form onSubmit={handlePasswordlessSubmit} className="space-y-4">
              <div className="rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3.5 py-2.5 text-xs text-[#4B5550]">
                <span className="font-semibold text-[#090D0B]">
                  Acceso Passwordless:
                </span>{" "}
                ingresa tu correo corporativo y recibe un enlace directo o
                código de 6 dígitos sin recordar contraseñas.
              </div>

              <Input
                label="Correo Corporativo"
                type="email"
                placeholder="admin@logik.tech"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={otpSent}
              />

              {otpSent && (
                <div className="space-y-1.5">
                  <Input
                    label="Código OTP (6 dígitos)"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode("");
                      setInfoMsg(null);
                    }}
                    className="text-[11px] font-semibold text-[#2D5A00] hover:underline"
                  >
                    Cambiar correo o reenviar código
                  </button>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                shape="pill"
                className="w-full bg-[#B6FF00] hover:bg-[#A1E600]"
                disabled={submitting}
              >
                <Mail className="h-4 w-4" />
                {submitting
                  ? "Procesando..."
                  : otpSent
                    ? "Verificar Código e Ingresar"
                    : "Enviar Enlace / Código de Acceso"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            /* MODO 2 y 3: CONTRASEÑA / REGISTRO */
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              {mode === "register" && (
                <Input
                  label="Nombre Completo"
                  placeholder="Rubén Bonilla"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              )}
              <Input
                label="Correo Electrónico"
                type="email"
                placeholder="admin@logik.tech"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Contraseña"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                shape="pill"
                className="w-full bg-[#B6FF00] hover:bg-[#A1E600]"
                disabled={submitting}
              >
                {submitting
                  ? "Verificando..."
                  : mode === "password"
                    ? "Iniciar Sesión"
                    : "Registrar Cuenta"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          )}

          {/* Accesos rápidos de demostración (solo lectura local si RLS exige sesión) */}
          <div className="border-t border-[#ECEFED] pt-4 space-y-2.5">
            <p className="text-center font-mono text-[10px] font-semibold uppercase tracking-widest text-[#828D87]">
              Vista Rápida por Perfil (Demo Local)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ["usr-admin", "admin@logik.tech", "Rubén B.", "Admin"],
                  ["usr-tech", "marco@logik.tech", "Marco Rojas", "Técnico"],
                  ["usr-sales", "camila@logik.tech", "Camila Rojas", "Asesor"],
                  ["usr-cashier", "valeria@logik.tech", "Valeria Díaz", "Cajero"],
                ] as const
              ).map(([uid, mail, name, role]) => (
                <button
                  key={uid}
                  type="button"
                  onClick={() => handleQuickDemo(uid, mail, name)}
                  className="flex items-center justify-between rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3 py-2 text-left text-xs hover:border-[#B6FF00] hover:bg-white transition-colors"
                >
                  <span className="font-semibold text-[#090D0B] truncate">
                    {name}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-[#2D5A00]">
                    {role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#828D87]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#B6FF00]" />
          Autenticación segura Supabase Auth · PWA Instalable LogiK
        </p>
      </div>
    </div>
  );
}
