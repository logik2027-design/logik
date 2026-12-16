import * as React from "react";
import { PrintLayout, type PaperSize } from "./PrintLayout";
import { cn } from "@/lib/utils";

export interface RefurbishedInspectionItem {
  number: number;
  label: string;
  result: string;
  note: string;
}

export interface RefurbishedCertData {
  folio: string;
  issuedAt: string;
  model: string;
  serial: string;
  sku: string;
  grade: "GRADO A+" | "GRADO A" | "EMPRESARIAL";
  specs: {
    processor: string;
    ram: string;
    storage: string;
    display: string;
    graphics: string;
    battery: string;
  };
  inspections: RefurbishedInspectionItem[];
  certifierName: string;
  certificationDate: string;
}

export interface RefurbishedCertPrintProps {
  paperSize: PaperSize;
  data: RefurbishedCertData;
}

export function RefurbishedCertPrint({
  paperSize,
  data,
}: RefurbishedCertPrintProps) {
  const compact = paperSize === "HALF_LETTER";
  const leftColumn = data.inspections.slice(0, 5);
  const rightColumn = data.inspections.slice(5, 10);

  const specCells = [
    { label: "Procesador", value: data.specs.processor },
    { label: "Memoria RAM", value: data.specs.ram },
    { label: "Almacenamiento SSD/NVMe", value: data.specs.storage },
    { label: "Pantalla", value: data.specs.display },
    { label: "Gráficos", value: data.specs.graphics },
    { label: "Salud de Batería / Ciclos", value: data.specs.battery },
  ];

  return (
    <PrintLayout
      paperSize={paperSize}
      title="Checklist de Certificación Refurbished"
      folio={data.folio}
      issuedAt={data.issuedAt}
      subtitle="Ficha Técnica de Laboratorio · Equipo Empresarial Certificado"
    >
      <div className={cn("flex flex-col", compact ? "gap-2.5" : "gap-4")}>
        {/* 1. Identificación del Equipo Certificado */}
        <section
          className={cn(
            "print-avoid-break flex items-center justify-between gap-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC]",
            compact ? "p-2.5" : "p-4"
          )}
        >
          <div className="min-w-0 space-y-1">
            <p className="font-display font-bold uppercase tracking-wider text-[#475569] text-[8.5px]">
              Equipo Certificado
            </p>
            <h2
              className={cn(
                "font-display font-extrabold tracking-tight text-[#090D0B]",
                compact ? "text-xs" : "text-base"
              )}
            >
              {data.model}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 font-mono text-[#475569] tabular-nums">
              <span>
                S/N: <strong className="text-[#090D0B]">{data.serial}</strong>
              </span>
              <span>
                SKU: <strong className="text-[#090D0B]">{data.sku}</strong>
              </span>
            </div>
          </div>

          <div className="shrink-0 text-right">
            <div className="inline-flex flex-col items-end rounded-lg border border-[#0047FF] bg-white px-3 py-1.5">
              <span className="text-[7.5px] font-semibold uppercase tracking-widest text-[#475569]">
                Grado Estético
              </span>
              <span
                className={cn(
                  "font-mono font-bold tracking-wider text-[#0047FF]",
                  compact ? "text-[11px]" : "text-sm"
                )}
              >
                {data.grade}
              </span>
            </div>
          </div>
        </section>

        {/* 2. Especificaciones Verificadas (Tabla font-mono) */}
        <section className="print-avoid-break rounded-lg border border-[#CBD5E1] overflow-hidden">
          <div
            className={cn(
              "bg-[#F8FAFC] border-b border-[#CBD5E1] font-display font-bold uppercase tracking-wider text-[#090D0B] text-[8.5px]",
              compact ? "px-2.5 py-1" : "px-3.5 py-1.5"
            )}
          >
            Especificaciones de Hardware Verificadas
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-[#E2E8F0]">
            {specCells.map((cell) => (
              <div
                key={cell.label}
                className={cn(compact ? "p-2" : "p-2.5")}
              >
                <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                  {cell.label}
                </p>
                <p
                  className={cn(
                    "font-mono font-semibold tabular-nums text-[#090D0B] mt-0.5",
                    compact ? "text-[9px]" : "text-[10.5px]"
                  )}
                >
                  {cell.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Protocolo de Certificación en Taller (10 puntos en 2 columnas) */}
        <section className="print-avoid-break rounded-lg border border-[#CBD5E1] overflow-hidden">
          <div
            className={cn(
              "flex items-center justify-between bg-[#F8FAFC] border-b border-[#CBD5E1]",
              compact ? "px-2.5 py-1" : "px-3.5 py-1.5"
            )}
          >
            <span className="font-display font-bold uppercase tracking-wider text-[#090D0B] text-[8.5px]">
              Protocolo de Certificación en Taller (10 Puntos)
            </span>
            <span className="font-mono text-[8.5px] font-semibold text-[#0047FF]">
              10/10 APROBADO
            </span>
          </div>

          <div className="grid grid-cols-2 divide-x divide-[#CBD5E1]">
            {[leftColumn, rightColumn].map((col, colIdx) => (
              <div key={colIdx} className="divide-y divide-[#E2E8F0]">
                {col.map((item) => (
                  <div
                    key={item.number}
                    className={cn(
                      "flex items-start justify-between gap-2",
                      compact ? "px-2 py-1.5" : "px-3 py-2"
                    )}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#090D0B] leading-snug">
                        <span className="font-mono text-[#475569] mr-1">
                          {String(item.number).padStart(2, "0")}.
                        </span>
                        {item.label}
                      </p>
                      <p
                        className={cn(
                          "text-[#475569] mt-0.5",
                          compact ? "text-[8px]" : "text-[9.5px]"
                        )}
                      >
                        {item.note}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 whitespace-nowrap rounded border border-[#0047FF]/40 bg-[#F8FAFC] px-1.5 py-0.5 font-mono font-semibold text-[#0047FF]",
                        compact ? "text-[7.5px]" : "text-[8.5px]"
                      )}
                    >
                      [✓] {item.result}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* 4. Sello Editorial de Certificación y Firma */}
        <section
          className={cn(
            "print-avoid-break flex items-end justify-between gap-6",
            compact ? "pt-3" : "pt-6"
          )}
        >
          {/* Sello rectangular minimalista */}
          <div className="rounded-md border-[1.5px] border-[#0047FF] bg-white px-3.5 py-2">
            <p
              className={cn(
                "font-mono font-bold uppercase tracking-wider text-[#0047FF]",
                compact ? "text-[8.5px]" : "text-[10px]"
              )}
            >
              CERTIFICADO EN TALLER LOGIK · EQUIPO PROBADO
            </p>
            <p
              className={cn(
                "font-mono text-[#475569] mt-0.5 tabular-nums",
                compact ? "text-[7.5px]" : "text-[9px]"
              )}
            >
              Validado el {data.certificationDate} · Folio {data.folio}
            </p>
          </div>

          {/* Firma Técnico Certificador */}
          <div className="w-56 text-center">
            <div className="border-t border-[#090D0B] pt-1.5">
              <p className="font-semibold text-[#090D0B]">
                {data.certifierName}
              </p>
              <p className="text-[8.5px] text-[#475569]">
                Técnico Certificador · Taller LogiK
              </p>
            </div>
          </div>
        </section>
      </div>
    </PrintLayout>
  );
}
