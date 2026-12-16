import * as React from "react";
import { PrintLayout, type PaperSize } from "./PrintLayout";
import { LogikIsotipo } from "@/components/brand/LogikLogo";
import { cn } from "@/lib/utils";

export interface WarrantyCertificateData {
  folio: string;
  issuedAt: string;
  customerName: string;
  customerId: string;
  coveredItem: string;
  serial: string;
  invoiceNumber: string;
  issueDate: string;
  durationLabel: string;
  expirationDate: string;
  authorizedBy: string;
  supportChannel: string;
}

export interface WarrantyCertificatePrintProps {
  paperSize: PaperSize;
  data: WarrantyCertificateData;
}

/** Placeholder geométrico SVG de código QR para soporte directo LogiK */
function SupportQrPlaceholder({ size = 64 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Código QR de soporte directo LogiK"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1" />
      {/* Finder top-left */}
      <rect x="4" y="4" width="10" height="10" stroke="#090D0B" strokeWidth="2" />
      <rect x="7" y="7" width="4" height="4" fill="#090D0B" />
      {/* Finder top-right */}
      <rect x="26" y="4" width="10" height="10" stroke="#090D0B" strokeWidth="2" />
      <rect x="29" y="7" width="4" height="4" fill="#090D0B" />
      {/* Finder bottom-left */}
      <rect x="4" y="26" width="10" height="10" stroke="#090D0B" strokeWidth="2" />
      <rect x="7" y="29" width="4" height="4" fill="#090D0B" />
      {/* Center accent module in LogiK Blue */}
      <rect x="18" y="18" width="4" height="4" fill="#0047FF" />
      {/* Geometric data modules */}
      <rect x="17" y="5" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="21" y="9" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="17" y="12" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="5" y="18" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="10" y="18" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="10" y="22" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="25" y="18" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="30" y="18" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="34" y="22" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="18" y="26" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="22" y="29" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="27" y="26" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="32" y="28" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="27" y="33" width="2.5" height="2.5" fill="#090D0B" />
      <rect x="33" y="33" width="2.5" height="2.5" fill="#090D0B" />
    </svg>
  );
}

