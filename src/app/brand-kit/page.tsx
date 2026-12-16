"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Copy,
  FileText,
  Layers,
  Printer,
  Receipt,
  ShieldCheck,
  Truck,
  Type,
  Wrench,
} from "lucide-react";
import { LogikIsotipo, LogikLogo } from "@/components/brand/LogikLogo";
import { Badge, Button, Card } from "@/components/ui";

const PALETTE_GROUPS = [
  {
    title: "Modo Oscuro — Negro Laboratorio (Sidebar, Login, Membretes, TV)",
    description:
      "Base de alto contraste técnico con detalles en Azul Eléctrico y Cian Algoritmo.",
    tokens: [
      {
        name: "Negro Laboratorio",
        varName: "--logik-bg-dark",
        hex: "#090D0B",
        usage: "Sidebar fija, login, encabezados de impresión y /tv-estadio",
      },
      {
        name: "Superficie Oscura",
        varName: "--logik-surface-dark",
        hex: "#12171A",
        usage: "Tarjetas sobre fondo oscuro y TV Broadcast",
      },
      {
        name: "Borde Oscuro",
        varName: "--logik-border-dark",
        hex: "#1F2933",
        usage: "Líneas divisorias sutiles en modo oscuro",
      },
    ],
  },
  {
    title: "Acentos Algorítmicos Oficiales",
    description:
      "Conversión, letra K del logotipo, líneas de circuito y efecto shimmer en TV Estadio.",
    tokens: [
      {
        name: "Azul Eléctrico",
        varName: "--logik-accent",
        hex: "#0047FF",
        usage: "Botones primarios, letra K, estados activos y barra de meta",
      },
      {
        name: "Azul Eléctrico Hover",
        varName: "--logik-accent-hover",
        hex: "#0038CC",
        usage: "Estado hover/pressed en CTAs primarios",
      },
      {
        name: "Cian Algoritmo",
        varName: "--logik-cyan",
        hex: "#38BDF8",
        usage: "Trazos internos de circuito, acentos secundarios y shimmer TV",
      },
    ],
  },
  {
    title: "Modo Claro Operativo (POS, Inventario, Contabilidad, Taller)",
    description:
      "Máxima claridad y legibilidad para operación continua y hojas de impresión.",
    tokens: [
      {
        name: "Fondo Operativo",
        varName: "--logik-bg",
        hex: "#F6F8FB",
        usage: "Fondo general de vistas operativas",
      },
      {
        name: "Blanco Puro",
        varName: "--logik-surface",
        hex: "#FFFFFF",
        usage: "Tarjetas, modales y hojas de impresión",
      },
      {
        name: "Borde Fino",
        varName: "--logik-border",
        hex: "#E2E8F0",
        usage: "Bordes 1px en modo claro",
      },
      {
        name: "Texto Secundario",
        varName: "--text-secondary",
        hex: "#475569",
        usage: "Subtítulos, etiquetas y contexto",
      },
    ],
  },
];

const CORPORATE_TEMPLATES = [
  {
    title: "1. Factura / Presupuesto",
    desc: "RIF, tasa BCV, tabla por S/N, desglose Trade-in, IVA 16%, Total USD/Bs y pagos mixtos.",
    icon: Receipt,
  },
  {
    title: "2. Nota de Entrega",
    desc: "Equipo con S/N, grado estético A+/A/B, accesorios, checklist de conformidad, garantía 180d y doble firma.",
    icon: FileText,
  },
  {
    title: "3. Orden de Despacho",
    desc: "N° despacho, courier/motorizado, guía, precinto de seguridad, bultos S/N y firmas almacén/transporte.",
    icon: Truck,
  },
  {
    title: "4. Orden de Servicio Técnico",
    desc: "Folio #LGK-XXXX, QR/enlace /seguimiento/[code], inspección de ingreso, falla y presupuesto.",
    icon: Wrench,
  },
  {
    title: "5. Certificado de Garantía Refurbished",
    desc: "Serial S/N, grado estético, salud de batería, vigencia 180d, cobertura/exclusiones y sello isotipo K.",
    icon: ShieldCheck,
  },
];

