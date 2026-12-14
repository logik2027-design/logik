"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Layers, ShieldCheck, Type } from "lucide-react";
import { LogikIsotipo, LogikLogo } from "@/components/brand/LogikLogo";
import { Badge, Button, Card } from "@/components/ui";

const PALETTE_GROUPS = [
  {
    title: "Modo Claro Operativo (Base Aireada — POS, Taller, Tablas)",
    description:
      "Superficies limpias de alta legibilidad para lectura diaria y control operativo.",
    tokens: [
      {
        name: "Blanco Técnico",
        varName: "--logik-bg",
        hex: "#F7F8F7",
        usage: "Fondo general de vistas operativas",
      },
      {
        name: "Blanco Puro",
        varName: "--logik-surface",
        hex: "#FFFFFF",
        usage: "Tarjetas, modales y fichas técnicas",
      },
      {
        name: "Gris Laboratorio",
        varName: "--logik-subtle",
        hex: "#ECEFED",
        usage: "Inputs, pills de specs y encabezados de tabla",
      },
      {
        name: "Borde Fino",
        varName: "--logik-border",
        hex: "#DCE1DD",
        usage: "Borde fino 1px en modo claro",
      },
    ],
  },
  {
    title: "Negro Profundo (Sidebar, Login, Modo TV y Alto Contraste)",
    description:
      "Grafito-verde profundo de precisión técnica para navegación, login y pantallas broadcast.",
    tokens: [
      {
        name: "Negro Profundo",
        varName: "--logik-ink",
        hex: "#090D0B",
        usage: "Textos principales, sidebar, login y /tv-estadio",
      },
      {
        name: "Superficie Oscura",
        varName: "--logik-surface-dark",
        hex: "#121815",
        usage: "Tarjetas sobre secciones oscuras y modo TV",
      },
      {
        name: "Borde Oscuro",
        varName: "--logik-border-dark",
        hex: "#222B26",
        usage: "Líneas divisorias en modo oscuro",
      },
      {
        name: "Texto Secundario",
        varName: "--text-secondary",
        hex: "#4B5550",
        usage: "Subtítulos y etiquetas",
      },
      {
        name: "Texto Muted",
        varName: "--text-muted",
        hex: "#828D87",
        usage: "Placeholders y metadata",
      },
    ],
  },
  {
    title: "10% — Acento Oficial: Lima Ácido (#B6FF00)",
    description:
      "Botones primarios, trazos diagonales de la K en el logo, barra de meta TV y estados activos.",
    tokens: [
      {
        name: "Lima Ácido",
        varName: "--logik-accent",
        hex: "#B6FF00",
        usage: "CTAs primarios (siempre texto #090D0B font-bold)",
      },
      {
        name: "Lima Hover",
        varName: "--logik-accent-hover",
        hex: "#A1E600",
        usage: "Hover / active en botones primarios",
      },
      {
        name: "Lima Suave",
        varName: "--logik-accent-soft",
        hex: "#F2FFD6",
        usage: "Fondo pastel para filas y badges seleccionados",
      },
      {
        name: "Verde Técnico (Texto)",
        varName: "--logik-accent-text-on-light",
        hex: "#2D5A00",
        usage: "Texto de acento legible sobre fondo blanco",
      },
    ],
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
              Laboratorio de Precisión · Negro Profundo + Lima Ácido
            </Badge>
          </div>
          <h1>Brand Kit Oficial · LogiK</h1>
          <p className="mt-1 text-sm text-[#4B5550]">
            Identidad de alta precisión: Blanco Técnico{" "}
            <code className="font-mono">#F7F8F7</code>, Negro Profundo{" "}
            <code className="font-mono">#090D0B</code> y Lima Ácido{" "}
            <code className="font-mono">#B6FF00</code> con{" "}
            <strong>Space Grotesk</strong>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/print-center">
            <Button variant="secondary" size="sm" shape="pill">
              Centro de Impresión
              <ArrowRight className="h-3.5 w-3.5" />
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

      {/* Regla Crítica de Contraste */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#222B26] bg-[#090D0B] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#B6FF00] mt-0.5" />
          <div>
            <p className="font-display text-sm font-bold text-white">
              Regla Crítica de Contraste (Obligatoria)
            </p>
            <p className="text-xs text-[#828D87] mt-0.5">
              Sobre cualquier fondo <code className="font-mono text-[#B6FF00]">#B6FF00</code>,
              el texto e íconos son siempre{" "}
              <strong className="text-white">Negro Profundo #090D0B (font-bold)</strong>.
              Sobre fondo blanco, el texto de acento usa{" "}
              <code className="font-mono text-[#B6FF00]">#2D5A00</code>.
            </p>
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center rounded-full bg-[#B6FF00] px-4 py-2 font-mono text-xs font-bold text-[#090D0B]">
          #090D0B sobre #B6FF00 ✓
        </span>
      </div>

      {/* 1. Logotipo e Isotipo */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#2D5A00]" />
          <h2>Logotipo (&lt;LogikLogo /&gt;) e Isotipo 1:1 (&lt;LogikIsotipo /&gt;)</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card padding="lg" className="bg-[#F7F8F7] border-[#DCE1DD] space-y-6">
            <div className="flex items-center justify-between">
              <span className="field-label">Modo Claro (Sobre #F7F8F7 / #FFFFFF)</span>
              <span className="font-mono text-[11px] text-[#4B5550]">theme=&quot;light&quot;</span>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-2xl border border-[#DCE1DD] bg-white p-8">
              <LogikLogo theme="light" size="lg" showAccentRule />
              <div className="flex items-center gap-3">
                <LogikIsotipo theme="light" size="lg" />
                <LogikIsotipo theme="light" size="md" />
                <LogikIsotipo theme="light" size="sm" />
              </div>
            </div>
            <p className="text-xs text-[#4B5550]">
              Trazos diagonales de la <strong>K</strong> en Lima Ácido{" "}
              <code className="font-mono">#B6FF00</code> con definición precisa
              en pantallas e impresión.
            </p>
          </Card>

          <div className="rounded-2xl border border-[#222B26] bg-[#090D0B] p-6 space-y-6 text-white">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#828D87]">
                Modo Oscuro (Sidebar, Login &amp; TV Estadio #090D0B)
              </span>
              <span className="font-mono text-[11px] text-[#828D87]">theme=&quot;dark&quot;</span>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-2xl border border-[#222B26] bg-[#121815] p-8">
              <LogikLogo theme="dark" size="lg" showAccentRule />
              <div className="flex items-center gap-3">
                <LogikIsotipo theme="dark" size="lg" />
                <LogikIsotipo theme="dark" size="md" />
                <LogikIsotipo theme="dark" size="sm" />
              </div>
            </div>
            <p className="text-xs text-[#828D87]">
              El isotipo cuadrado 1:1 en modo oscuro se usa en el ícono PWA (
              <code className="font-mono text-[#B6FF00]">manifest.json</code>),
              favicon y sellos de garantía.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Paleta */}
      <section className="space-y-5">
        <h2>Paleta Oficial (60-30-10)</h2>
        {PALETTE_GROUPS.map((group) => (
          <div key={group.title} className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#090D0B]">{group.title}</h3>
              <p className="text-xs text-[#4B5550]">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {group.tokens.map((t) => (
                <button
                  key={t.varName}
                  type="button"
                  onClick={() => void handleCopy(t.hex)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#DCE1DD] bg-white text-left transition-all hover:border-[#2D5A00]"
                >
                  <div
                    className="h-16 w-full border-b border-[#DCE1DD]"
                    style={{ backgroundColor: t.hex }}
                  />
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#090D0B]">
                        {t.name}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#2D5A00]">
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
                    <p className="font-mono text-[10px] text-[#828D87]">
                      var({t.varName})
                    </p>
                    <p className="text-[11px] text-[#4B5550]">{t.usage}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* 3. Dupla Tipográfica */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Type className="h-4 w-4 text-[#2D5A00]" />
          <h2>Sistema Tipográfico</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card padding="lg" className="space-y-2">
            <span className="field-label">Display · --font-display</span>
            <p className="font-display text-2xl font-bold tracking-tight text-[#090D0B]">
              Space Grotesk
            </p>
            <p className="text-xs text-[#4B5550]">
              Weights 600 / 700 con <code className="font-mono">tracking-tight</code>.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <span className="field-label">UI &amp; Cuerpo · --font-sans</span>
            <p className="font-sans text-2xl font-semibold text-[#090D0B]">
              Inter Variable
            </p>
            <p className="text-xs text-[#4B5550]">
              Weights 400 / 500 / 600 para tablas y formularios densos.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <span className="field-label">Datos &amp; Cifras · --font-mono</span>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#2D5A00]">
              $4,280.00
            </p>
            <p className="text-xs text-[#4B5550]">
              JetBrains Mono con <code className="font-mono">tabular-nums</code>.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
