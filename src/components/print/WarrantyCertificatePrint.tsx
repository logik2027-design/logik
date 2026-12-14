import * as React from "react";
import { PrintLayout, type PaperSize } from "./PrintLayout";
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
      <rect x="4" y="4" width="10" height="10" stroke="#141414" strokeWidth="2" />
      <rect x="7" y="7" width="4" height="4" fill="#141414" />
      {/* Finder top-right */}
      <rect x="26" y="4" width="10" height="10" stroke="#141414" strokeWidth="2" />
      <rect x="29" y="7" width="4" height="4" fill="#141414" />
      {/* Finder bottom-left */}
      <rect x="4" y="26" width="10" height="10" stroke="#141414" strokeWidth="2" />
      <rect x="7" y="29" width="4" height="4" fill="#141414" />
      {/* Center accent module in LogiK Blue */}
      <rect x="18" y="18" width="4" height="4" fill="#FF4500" />
      {/* Geometric data modules */}
      <rect x="17" y="5" width="2.5" height="2.5" fill="#141414" />
      <rect x="21" y="9" width="2.5" height="2.5" fill="#141414" />
      <rect x="17" y="12" width="2.5" height="2.5" fill="#141414" />
      <rect x="5" y="18" width="2.5" height="2.5" fill="#141414" />
      <rect x="10" y="18" width="2.5" height="2.5" fill="#141414" />
      <rect x="10" y="22" width="2.5" height="2.5" fill="#141414" />
      <rect x="25" y="18" width="2.5" height="2.5" fill="#141414" />
      <rect x="30" y="18" width="2.5" height="2.5" fill="#141414" />
      <rect x="34" y="22" width="2.5" height="2.5" fill="#141414" />
      <rect x="18" y="26" width="2.5" height="2.5" fill="#141414" />
      <rect x="22" y="29" width="2.5" height="2.5" fill="#141414" />
      <rect x="27" y="26" width="2.5" height="2.5" fill="#141414" />
      <rect x="32" y="28" width="2.5" height="2.5" fill="#141414" />
      <rect x="27" y="33" width="2.5" height="2.5" fill="#141414" />
      <rect x="33" y="33" width="2.5" height="2.5" fill="#141414" />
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
        {/* 1. Resumen de Cobertura (Caja #F8FAFC + borde izquierdo 3px #FF4500) */}
        <section
          className={cn(
            "print-avoid-break rounded-lg border border-[#CBD5E1] border-l-[3px] border-l-[#FF4500] bg-[#F8FAFC]",
            compact ? "p-3 space-y-2.5" : "p-4 space-y-4"
          )}
        >
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Titular / Cliente
              </p>
              <p className="font-semibold text-[#141414] mt-0.5">
                {data.customerName}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Cédula / RIF
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#141414] mt-0.5">
                {data.customerId}
              </p>
            </div>
            <div className="col-span-2">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Equipo o Servicio Cubierto
              </p>
              <p className="font-display font-bold text-[#141414] mt-0.5">
                {data.coveredItem}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Número de Serial (S/N)
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#141414] mt-0.5">
                {data.serial}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Factura / Nota Asociada
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#FF4500] mt-0.5">
                {data.invoiceNumber}
              </p>
            </div>
          </div>

          {/* Vigencia destacada en 3 columnas */}
          <div className="grid grid-cols-3 rounded-md border border-[#CBD5E1] bg-white divide-x divide-[#CBD5E1]">
            <div className={cn(compact ? "p-2" : "p-3")}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Fecha de Emisión
              </p>
              <p className="font-mono font-bold tabular-nums text-[#141414] mt-0.5">
                {data.issueDate}
              </p>
            </div>
            <div className={cn(compact ? "p-2" : "p-3")}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Tiempo de Garantía
              </p>
              <p className="font-mono font-bold tabular-nums text-[#FF4500] mt-0.5">
                {data.durationLabel}
              </p>
            </div>
            <div className={cn(compact ? "p-2" : "p-3")}>
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#52524E]">
                Fecha de Vencimiento
              </p>
              <p className="font-mono font-bold tabular-nums text-[#141414] mt-0.5">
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
            <div className="flex items-center gap-1.5 border-b border-[#D6D6CE] pb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF4500]" />
              <h2 className="font-display font-bold uppercase tracking-wider text-[#141414] text-[9.5px]">
                Qué cubre esta garantía
              </h2>
            </div>
            <ul className="space-y-1.5 text-[#141414]">
              {coversList.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span className="font-mono font-bold text-[#FF4500]">✓</span>
                  <span className="text-[#52524E]">{item}</span>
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
            <div className="flex items-center gap-1.5 border-b border-[#D6D6CE] pb-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#141414]" />
              <h2 className="font-display font-bold uppercase tracking-wider text-[#141414] text-[9.5px]">
                Exclusiones (No cubre)
              </h2>
            </div>
            <ul className="space-y-1.5 text-[#52524E]">
              {exclusionsList.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <span className="font-mono font-bold text-[#141414]">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Nota de procedimiento */}
        <section
          className={cn(
            "print-avoid-break rounded-lg border border-[#D6D6CE] bg-[#F8FAFC] text-[#52524E]",
            compact ? "px-2.5 py-2 text-[8.5px]" : "px-3.5 py-2.5 text-[9.5px]"
          )}
        >
          <strong className="text-[#141414]">Cómo hacer válida la garantía: </strong>
          Presenta este certificado (impreso o digital) junto al equipo y su
          cargador en Taller LogiK o escríbenos por nuestro canal de soporte
          directo indicando tu folio{" "}
          <span className="font-mono font-semibold text-[#FF4500]">
            {data.folio}
          </span>
          .
        </section>

        {/* 3. Bloque de Cierre: QR Soporte + Firma y Sello */}
        <section
          className={cn(
            "print-avoid-break flex items-end justify-between gap-6 border-t border-[#D6D6CE]",
            compact ? "pt-4" : "pt-6"
          )}
        >
          <div className="flex items-center gap-3">
            <SupportQrPlaceholder size={compact ? 54 : 68} />
            <div className="space-y-0.5">
              <p className="font-display font-bold text-[#141414]">
                Soporte directo LogiK
              </p>
              <p className="font-mono text-[9px] text-[#FF4500]">
                {data.supportChannel}
              </p>
              <p className="text-[8.5px] text-[#52524E]">
                Escanea para atención técnica o seguimiento
              </p>
            </div>
          </div>

          <div className="w-56 text-center space-y-2">
            <div className="inline-block rounded border border-[#FF4500] px-2.5 py-1 font-mono text-[8px] font-bold uppercase tracking-widest text-[#FF4500]">
              SELLO OFICIAL · LOGIK
            </div>
            <div className="border-t border-[#141414] pt-1.5">
              <p className="font-semibold text-[#141414]">
                {data.authorizedBy}
              </p>
              <p className="text-[8.5px] text-[#52524E]">
                Firma Autorizada · LogiK
              </p>
            </div>
          </div>
        </section>
      </div>
    </PrintLayout>
  );
}
