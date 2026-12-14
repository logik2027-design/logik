"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight,
  MessageCircle,
  Printer,
  ShieldCheck,
  X,
  CheckCircle2,
} from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Button, Card } from "@/components/ui";
import {
  CertificationBadge,
  HardwareSpecBar,
  RefurbishedChecklist,
} from "@/components/logik";
import { RefurbishedCertPrint } from "@/components/print";
import { getLaptopBySlug } from "@/lib/catalog-data";
import { formatCurrency } from "@/lib/utils";

export default function LaptopDetailPage() {
  const params = useParams<{ slug: string }>();
  const laptop = getLaptopBySlug(params.slug);
  const [showCertPrint, setShowCertPrint] = React.useState(false);

  if (!laptop) {
    return (
      <div className="min-h-screen bg-[#F7F8F7] flex items-center justify-center p-6">
        <Card padding="lg" className="max-w-md w-full text-center space-y-4">
          <h1>Equipo no encontrado</h1>
          <p className="text-sm text-[#4B5550]">
            Esta laptop ya no está disponible o el enlace es incorrecto.
          </p>
          <Link href="/catalogo" className="inline-block">
            <Button variant="primary" shape="pill">
              Volver al Catálogo
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const casheaDownPayment = laptop.priceUsd * 0.4;
  const casheaInstallment = (laptop.priceUsd * 0.6) / 3;

  const waHref = `https://wa.me/584125550100?text=${encodeURIComponent(
    `Hola equipo LogiK, quiero reservar o consultar sobre la ${laptop.brand} ${laptop.model} (${laptop.sku}, S/N ${laptop.serial}) publicada en ${formatCurrency(laptop.priceUsd)}.`
  )}`;

  if (showCertPrint) {
    return (
      <div className="min-h-screen bg-[#ECEFED] p-4 sm:p-8 print:bg-white print:p-0">
        <div className="mx-auto max-w-[210mm] space-y-4 print:max-w-none print:space-y-0">
          <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE1DD] bg-white px-5 py-3.5 shadow-sm">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowCertPrint(false)}
            >
              <X className="h-4 w-4" />
              Volver a la ficha
            </Button>
            <Button
              variant="primary"
              shape="pill"
              onClick={() => window.print()}
            >
              <Printer className="h-4 w-4" />
              Imprimir / Guardar PDF
            </Button>
          </div>

          <div className="overflow-x-auto print:overflow-visible">
            <div className="mx-auto w-fit print:w-auto">
              <RefurbishedCertPrint
                paperSize="A4"
                data={{
                  folio: `#LGK-CR-${laptop.serial.slice(-4)}`,
                  issuedAt: "30/11/2026 · 09:00 AM",
                  model: `${laptop.brand} ${laptop.model} (${laptop.useCase})`,
                  serial: laptop.serial,
                  sku: laptop.sku,
                  grade: laptop.printGrade,
                  specs: {
                    processor: laptop.specs.processorFull,
                    ram: laptop.specs.ramFull,
                    storage: laptop.specs.storageFull,
                    display: laptop.specs.display,
                    graphics: laptop.specs.graphics,
                    battery: `${laptop.specs.batteryHealth}% Capacidad Real · ${laptop.specs.batteryCycles} ciclos`,
                  },
                  inspections: laptop.inspections,
                  certifierName: "Ing. Marco Rojas",
                  certificationDate: "30/11/2026",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F7] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#DCE1DD] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/catalogo" className="flex items-center">
            <LogikLogo theme="light" size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/catalogo"
              className="text-xs font-semibold text-[#4B5550] hover:text-[#090D0B]"
            >
              Catálogo
            </Link>
            <a href={waHref} target="_blank" rel="noreferrer">
              <Button variant="primary" size="sm" shape="pill">
                <MessageCircle className="h-3.5 w-3.5" />
                Hablar con un asesor
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs font-medium text-[#4B5550]">
          <Link href="/catalogo" className="hover:text-[#2D5A00]">
            Catálogo Certificado
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#828D87]" />
          <span className="font-semibold text-[#090D0B]">
            {laptop.brand} {laptop.model}
          </span>
        </nav>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left 7 cols: Identity, Specs & Checklist */}
          <div className="space-y-6 lg:col-span-7">
            <Card padding="lg" className="space-y-5">
              <CertificationBadge grade={laptop.grade} />

              <div className="space-y-2">
                <p className="font-mono text-xs text-[#828D87] tabular-nums">
                  {laptop.sku} · S/N {laptop.serial}
                </p>
                <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#090D0B]">
                  {laptop.brand} {laptop.model}
                </h1>
                <p className="text-sm leading-relaxed text-[#4B5550]">
                  {laptop.tagline}
                </p>
              </div>

              <HardwareSpecBar
                processor={laptop.specs.processor}
                ram={laptop.specs.ram}
                storage={laptop.specs.storage}
                batteryHealth={laptop.specs.batteryHealth}
              />

              {/* Checklist de 4 puntos */}
              <div className="rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="field-label">
                    Verificación en Taller LogiK
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#2D5A00]">
                    10/10 pruebas aprobadas
                  </span>
                </div>
                <RefurbishedChecklist />
              </div>
            </Card>

            {/* Full Technical Table */}
            <Card padding="lg" className="space-y-4">
              <h2>Especificaciones Técnicas Verificadas</h2>
              <dl className="divide-y divide-[#ECEFED] text-sm">
                {[
                  ["Procesador", laptop.specs.processorFull],
                  ["Memoria RAM", laptop.specs.ramFull],
                  ["Almacenamiento", laptop.specs.storageFull],
                  ["Pantalla", laptop.specs.display],
                  ["Gráficos", laptop.specs.graphics],
                  [
                    "Batería",
                    `${laptop.specs.batteryHealth}% capacidad real (${laptop.specs.batteryCycles} ciclos)`,
                  ],
                  [
                    "Garantía LogiK",
                    `${laptop.warrantyMonths} meses por escrito en laboratorio propio`,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#4B5550]">
                      {label}
                    </dt>
                    <dd className="font-mono text-xs font-medium text-[#090D0B] sm:col-span-2">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Card>
          </div>

          {/* Right 5 cols: Pricing, Cashea & Lab Certificate */}
          <div className="space-y-5 lg:col-span-5 lg:sticky lg:top-24">
            <Card padding="lg" className="space-y-5">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <span className="field-label block">Precio Contado</span>
                  <p className="font-mono text-4xl font-semibold tracking-tight tabular-nums text-[#090D0B] mt-1">
                    {formatCurrency(laptop.priceUsd)}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {laptop.stockCount} disponibles
                </span>
              </div>

              {/* Cashea breakdown */}
              <div className="rounded-xl border border-[#C6EB73] bg-[#F2FFD6]/60 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#2D5A00]">
                    Financiamiento Cashea disponible
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#2D5A00]">
                    Sin interés
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1 font-mono text-xs tabular-nums">
                  <div>
                    <span className="text-[10px] font-sans uppercase text-[#4B5550] block">
                      Inicial (40%)
                    </span>
                    <strong className="text-[#090D0B] text-sm">
                      {formatCurrency(casheaDownPayment)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] font-sans uppercase text-[#4B5550] block">
                      3 Cuotas de
                    </span>
                    <strong className="text-[#090D0B] text-sm">
                      {formatCurrency(casheaInstallment)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <a href={waHref} target="_blank" rel="noreferrer" className="block">
                  <Button variant="primary" size="lg" shape="pill" fullWidth>
                    <MessageCircle className="h-4 w-4" />
                    Hablar con un asesor por WhatsApp
                  </Button>
                </a>
                <Button
                  variant="secondary"
                  size="lg"
                  shape="pill"
                  fullWidth
                  onClick={() => setShowCertPrint(true)}
                >
                  <Printer className="h-4 w-4" />
                  Ver Certificado de Laboratorio (PDF)
                </Button>
              </div>

              <div className="border-t border-[#ECEFED] pt-4 flex items-start gap-2.5 text-xs text-[#4B5550]">
                <ShieldCheck className="h-4 w-4 text-[#2D5A00] shrink-0 mt-0.5" />
                <p>
                  Incluye cargador original verificado, sistema operativo limpio
                  y <strong>{laptop.warrantyMonths} meses de garantía escrita</strong>{" "}
                  directamente en Taller LogiK.
                </p>
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
