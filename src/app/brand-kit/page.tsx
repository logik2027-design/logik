"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Layers, Type } from "lucide-react";
import { LogikIsotipo, LogikLogo } from "@/components/brand/LogikLogo";
import { Badge, Button, Card } from "@/components/ui";

const PALETTE_GROUPS = [
  {
    title: "60% — Base Clara y Aireada",
    description:
      "Fondo principal, superficies de tarjetas, modales y controles limpios.",
    tokens: [
      {
        name: "Blanco Hueso",
        varName: "--logik-bg",
        hex: "#F4F4F0",
        usage: "Fondo general de la app, POS y vistas",
      },
      {
        name: "Blanco Puro",
        varName: "--logik-surface",
        hex: "#FFFFFF",
        usage: "Tarjetas, modales y fichas técnicas",
      },
      {
        name: "Gris Aluminio",
        varName: "--logik-subtle",
        hex: "#E5E5E0",
        usage: "Inputs, pills de specs y encabezados de tabla",
      },
      {
        name: "Borde Fino",
        varName: "--logik-border",
        hex: "#D6D6CE",
        usage: "Líneas divisorias 1px en modo claro",
      },
    ],
  },
  {
    title: "30% — Autoridad y Contraste",
    description:
      "Sidebar fija, textos principales, jerarquía tipográfica y Modo TV Estadio.",
    tokens: [
      {
        name: "Negro Carbón",
        varName: "--logik-ink",
        hex: "#141414",
        usage: "Textos principales, sidebar fija y fondo /tv-estadio",
      },
      {
        name: "Superficie Oscura",
        varName: "--logik-surface-dark",
        hex: "#1C1C1A",
        usage: "Tarjetas sobre modo oscuro y TV Estadio",
      },
      {
        name: "Borde Oscuro",
        varName: "--logik-border-dark",
        hex: "#2E2E2B",
        usage: "Divisores en Sidebar y Broadcast",
      },
      {
        name: "Texto Secundario",
        varName: "--text-secondary",
        hex: "#52524E",
        usage: "Subtítulos, etiquetas y contexto",
      },
      {
        name: "Texto Muted",
        varName: "--text-muted",
        hex: "#8A8A84",
        usage: "Placeholders y metadata",
      },
    ],
  },
  {
    title: "10% — Acento Oficial (Naranja Señal)",
    description:
      "Conversión, corchete del logotipo, estados activos, barra de meta TV y sellos de impresión.",
    tokens: [
      {
        name: "Naranja Señal",
        varName: "--logik-accent",
        hex: "#FF4500",
        usage: "Botones primarios, corchete [, barra shimmer TV",
      },
      {
        name: "Naranja Hover",
        varName: "--logik-accent-hover",
        hex: "#E03D00",
        usage: "Estado hover/pressed en CTAs",
      },
      {
        name: "Naranja Suave",
        varName: "--logik-accent-soft",
        hex: "#FFF0EB",
        usage: "Fondos pastel de badges y selecciones activas",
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
              Sistema Industrial Suizo · 60-30-10
            </Badge>
          </div>
          <h1>Brand Kit Oficial · LogiK</h1>
          <p className="mt-1 text-sm text-[#52524E]">
            Identidad visual unificada: Blanco Hueso{" "}
            <code className="font-mono">#F4F4F0</code>, Negro Carbón{" "}
            <code className="font-mono">#141414</code> y Naranja Señal{" "}
            <code className="font-mono">#FF4500</code> con tipografía{" "}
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

      {/* 1. Logotipo e Isotipo */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#FF4500]" />
          <h2>Logotipo (&lt;LogikLogo /&gt;) e Isotipo 1:1 (&lt;LogikIsotipo /&gt;)</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Versión Clara */}
          <Card padding="lg" className="bg-[#F4F4F0] border-[#D6D6CE] space-y-6">
            <div className="flex items-center justify-between">
              <span className="field-label">Modo Claro (Sobre #F4F4F0 / #FFFFFF)</span>
              <span className="font-mono text-[11px] text-[#52524E]">theme=&quot;light&quot;</span>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-2xl border border-[#D6D6CE] bg-white p-8">
              <LogikLogo theme="light" size="lg" showAccentRule />
              <div className="flex items-center gap-3">
                <LogikIsotipo theme="light" size="lg" />
                <LogikIsotipo theme="light" size="md" />
                <LogikIsotipo theme="light" size="sm" />
              </div>
            </div>
            <p className="text-xs text-[#52524E]">
              Firma visual: corchete técnico sólido{" "}
              <code className="font-mono font-bold text-[#FF4500]">[</code> en
              Naranja Señal abrazando la &ldquo;L&rdquo; geométrica robusta.
            </p>
          </Card>

          {/* Versión Oscura */}
          <div className="rounded-2xl border border-[#2E2E2B] bg-[#141414] p-6 space-y-6 text-white">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A8A84]">
                Modo Oscuro (Sidebar &amp; TV Estadio #141414)
              </span>
              <span className="font-mono text-[11px] text-[#8A8A84]">theme=&quot;dark&quot;</span>
            </div>
            <div className="flex flex-wrap items-center justify-around gap-6 rounded-2xl border border-[#2E2E2B] bg-[#1C1C1A] p-8">
              <LogikLogo theme="dark" size="lg" showAccentRule />
              <div className="flex items-center gap-3">
                <LogikIsotipo theme="dark" size="lg" />
                <LogikIsotipo theme="dark" size="md" />
                <LogikIsotipo theme="dark" size="sm" />
              </div>
            </div>
            <p className="text-xs text-[#8A8A84]">
              El isotipo cuadrado 1:1 en modo oscuro se utiliza en el ícono PWA
              (<code className="font-mono text-white">manifest.json</code>),
              favicon y sellos de certificación.
            </p>
          </div>
        </div>
      </section>

      {/* 2. Paleta 60-30-10 */}
      <section className="space-y-5">
        <h2>Paleta de Colores (Regla 60-30-10)</h2>
        {PALETTE_GROUPS.map((group) => (
          <div key={group.title} className="space-y-3">
            <div>
              <h3 className="text-sm font-bold text-[#141414]">{group.title}</h3>
              <p className="text-xs text-[#52524E]">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {group.tokens.map((t) => (
                <button
                  key={t.varName}
                  type="button"
                  onClick={() => void handleCopy(t.hex)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#D6D6CE] bg-white text-left transition-all hover:border-[#FF4500]"
                >
                  <div
                    className="h-16 w-full border-b border-[#D6D6CE]"
                    style={{ backgroundColor: t.hex }}
                  />
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#141414]">
                        {t.name}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#FF4500]">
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
                    <p className="font-mono text-[10px] text-[#8A8A84]">
                      var({t.varName})
                    </p>
                    <p className="text-[11px] text-[#52524E]">{t.usage}</p>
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
          <Type className="h-4 w-4 text-[#FF4500]" />
          <h2>Sistema Tipográfico Industrial</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card padding="lg" className="space-y-2">
            <span className="field-label">Display · --font-display</span>
            <p className="font-display text-2xl font-bold tracking-tight text-[#141414]">
              Space Grotesk
            </p>
            <p className="text-xs text-[#52524E]">
              Weights 600 / 700 con <code className="font-mono">tracking-tight</code>.
              Títulos, encabezados y marcas de sección.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <span className="field-label">UI &amp; Cuerpo · --font-sans</span>
            <p className="font-sans text-2xl font-semibold text-[#141414]">
              Inter Variable
            </p>
            <p className="text-xs text-[#52524E]">
              Weights 400 / 500 / 600. Máxima legibilidad en tablas, formularios
              y flujos operativos.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <span className="field-label">Datos &amp; Cifras · --font-mono</span>
            <p className="font-mono text-2xl font-semibold tabular-nums text-[#FF4500]">
              $4,280.00
            </p>
            <p className="text-xs text-[#52524E]">
              JetBrains Mono con <code className="font-mono">tabular-nums</code>{" "}
              obligatorio en precios, tasas BCV, S/N y folios.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
}
