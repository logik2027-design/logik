"use client";

import * as React from "react";
import {
  Copy,
  Check,
  ArrowRight,
  Wrench,
  Laptop,
  MessageSquare,
} from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Badge, Button, Card, Input } from "@/components/ui";
import {
  CertificationBadge,
  HardwareSpecBar,
  RefurbishedChecklist,
  ServiceOrderStatusBadge,
  ServiceProgressStepper,
  type ServiceOrderStatus,
} from "@/components/logik";
import { cn } from "@/lib/utils";

interface ColorToken {
  name: string;
  cssVar: string;
  hex: string;
  role: string;
  darkSurface?: boolean;
}

const LOGIK_COLORS: ColorToken[] = [
  {
    name: "LogiK Black",
    cssVar: "--logik-black",
    hex: "#0A0A0A",
    role: "Negro mate · Texto principal y contraste alto",
    darkSurface: true,
  },
  {
    name: "LogiK Blue",
    cssVar: "--logik-blue",
    hex: "#0052FF",
    role: "Único acento eléctrico · CTAs y punto de la 'i'",
    darkSurface: true,
  },
  {
    name: "LogiK Blue Hover",
    cssVar: "--logik-blue-hover",
    hex: "#003ECC",
    role: "Estado hover de botones primarios",
    darkSurface: true,
  },
  {
    name: "LogiK Blue Soft",
    cssVar: "--logik-blue-soft",
    hex: "#EBF2FF",
    role: "Badges destacados y selección activa",
  },
  {
    name: "LogiK White",
    cssVar: "--logik-white",
    hex: "#FFFFFF",
    role: "Tarjetas, modales y lectura limpia",
  },
  {
    name: "LogiK Ice",
    cssVar: "--logik-ice",
    hex: "#F6F8FB",
    role: "Fondo general de la aplicación",
  },
  {
    name: "LogiK Subtle",
    cssVar: "--logik-subtle",
    hex: "#F1F5F9",
    role: "Chips de specs, inputs y encabezados",
  },
  {
    name: "Surface Dark",
    cssVar: "--logik-surface-dark",
    hex: "#14161A",
    role: "Tarjetas sobre secciones oscuras",
    darkSurface: true,
  },
  {
    name: "Border Light",
    cssVar: "--border-light",
    hex: "#E2E8F0",
    role: "Borde fino 1px en modo claro",
  },
];

const ALL_SERVICE_STATUSES: ServiceOrderStatus[] = [
  "Recibido",
  "En Diagnóstico",
  "Esperando Aprobación",
  "En Reparación",
  "Control de Calidad",
  "Listo para Entrega",
  "Entregado",
];