export function WarrantyCertificatePrint({
  paperSize,
  data,
}: WarrantyCertificatePrintProps) {
  const compact = paperSize === "HALF_LETTER";

  const coversList = [
    "Fallas de hardware verificadas dentro del período de cobertura del certificado.",
    "Defectos de fábrica en repuestos o componentes instalados en Taller LogiK.",
    "Diagnóstico prioritario y respaldo técnico directo en nuestro laboratorio.",
    "Reemplazo de componente equivalente o devolución según evaluación técnica.",
  ];

  const exclusionsList = [
    "Golpes, caídas, presión sobre pantalla, fracturas físicas o derrame de líquidos.",
    "Daños por picos de voltaje eléctrico o uso de cargadores no compatibles.",
    "Manipulación por terceros no autorizados o remoción de sellos de garantía LogiK.",
    "Fallas de software, virus, desconfiguración del sistema operativo o pérdida de datos.",
  ];

  return (
    <PrintLayout
      paperSize={paperSize}
      title="Certificado de Garantía"
      folio={data.folio}
      issuedAt={data.issuedAt}
      subtitle="Respaldo Escrito Directo · LogiK"
      topAccentBand
    >
      <div className={cn("flex flex-col", compact ? "gap-3" : "gap-5")}>
        {/* 1. Resumen de Cobertura (Caja #F8FAFC + borde izquierdo 3px #0047FF) */}
        <section
          className={cn(
            "print-avoid-break rounded-lg border border-[#CBD5E1] border-l-[3px] border-l-[#0047FF] bg-[#F8FAFC]",
            compact ? "p-3 space-y-2.5" : "p-4 space-y-4"
          )}
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Titular / Cliente
              </p>
              <p className="font-semibold text-[#090D0B] mt-0.5">
                {data.customerName}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Cédula / RIF
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#090D0B] mt-0.5">
                {data.customerId}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Equipo o Servicio Cubierto
              </p>
              <p className="font-display font-bold text-[#090D0B] mt-0.5">
                {data.coveredItem}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Número de Serial (S/N)
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#090D0B] mt-0.5">
                {data.serial}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Factura / Nota Asociada
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#0047FF] mt-0.5">
                {data.invoiceNumber}
              </p>
            </div>
          </div>

          {/* Vigencia destacada en 3 columnas */}
          <div className="grid grid-cols-3 rounded-md border border-[#CBD5E1] bg-white divide-x divide-[#CBD5E1]">
            <div className={cn(compact ? "p-2" : "p-3")}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Fecha de Emisión
              </p>
              <p className="font-mono font-bold tabular-nums text-[#090D0B] mt-0.5">
                {data.issueDate}
              </p>
            </div>
            <div className={cn(compact ? "p-2" : "p-3")}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Tiempo de Garantía
              </p>
              <p className="font-mono font-bold tabular-nums text-[#0047FF] mt-0.5">
                {data.durationLabel}
              </p>
            </div>
            <div className={cn(compact ? "p-2" : "p-3")}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Fecha de Vencimiento
              </p>
              <p className="font-mono font-bold tabular-nums text-[#090D0B] mt-0.5">
                {data.expirationDate}
              </p>
            </div>
          </div>
        </section>

        {/* 2. Alcance y Exclusiones (Grid 2 columnas equilibradas) */}
        <section className="print-avoid-break grid grid-cols-2 gap-4">
          <div
            className={cn(
              "rounded-lg border border-[#CBD5E1] bg-white",
              compact ? "p-2.5 space-y-1.5" : "p-4 space-y-2.5"
            )}
          >
            <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0047FF]" />
              <h2 className="font-display font-bold uppercase tracking-wider text-[#090D0B] text-[9.5px]">
                Qué cubre esta garantía
              </h2>
            </div>
            <ul className="space-y-1.5 text-[#090D0B]">
              {coversList.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span className="font-mono font-bold text-[#0047FF]">✓</span>
                  <span className="text-[#475569]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div
            className={cn(
              "rounded-lg border border-[#CBD5E1] bg-white",
              compact ? "p-2.5 space-y-1.5" : "p-4 space-y-2.5"
            )}
          >
            <div className="flex items-center gap-1.5 border-b border-[#E2E8F0] pb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#090D0B]" />
              <h2 className="font-display font-bold uppercase tracking-wider text-[#090D0B] text-[9.5px]">
                Exclusiones (No cubre)
              </h2>
            </div>
            <ul className="space-y-1.5 text-[#475569]">
              {exclusionsList.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span className="font-mono font-bold text-[#090D0B]">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Nota de procedimiento */}
        <section
          className={cn(
            "print-avoid-break rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]",
            compact ? "px-2.5 py-2 text-[8.5px]" : "px-3.5 py-2.5 text-[9.5px]"
          )}
        >
          <strong className="text-[#090D0B]">Cómo hacer válida la garantía: </strong>
          Presenta este certificado (impreso o digital) junto al equipo y su
          cargador en Taller LogiK o escríbenos por nuestro canal de soporte
          directo indicando tu folio{" "}
          <span className="font-mono font-semibold text-[#0047FF]">
            {data.folio}
          </span>
          .
        </section>

        {/* 3. Bloque de Cierre: QR Soporte + Firma y Sello */}
        <section
          className={cn(
            "print-avoid-break flex items-end justify-between gap-6 border-t border-[#E2E8F0]",
            compact ? "pt-4" : "pt-6"
          )}
        >
          <div className="flex items-center gap-3">
            <SupportQrPlaceholder size={compact ? 54 : 68} />
            <div className="space-y-0.5">
              <p className="font-display font-bold text-[#090D0B]">
                Soporte directo LogiK
              </p>
              <p className="font-mono text-[9px] text-[#0047FF]">
                {data.supportChannel}
              </p>
              <p className="text-[8.5px] text-[#475569]">
                Escanea para atención técnica o seguimiento
              </p>
            </div>
          </div>

          <div className="w-60 text-center space-y-2">
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#0047FF] bg-[#090D0B] px-3 py-1.5 text-white">
              <LogikIsotipo theme="dark" size="sm" />
              <div className="text-left leading-tight">
                <p className="font-mono text-[8px] font-bold uppercase tracking-widest text-[#38BDF8]">
                  SELLO OFICIAL · LOGIK
                </p>
                <p className="font-mono text-[7px] text-[#94A3B8]">
                  CERTIFICADO REFURBISHED
                </p>
              </div>
            </div>
            <div className="border-t border-[#090D0B] pt-1.5">
              <p className="font-semibold text-[#090D0B]">
                {data.authorizedBy}
              </p>
              <p className="text-[8.5px] text-[#475569]">
                Firma Autorizada · LogiK
              </p>
            </div>
          </div>
        </section>
      </div>
    </PrintLayout>
  );
}