export default function BrandKitPage() {
  const [copiedHex, setCopiedHex] = React.useState<string | null>(null);

  const handleCopy = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
    } catch {
      // ignore
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="brand" dot={false}>
              Identidad Oficial Definitiva · Laboratorio Algorítmico
            </Badge>
          </div>
          <h1>Brand Kit Oficial · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Negro Laboratorio <code className="font-mono">#090D0B</code>, Azul
            Eléctrico <code className="font-mono">#0047FF</code> y Cian
            Algoritmo <code className="font-mono">#38BDF8</code> con{" "}
            <strong>Plus Jakarta Sans</strong>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/print-center">
            <Button variant="secondary" size="sm" shape="pill">
              <Printer className="h-3.5 w-3.5" />
              5 Plantillas de Impresión
            </Button>
          </Link>
          <Link href="/tv-estadio">
            <Button variant="primary" size="sm" shape="pill">
              Ver TV Estadio
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* 1. Logotipo Algorítmico e Isotipo */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#0047FF]" />
          <h2>Logotipo Algorítmico (&lt;LogikLogo /&gt;) e Isotipo K (&lt;LogikIsotipo /&gt;)</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {/* Oscuro */}
          <div className="rounded-2xl border border-[#1F2933] bg-[#090D0B] p-6 space-y-5 text-white">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#38BDF8]">
              theme=&quot;dark&quot; · Sidebar / TV / Membrete
            </span>
            <div className="flex items-center justify-around gap-4 rounded-xl border border-[#1F2933] bg-[#12171A] p-6">
              <LogikLogo theme="dark" size="md" showAccentRule />
              <LogikIsotipo theme="dark" size="lg" />
            </div>
            <p className="text-xs text-[#94A3B8]">
              &ldquo;LOGI&rdquo; en blanco puro con microtrazo cian + &ldquo;K&rdquo; en
              Azul Eléctrico <code className="font-mono text-[#38BDF8]">#0047FF</code>.
            </p>
          </div>

          {/* Claro */}
          <Card padding="lg" className="space-y-5">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#0047FF]">
              theme=&quot;light&quot; · Facturas &amp; UI Clara
            </span>
            <div className="flex items-center justify-around gap-4 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-6">
              <LogikLogo theme="light" size="md" showAccentRule />
              <LogikIsotipo theme="light" size="lg" />
            </div>
            <p className="text-xs text-[#475569]">
              Versión plana de alto contraste para documentos A4 / Media Carta.
            </p>
          </Card>

          {/* Monocromático Térmica */}
          <Card padding="lg" className="space-y-5">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-[#475569]">
              theme=&quot;mono&quot; · Impresora Térmica 58mm
            </span>
            <div className="flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-6">
              <LogikLogo theme="mono" size="md" showAccentRule />
            </div>
            <p className="text-xs text-[#475569]">
              Tinta negra sólida <code className="font-mono">#090D0B</code> para
              etiquetas térmicas y tickets B/N.
            </p>
          </Card>
        </div>
      </section>

      {/* 2. Paleta Oficial */}
      <section className="space-y-5">
        <h2>Tokens de Color Oficiales</h2>
        {PALETTE_GROUPS.map((group) => (
          <div key={group.title} className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#090D0B]">{group.title}</h3>
              <p className="text-xs text-[#475569]">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {group.tokens.map((t) => (
                <button
                  key={t.varName}
                  type="button"
                  onClick={() => void handleCopy(t.hex)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-left transition-all hover:border-[#0047FF]"
                >
                  <div
                    className="h-16 w-full border-b border-[#E2E8F0]"
                    style={{ backgroundColor: t.hex }}
                  />
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#090D0B]">
                        {t.name}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#0047FF]">
                        {copiedHex === t.hex ? (
                          <>
                            <Check className="h-3 w-3" />
                            Copiado
                          </>
                        ) : (
                          <>
                            {t.hex}
                            <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </>
                        )}
                      </span>
                    </div>
                    <p className="font-mono text-[10px] text-[#94A3B8]">
                      var({t.varName})
                    </p>
                    <p className="text-[11px] text-[#475569]">{t.usage}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* 3. Tipografía */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Type className="h-4 w-4 text-[#0047FF]" />
          <h2>Sistema Tipográfico</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card padding="lg" className="space-y-2">
            <span className="field-label">Display · --font-display</span>
            <p className="font-display text-2xl font-extrabold tracking-tight text-[#090D0B]">
              Plus Jakarta Sans
            </p>
            <p className="text-xs text-[#475569]">
              Weights 700 / 800 con <code className="font-mono">tracking-tight</code>.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <span className="field-label">UI &amp; Tablas · --font-sans</span>
            <p className="font-sans text-2xl font-semibold text-[#090D0B]">
              Inter Variable
            </p>
            <p className="text-xs text-[#475569]">
              Weights 400 / 500 / 600 para máxima legibilidad operativa.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <span className="field-label">Datos &amp; Cifras · --font-mono</span>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#0047FF]">
              $4,280.00
            </p>
            <p className="text-xs text-[#475569]">
              JetBrains Mono con <code className="font-mono">tabular-nums</code>.
            </p>
          </Card>
        </div>
      </section>

      {/* 4. Vista previa de las 5 Plantillas Corporativas */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Printer className="h-4 w-4 text-[#0047FF]" />
            <h2>5 Plantillas Corporativas de Impresión (Membrete #090D0B + #0047FF/#38BDF8)</h2>
          </div>
          <Link href="/print-center">
            <Button variant="primary" size="sm" shape="pill">
              Abrir Centro de Impresión
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {CORPORATE_TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            return (
              <Link
                key={tpl.title}
                href="/print-center"
                className="group rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden hover:border-[#0047FF] transition-all"
              >
                <div className="relative h-14 w-full overflow-hidden">
                  <svg
                    viewBox="0 0 400 70"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 0 H400 V40 H218 L196 60 H0 Z"
                      fill="#050A12"
                    />
                    <path
                      d="M235 12 H325 L336 22 H390 M265 28 H350 L362 18 H400"
                      fill="none"
                      stroke="#38BDF8"
                      strokeOpacity="0.35"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M0 62 H197 L219 42 H400"
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="3"
                    />
                  </svg>
                  <div className="relative z-10 flex items-center justify-between h-full px-3.5 pb-1">
                    <LogikLogo theme="dark" size="sm" />
                    <Icon className="h-4 w-4 text-[#38BDF8] -mt-3" />
                  </div>
                </div>
                <div className="p-4 pt-2 space-y-1">
                  <p className="text-sm font-bold text-[#090D0B] group-hover:text-[#0047FF]">
                    {tpl.title}
                  </p>
                  <p className="text-xs text-[#475569]">{tpl.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
