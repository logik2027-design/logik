import * as React from "react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { cn } from "@/lib/utils";

export type PaperSize = "A4" | "HALF_LETTER";

export interface PrintLayoutProps {
  paperSize: PaperSize;
  title: string;
  folio: string;
  issuedAt: string;
  subtitle?: string;
  topAccentBand?: boolean;
  hideStandardHeader?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function PrintDocumentHeader({
  title,
  folio,
  issuedAt,
  subtitle,
  compact = false,
  copyLabel,
}: {
  title: string;
  folio: string;
  issuedAt: string;
  subtitle?: string;
  compact?: boolean;
  copyLabel?: string;
}) {
  return (
    <header className={cn("overflow-hidden rounded-lg border border-[#1F2933]", compact ? "mb-2.5" : "mb-5")}>
      <div
        className={cn(
          "flex items-center justify-between gap-4 bg-[#090D0B] text-white",
          compact ? "px-3 py-2" : "px-4 py-3"
        )}
      >
        <div className="space-y-0.5">
          <LogikLogo theme="dark" size="sm" />
          <p
            className={cn(
              "text-[#94A3B8] font-medium",
              compact ? "text-[8px]" : "text-[9.5px]"
            )}
          >
            {subtitle ?? "Laboratorio Algorítmico · Equipos Certificados & Servicio Técnico"}
          </p>
        </div>

        <div className="text-right space-y-0.5">
          {copyLabel && (
            <span className="inline-block rounded border border-[#38BDF8]/50 bg-[#12171A] px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-wider text-[#38BDF8] mb-0.5">
              {copyLabel}
            </span>
          )}
          <h1
            className={cn(
              "font-display font-bold uppercase tracking-wider text-white",
              compact ? "text-[10.5px]" : "text-sm"
            )}
          >
            {title}
          </h1>
          <p
            className={cn(
              "font-mono font-semibold tabular-nums text-[#38BDF8]",
              compact ? "text-[10px]" : "text-xs"
            )}
          >
            {folio}
          </p>
          <p
            className={cn(
              "font-mono tabular-nums text-[#94A3B8]",
              compact ? "text-[8px]" : "text-[9.5px]"
            )}
          >
            Emisión: {issuedAt}
          </p>
        </div>
      </div>
      {/* Línea técnica oficial #0047FF -> #38BDF8 */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0047FF] to-[#38BDF8]" />
    </header>
  );
}

export function PrintLayout({
  paperSize,
  title,
  folio,
  issuedAt,
  subtitle,
  topAccentBand = false,
  hideStandardHeader = false,
  className,
  children,
}: PrintLayoutProps) {
  const isHalfLetter = paperSize === "HALF_LETTER";

  const pageCss = isHalfLetter
    ? "@page { size: 140mm 216mm; margin: 0; }"
    : "@page { size: 210mm 297mm; margin: 0; }";

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      <article
        className={cn(
          "print-sheet relative mx-auto bg-white text-[#090D0B] border border-[#CBD5E1] shadow-[0_8px_30px_rgba(10,10,10,0.08)] overflow-hidden",
          isHalfLetter
            ? "w-[140mm] min-h-[216mm] text-[10px] leading-[1.35]"
            : "w-[210mm] min-h-[297mm] text-[11.5px] leading-[1.45]",
          className
        )}
      >
        {topAccentBand && (
          <div
            aria-hidden="true"
            className="h-[3px] w-full bg-[#0047FF]"
          />
        )}

        <div
          className={cn(
            "flex flex-col justify-between h-full",
            isHalfLetter
              ? "p-[8mm] min-h-[216mm]"
              : "p-[12mm] min-h-[297mm]",
            topAccentBand &&
              (isHalfLetter ? "min-h-[calc(216mm-3px)]" : "min-h-[calc(297mm-3px)]")
          )}
        >
          <div className="flex-1 flex flex-col">
            {!hideStandardHeader && (
              <PrintDocumentHeader
                title={title}
                folio={folio}
                issuedAt={issuedAt}
                subtitle={subtitle}
                compact={isHalfLetter}
              />
            )}
            {children}
          </div>

          <footer
            className={cn(
              "mt-auto flex items-center justify-between border-t border-[#E2E8F0] text-[#475569]",
              isHalfLetter ? "pt-2 text-[8px]" : "pt-3 text-[9.5px]"
            )}
          >
            <span>LogiK · Tecnología con criterio</span>
            <span className="font-mono tabular-nums">
              {folio} · {isHalfLetter ? "Media Carta (140×216mm)" : "A4 (210×297mm)"}
            </span>
          </footer>
        </div>
      </article>
    </>
  );
}
