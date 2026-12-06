"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  MessageCircle,
  ShieldCheck,
  ClipboardCheck,
  Cpu,
  ArrowRight,
  SlidersHorizontal,
  Download,
} from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Button, Card, Input } from "@/components/ui";
import { downloadCsv } from "@/components/store/StoreProvider";
import {
  CertificationBadge,
  HardwareSpecBar,
  type RefurbishedGrade,
} from "@/components/logik";
import {
  CERTIFIED_LAPTOPS,
  type UseCaseTag,
} from "@/lib/catalog-data";
import { cn, formatCurrency } from "@/lib/utils";

const GRADE_FILTERS: ("Todos" | RefurbishedGrade)[] = [
  "Todos",
  "Grado A+",
  "Grado A",
  "Empresarial",
];

const RAM_FILTERS: ("Todas" | 16 | 32)[] = ["Todas", 16, 32];

const USE_CASES: ("Todos" | UseCaseTag)[] = [
  "Todos",
  "Oficina & Estudio",
  "Desarrollo",
  "Ejecutivo",
  "Diseño / CAD",
];

export default function CatalogoPage() {
  const [query, setQuery] = React.useState("");
  const [gradeFilter, setGradeFilter] = React.useState<
    "Todos" | RefurbishedGrade
  >("Todos");
  const [ramFilter, setRamFilter] = React.useState<"Todas" | 16 | 32>("Todas");
  const [useCaseFilter, setUseCaseFilter] = React.useState<
    "Todos" | UseCaseTag
  >("Todos");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return CERTIFIED_LAPTOPS.filter((laptop) => {
      const matchesGrade =
        gradeFilter === "Todos" || laptop.grade === gradeFilter;
      const matchesRam =
        ramFilter === "Todas" || laptop.specs.ramGb === ramFilter;
      const matchesUse =
        useCaseFilter === "Todos" || laptop.useCase === useCaseFilter;
      const matchesQuery =
        !q ||
        `${laptop.brand} ${laptop.model}`.toLowerCase().includes(q) ||
        laptop.specs.processorFull.toLowerCase().includes(q) ||
        laptop.sku.toLowerCase().includes(q);
      return matchesGrade && matchesRam && matchesUse && matchesQuery;
    });
  }, [query, gradeFilter, ramFilter, useCaseFilter]);

  const hasActiveFilters =
    query.trim() !== "" ||
    gradeFilter !== "Todos" ||
    ramFilter !== "Todas" ||
    useCaseFilter !== "Todos";

  const handleExportCsv = () => {
    downloadCsv(
      "catalogo-certificado-logik.csv",
      [
        "SKU",
        "Marca",
        "Modelo",
        "Grado",
        "Procesador",
        "RAM",
        "Almacenamiento",
        "Batería",
        "Uso Recomendado",
        "Disponibles",
        "Precio Contado USD",
        "Inicial Cashea 40% USD",
      ],
      filtered.map((l) => [
        l.sku,
        l.brand,
        l.model,
        l.grade,
        l.specs.processorFull,
        l.specs.ram,
        l.specs.storage,
        l.specs.batteryHealth,
        l.useCase,
        l.stockCount,
        l.priceUsd.toFixed(2),
        (l.priceUsd * 0.4).toFixed(2),
      ])
    );
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      {/* Public Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/catalogo" className="flex items-center">
            <LogikLogo theme="light" size="sm" />
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/seguimiento/LGK-ST-0148"
              className="hidden sm:inline-flex text-xs font-semibold text-[#475569] hover:text-[#0A0A0A] transition-colors px-2 py-1"
            >
              Seguir mi Orden
            </Link>
            <Link
              href="/taller"
              className="text-xs font-semibold text-[#475569] hover:text-[#0052FF] transition-colors px-2 py-1"
            >
              Panel Interno
            </Link>
            <a
              href="https://wa.me/584125550100?text=Hola%20LogiK%2C%20quisiera%20asesor%C3%ADa%20para%20elegir%20una%20laptop%20empresarial%20certificada."
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="primary" size="sm" shape="pill">
                <MessageCircle className="h-3.5 w-3.5" />
                Asesoría
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Hero Industrial Suizo */}
      <section className="bg-[#0A0A0A] text-white border-b border-[#1E293B]">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="max-w-3xl space-y-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#0052FF]">
              LogiK · Catálogo Certificado
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
              Laptops empresariales con criterio técnico.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300 max-w-2xl">
              Equipos corporativos ThinkPad, Latitude y EliteBook sometidos a
              nuestro protocolo de 10 puntos en laboratorio. Sin sorpresas, con
              pasta térmica nueva, batería medida y garantía escrita directa.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#1E293B] bg-[#14161A] p-4 flex items-start gap-3">
              <ClipboardCheck className="h-5 w-5 text-[#0052FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">
                  Checklist de 10 puntos
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cada equipo incluye ficha de pruebas térmicas, SSD y batería.
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-[#1E293B] bg-[#14161A] p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-[#0052FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">
                  Garantía escrita 6 meses
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Respaldo real en Taller LogiK con certificado foliado.
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-[#1E293B] bg-[#14161A] p-4 flex items-start gap-3">
              <Cpu className="h-5 w-5 text-[#0052FF] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-white">
                  Asesoría sin presión
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Te recomendamos el equipo exacto para tu trabajo o carrera.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Filters + Catalog Grid */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        {/* Filter Card */}
        <Card padding="md" className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="w-full md:max-w-md">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por modelo, Intel i5/i7, Ryzen o SKU..."
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono text-[#475569]">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {filtered.length} de {CERTIFIED_LAPTOPS.length} equipos
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setGradeFilter("Todos");
                    setRamFilter("Todas");
                    setUseCaseFilter("Todos");
                  }}
                  className="font-semibold text-[#0052FF] hover:underline"
                >
                  Limpiar filtros
                </button>
              )}
              <Button variant="secondary" size="sm" onClick={handleExportCsv}>
                <Download className="h-3.5 w-3.5" />
                Exportar CSV/Excel
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-[#F1F5F9] pt-4 md:grid-cols-3">
            {/* Grado */}
            <div className="space-y-1.5">
              <span className="field-label block">Grado Estético</span>
              <div className="flex flex-wrap gap-1.5">
                {GRADE_FILTERS.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setGradeFilter(grade)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors",
                      gradeFilter === grade
                        ? "border-[#0052FF] bg-[#EBF2FF] text-[#0052FF]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0A0A0A]/30"
                    )}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* RAM */}
            <div className="space-y-1.5">
              <span className="field-label block">Memoria RAM</span>
              <div className="flex flex-wrap gap-1.5">
                {RAM_FILTERS.map((ram) => (
                  <button
                    key={String(ram)}
                    type="button"
                    onClick={() => setRamFilter(ram)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 font-mono text-xs font-semibold transition-colors",
                      ramFilter === ram
                        ? "border-[#0052FF] bg-[#EBF2FF] text-[#0052FF]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0A0A0A]/30"
                    )}
                  >
                    {ram === "Todas" ? "Todas" : `${ram}GB`}
                  </button>
                ))}
              </div>
            </div>

            {/* Uso Recomendado */}
            <div className="space-y-1.5">
              <span className="field-label block">Uso Recomendado</span>
              <div className="flex flex-wrap gap-1.5">
                {USE_CASES.map((uc) => (
                  <button
                    key={uc}
                    type="button"
                    onClick={() => setUseCaseFilter(uc)}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors",
                      useCaseFilter === uc
                        ? "border-[#0052FF] bg-[#EBF2FF] text-[#0052FF]"
                        : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#0A0A0A]/30"
                    )}
                  >
                    {uc}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <Card padding="lg" className="text-center py-14 space-y-3">
            <h2>No encontramos equipos con esos filtros</h2>
            <p className="text-sm text-[#475569]">
              Prueba ampliando la selección o escríbenos para verificar stock
              entrante en laboratorio.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((laptop) => {
              const casheaDownPayment = laptop.priceUsd * 0.4;
              const waHref = `https://wa.me/584125550100?text=${encodeURIComponent(
                `Hola LogiK, me interesa la ${laptop.brand} ${laptop.model} (${laptop.sku}) de ${formatCurrency(laptop.priceUsd)}.`
              )}`;

              return (
                <Card
                  key={laptop.slug}
                  padding="lg"
                  className="flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <CertificationBadge
                        grade={laptop.grade}
                        certifiedLabel="Certificada"
                      />
                      <span className="font-mono text-[11px] font-semibold text-[#047857] shrink-0">
                        {laptop.stockCount} disp.
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="font-mono text-[11px] text-[#94A3B8]">
                        {laptop.sku} · {laptop.useCase}
                      </p>
                      <Link
                        href={`/catalogo/${laptop.slug}`}
                        className="block group"
                      >
                        <h2 className="font-display text-lg font-extrabold tracking-tight text-[#0A0A0A] group-hover:text-[#0052FF] transition-colors">
                          {laptop.brand} {laptop.model}
                        </h2>
                      </Link>
                      <p className="text-xs leading-relaxed text-[#475569]">
                        {laptop.tagline}
                      </p>
                    </div>

                    <HardwareSpecBar
                      processor={laptop.specs.processor}
                      ram={laptop.specs.ram}
                      storage={laptop.specs.storage}
                      batteryHealth={laptop.specs.batteryHealth}
                    />
                  </div>

                  <div className="space-y-4 border-t border-[#F1F5F9] pt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="field-label block">Contado</span>
                        <p className="font-mono text-2xl font-semibold tabular-nums text-[#0A0A0A]">
                          {formatCurrency(laptop.priceUsd)}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0052FF] block">
                          Cashea Inicial
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#475569]">
                          {formatCurrency(casheaDownPayment)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Link href={`/catalogo/${laptop.slug}`}>
                        <Button
                          variant="secondary"
                          size="sm"
                          shape="pill"
                          fullWidth
                        >
                          Ver Ficha
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <a href={waHref} target="_blank" rel="noreferrer">
                        <Button
                          variant="primary"
                          size="sm"
                          shape="pill"
                          fullWidth
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Consultar
                        </Button>
                      </a>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 text-xs text-[#475569]">
          <div className="flex items-center gap-3">
            <LogikLogo theme="light" size="sm" />
            <span>· Tecnología con criterio</span>
          </div>
          <span className="font-mono">
            Garantía escrita 6 meses · Laboratorio propio
          </span>
        </div>
      </footer>
    </div>
  );
}
