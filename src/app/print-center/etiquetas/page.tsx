"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Printer, Tag } from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Button } from "@/components/ui";
import { useStore } from "@/components/store/StoreProvider";
import { cn, formatCurrency } from "@/lib/utils";

type LabelMode = "THERMAL_58x40" | "A4_GRID";

function BarcodeSvg({ value }: { value: string }) {
  // Generador determinista de barras tipo Code128 visual limpio para impresión láser/térmica
  const bars = React.useMemo(() => {
    const out: { x: number; w: number }[] = [];
    let x = 2;
    for (let i = 0; i < value.length; i++) {
      const code = value.charCodeAt(i);
      const w1 = (code % 3) + 1;
      const g1 = ((code >> 2) % 2) + 1;
      const w2 = ((code >> 3) % 2) + 1;
      out.push({ x, w: w1 });
      x += w1 + g1;
      out.push({ x, w: w2 });
      x += w2 + 1.5;
    }
    return { bars: out, totalW: Math.max(80, x + 2) };
  }, [value]);

  return (
    <svg
      viewBox={`0 0 ${bars.totalW} 26`}
      className="h-7 w-full"
      preserveAspectRatio="none"
      aria-label={`Código de barras ${value}`}
    >
      {bars.bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={26} fill="#141414" />
      ))}
    </svg>
  );
}

export default function EtiquetasPrintPage() {
  const { products, regularSurchargePct } = useStore();
  const [labelMode, setLabelMode] = React.useState<LabelMode>("A4_GRID");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [showPrice, setShowPrice] = React.useState<boolean>(true);

  const physicalProducts = React.useMemo(
    () => products.filter((p) => p.category !== "Servicios"),
    [products]
  );

  React.useEffect(() => {
    if (selectedIds.length === 0 && physicalProducts.length > 0) {
      setSelectedIds(physicalProducts.slice(0, 6).map((p) => p.id));
    }
  }, [physicalProducts, selectedIds.length]);

  const toggleProduct = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedProducts = physicalProducts.filter((p) =>
    selectedIds.includes(p.id)
  );

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Toolbar (oculta al imprimir) */}
      <div className="print:hidden rounded-2xl border border-[#D6D6CE] bg-white p-5 space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link
                href="/print-center"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF4500] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Centro de Impresión
              </Link>
            </div>
            <h1>Etiquetas Térmicas y A4 · SKU / S/N</h1>
            <p className="mt-0.5 text-sm text-[#52524E]">
              Imprime etiquetas oficiales LogiK con código de barras, serial,
              grado estético y precios Divisas / Regular.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-[#D6D6CE] bg-[#F4F4F0] p-1">
              <button
                type="button"
                onClick={() => setLabelMode("A4_GRID")}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-mono text-xs font-semibold",
                  labelMode === "A4_GRID"
                    ? "bg-[#141414] text-white"
                    : "text-[#52524E]"
                )}
              >
                Hoja A4 (Grilla 2×N)
              </button>
              <button
                type="button"
                onClick={() => setLabelMode("THERMAL_58x40")}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-mono text-xs font-semibold",
                  labelMode === "THERMAL_58x40"
                    ? "bg-[#141414] text-white"
                    : "text-[#52524E]"
                )}
              >
                Térmica 58×40mm
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#D6D6CE] bg-[#F4F4F0] px-3 py-2 text-xs font-semibold text-[#141414]">
              <input
                type="checkbox"
                checked={showPrice}
                onChange={(e) => setShowPrice(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#FF4500]"
              />
              Mostrar precios
            </label>

            <Button
              variant="primary"
              shape="pill"
              onClick={() => window.print()}
              disabled={selectedProducts.length === 0}
            >
              <Printer className="h-4 w-4" />
              Imprimir ({selectedProducts.length})
            </Button>
          </div>
        </div>

        {/* Selector rápido de productos */}
        <div className="flex flex-wrap gap-2 border-t border-[#E5E5E0] pt-3">
          {physicalProducts.map((p) => {
            const active = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggleProduct(p.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "border-[#FF4500] bg-[#FFF0EB] text-[#FF4500]"
                    : "border-[#D6D6CE] bg-white text-[#52524E]"
                )}
              >
                <Tag className="h-3 w-3" />
                <span className="font-mono text-[10.5px]">{p.sku}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lienzo imprimible */}
      <div className="rounded-2xl border border-[#D6D6CE] bg-[#E5E5E0] p-6 print:rounded-none print:border-0 print:bg-white print:p-0">
        <div
          className={cn(
            "mx-auto bg-white p-6 shadow-sm print:shadow-none print:p-0",
            labelMode === "A4_GRID"
              ? "max-w-[210mm] grid grid-cols-1 sm:grid-cols-2 gap-4"
              : "max-w-[64mm] flex flex-col gap-4"
          )}
        >
          {selectedProducts.map((p) => {
            const regularUsd = Number(
              (p.priceUsd * (1 + regularSurchargePct / 100)).toFixed(2)
            );
            const codeVal = p.serial || p.sku;

            return (
              <div
                key={p.id}
                className="print-avoid-break rounded-xl border border-[#141414] bg-white p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#D6D6CE] pb-1.5">
                  <LogikLogo theme="light" size="sm" />
                  <span className="rounded border border-[#FF4500] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#FF4500]">
                    {p.grade || p.category}
                  </span>
                </div>

                <p className="text-xs font-bold text-[#141414] leading-tight line-clamp-2">
                  {p.name}
                </p>

                <div className="pt-0.5">
                  <BarcodeSvg value={codeVal} />
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[9.5px] font-semibold text-[#141414]">
                    <span>{p.sku}</span>
                    {p.serial && <span>S/N {p.serial}</span>}
                  </div>
                </div>

                {showPrice && (
                  <div className="flex items-baseline justify-between border-t border-[#D6D6CE] pt-1.5 font-mono tabular-nums">
                    <div>
                      <span className="block text-[8px] uppercase text-[#64748B]">
                        Divisas Promo
                      </span>
                      <strong className="text-sm font-extrabold text-[#141414]">
                        {formatCurrency(p.priceUsd)}
                      </strong>
                    </div>
                    <div className="text-right">
                      <span className="block text-[8px] uppercase text-[#FF4500]">
                        Regular (+{regularSurchargePct}%)
                      </span>
                      <strong className="text-xs font-bold text-[#FF4500]">
                        {formatCurrency(regularUsd)}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