export default function BrandKitPage() {
  const [copiedHex, setCopiedHex] = React.useState<string | null>(null);
  const [activeStep, setActiveStep] = React.useState<number>(2);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // fallback silently
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((prev) => (prev === hex ? null : prev));
    }, 1800);
  };

  const stepStatusMap: ServiceOrderStatus[] = [
    "Recibido",
    "En Diagnóstico",
    "En Reparación",
    "Listo para Entrega",
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* Header Editorial Suizo */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-white p-8 sm:p-10 shadow-[0_1px_3px_rgba(10,10,10,0.04)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4 max-w-2xl">
            <LogikLogo theme="light" size="lg" showAccentRule />
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0052FF]">
              Tecnología con criterio · Minimalismo Industrial Suizo
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A]">
              Sistema de Diseño Oficial
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[#475569]">
              Máxima claridad sobre fondos blancos y grises hielo, contraste
              tipográfico en negro mate{" "}
              <span className="font-mono text-xs font-semibold text-[#0A0A0A]">
                #0A0A0A
              </span>{" "}
              y un único acento eléctrico en azul cobalto{" "}
              <span className="font-mono text-xs font-semibold text-[#0052FF]">
                #0052FF
              </span>
              . Diseñado para laptops empresariales refurbished certificadas y
              servicio técnico transparente.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" shape="pill">
              <MessageSquare className="h-4 w-4" />
              Hablar con un asesor
            </Button>
            <Button variant="dark" size="lg" shape="pill">
              Registrar Orden
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* 1. Logotipo SVG en Fondo Blanco y Negro Mate */}
      <section className="space-y-5">
        <div className="space-y-1">
          <span className="field-label">01 · Identidad Tipográfica SVG</span>
          <h2 className="text-xl font-bold text-[#0A0A0A]">
            Logotipo Oficial &lt;LogikLogo /&gt;
          </h2>
          <p className="text-sm text-[#475569]">
            Wordmark geométrico puro con punto cuadrado en{" "}
            <span className="font-mono text-xs text-[#0052FF]">#0052FF</span>{" "}
            sobre la &ldquo;i&rdquo; y corte vertical limpio en la &ldquo;K&rdquo;.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Fondo Blanco #FFFFFF */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-[0_1px_3px_rgba(10,10,10,0.04)] space-y-6">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
              <span className="field-label">Modo Claro (theme=&quot;light&quot;)</span>
              <span className="font-mono text-xs text-[#475569]">#FFFFFF</span>
            </div>

            <div className="flex flex-col items-center justify-center gap-8 py-10">
              <LogikLogo theme="light" size="lg" showAccentRule />
              <div className="flex flex-wrap items-center justify-center gap-8">
                <LogikLogo theme="light" size="md" />
                <LogikLogo theme="light" size="sm" />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-4 text-xs text-[#475569]">
              <span>Letras en #0A0A0A · Punto &ldquo;i&rdquo; en #0052FF</span>
              <span className="font-mono">showAccentRule</span>
            </div>
          </div>

          {/* Fondo Negro Mate #0A0A0A */}
          <div className="rounded-2xl border border-[#1E293B] bg-[#0A0A0A] p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[#1E293B] pb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Modo Oscuro (theme=&quot;dark&quot;)
              </span>
              <span className="font-mono text-xs text-slate-400">#0A0A0A</span>
            </div>

            <div className="flex flex-col items-center justify-center gap-8 py-10">
              <LogikLogo theme="dark" size="lg" showAccentRule />
              <div className="flex flex-wrap items-center justify-center gap-8">
                <LogikLogo theme="dark" size="md" />
                <LogikLogo theme="dark" size="sm" />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#1E293B] pt-4 text-xs text-slate-400">
              <span>Letras en #FFFFFF · Punto &ldquo;i&rdquo; fijo en #0052FF</span>
              <span className="font-mono text-slate-300">SVG puro</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Paleta Oficial con HEX Copiables */}
      <section className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <span className="field-label">02 · Tokens de Color</span>
            <h2 className="text-xl font-bold text-[#0A0A0A]">
              Paleta Oficial LogiK
            </h2>
            <p className="text-sm text-[#475569]">
              Haz clic en cualquier token para copiar el código HEX.
            </p>
          </div>
          {copiedHex && (
            <Badge variant="brand">
              Copiado: <span className="font-mono">{copiedHex}</span>
            </Badge>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LOGIK_COLORS.map((token) => {
            const isCopied = copiedHex === token.hex;
            return (
              <button
                key={token.cssVar}
                type="button"
                onClick={() => handleCopyHex(token.hex)}
                className="group text-left rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_3px_rgba(10,10,10,0.04)] transition-all duration-150 hover:border-[#0052FF]/40 active:scale-[0.99]"
              >
                <div
                  className="flex h-16 w-full items-end justify-between rounded-xl border border-black/5 p-3"
                  style={{ backgroundColor: token.hex }}
                >
                  <span
                    className={cn(
                      "font-mono text-xs font-semibold px-2 py-0.5 rounded-md",
                      token.darkSurface
                        ? "bg-white/15 text-white"
                        : "bg-black/5 text-[#0A0A0A]"
                    )}
                  >
                    {token.hex}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold",
                      token.darkSurface
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#0A0A0A] border border-[#E2E8F0]"
                    )}
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        HEX
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-3 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[#0A0A0A]">
                      {token.name}
                    </span>
                    <code className="font-mono text-[11px] text-[#475569]">
                      {token.cssVar}
                    </code>
                  </div>
                  <p className="text-xs text-[#475569]">{token.role}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Ficha de Ejemplo: Laptop Refurbished Certificada + Orden de Servicio Técnico */}
      <section className="space-y-5">
        <div className="space-y-1">
          <span className="field-label">03 · Componentes de Dominio LogiK</span>
          <h2 className="text-xl font-bold text-[#0A0A0A]">
            Equipos Certificados &amp; Servicio Técnico Transparente
          </h2>
          <p className="text-sm text-[#475569]">
            Validación en contexto real de los 5 componentes de{" "}
            <code className="font-mono text-xs text-[#0A0A0A]">
              components/logik/
            </code>
            .
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 items-start">
          {/* Tarjeta 1: Laptop Refurbished Certificada */}
          <Card padding="lg" className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <CertificationBadge grade="Grado A+" />
                <div className="pt-1">
                  <p className="font-mono text-xs text-[#94A3B8] tabular-nums">
                    SKU-LNV-T14G2 · S/N PF3X92KL
                  </p>
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-[#0A0A0A] mt-0.5">
                    Lenovo ThinkPad T14 Gen 2
                  </h3>
                  <p className="text-sm text-[#475569] mt-0.5">
                    Chasis empresarial de fibra de carbono · Garantía escrita 6
                    meses LogiK.
                  </p>
                </div>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] text-[#0A0A0A]">
                <Laptop className="h-5 w-5" />
              </div>
            </div>

            {/* HardwareSpecBar */}
            <div className="space-y-2">
              <span className="field-label block">
                Especificaciones Verificadas
              </span>
              <HardwareSpecBar
                processor="i7-1185G7"
                ram="16GB DDR4"
                storage="512GB NVMe"
                batteryHealth={94}
              />
            </div>

            {/* RefurbishedChecklist */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="field-label">
                  Checklist de Revisión de Taller
                </span>
                <span className="font-mono text-[11px] font-semibold text-[#0052FF]">
                  4/4 OK
                </span>
              </div>
              <RefurbishedChecklist />
            </div>

            {/* Precio & CTA */}
            <div className="flex flex-col gap-4 border-t border-[#F1F5F9] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="field-label block">Precio Contado</span>
                <p className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-[#0A0A0A]">
                  $465.00
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button variant="secondary" shape="pill">
                  Ficha Técnica
                </Button>
                <Button variant="primary" shape="pill">
                  Hablar con un asesor
                </Button>
              </div>
            </div>
          </Card>

          {/* Tarjeta 2: Orden de Servicio Técnico */}
          <Card padding="lg" className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#0052FF]">
                    #LGK-0142
                  </span>
                  <ServiceOrderStatusBadge status={stepStatusMap[activeStep]} />
                </div>
                <h3 className="font-display text-xl font-extrabold tracking-tight text-[#0A0A0A]">
                  Dell Latitude 5420 · Mantenimiento &amp; Placa
                </h3>
                <p className="text-xs text-[#475569]">
                  Cliente: <strong className="text-[#0A0A0A]">Andrés Villalobos</strong>{" "}
                  · S/N <span className="font-mono">8H4K2P3</span> · Técnico:{" "}
                  <span className="text-[#0A0A0A]">M. Rojas</span>
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] text-[#0A0A0A]">
                <Wrench className="h-5 w-5" />
              </div>
            </div>

            {/* Stepper de Reparación */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="field-label">Línea de Tiempo de Taller</span>
                <div className="flex items-center gap-1">
                  {[0, 1, 2, 3].map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={cn(
                        "rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors",
                        activeStep === idx
                          ? "bg-[#0052FF] text-white"
                          : "bg-white text-[#475569] border border-[#E2E8F0] hover:border-[#0052FF]/40"
                      )}
                    >
                      0{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
              <ServiceProgressStepper currentStepIndex={activeStep} />
            </div>

            {/* Nota técnica */}
            <div className="space-y-2">
              <span className="field-label block">Bitácora Transparente</span>
              <p className="text-sm leading-relaxed text-[#475569]">
                Se reemplazó el regulador de carga USB-C, se aplicó pasta
                térmica Arctic MX-4 y se ejecutó prueba de estrés térmico de 45
                minutos sin throttling.
              </p>
            </div>

            {/* Todos los estados de orden */}
            <div className="space-y-2.5 border-t border-[#F1F5F9] pt-5">
              <span className="field-label block">
                Catálogo de Estados (ServiceOrderStatusBadge)
              </span>
              <div className="flex flex-wrap gap-2">
                {ALL_SERVICE_STATUSES.map((st) => (
                  <ServiceOrderStatusBadge key={st} status={st} />
                ))}
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* 4. Tipografía y Controles Base */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card padding="lg" className="space-y-5">
          <div className="space-y-1">
            <span className="field-label">04 · Tipografía Industrial</span>
            <h2>Plus Jakarta Sans · Inter · JetBrains Mono</h2>
          </div>

          <div className="space-y-4 divide-y divide-[#F1F5F9]">
            <div className="pt-1">
              <span className="font-mono text-[11px] text-[#94A3B8]">
                --font-display · Plus Jakarta Sans (800)
              </span>
              <p className="font-display text-2xl font-extrabold tracking-tight text-[#0A0A0A]">
                Laptops empresariales con criterio técnico.
              </p>
            </div>
            <div className="pt-4">
              <span className="font-mono text-[11px] text-[#94A3B8]">
                --font-sans · Inter (400 / 500 / 600)
              </span>
              <p className="font-sans text-sm leading-relaxed text-[#475569]">
                Lectura limpia para fichas técnicas, tablas de inventario y
                reportes de diagnóstico sin fatiga visual.
              </p>
            </div>
            <div className="pt-4">
              <span className="font-mono text-[11px] text-[#94A3B8]">
                --font-mono · JetBrains Mono (tabular-nums)
              </span>
              <p className="font-mono text-sm font-semibold tabular-nums text-[#0A0A0A]">
                #LGK-0142 · i7-1185G7 · 16GB · 512GB NVMe · $465.00
              </p>
            </div>
          </div>
        </Card>

        <Card padding="lg" className="space-y-5">
          <div className="space-y-1">
            <span className="field-label">05 · Botones e Inputs Base</span>
            <h2>Controles Nítidos</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" shape="pill">
              Primary Pill
            </Button>
            <Button variant="dark" shape="pill">
              Dark Pill
            </Button>
            <Button variant="secondary" shape="pill">
              Secondary
            </Button>
            <Button variant="primary">Acción POS</Button>
            <Button variant="ghost">Ghost</Button>
          </div>

          <div className="pt-2">
            <Input
              label="Consultar Orden de Servicio o Serial (S/N)"
              placeholder="Ej. #LGK-0142 o S/N PF3X92KL"
            />
          </div>
        </Card>
      </section>
    </div>
  );
}
