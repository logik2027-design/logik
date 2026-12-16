import * as React from "react";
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

/**
 * Membrete oficial de papelería LogiK (fiel al modelo corporativo):
 * - Banner superior oscuro de borde a borde con degradado tecnológico (#020408 -> #071A33)
 * - Logotipo oficial LOGIK (blanco metálico + K azul/cian luminoso) a la izquierda
 * - Trazos de circuito PCB y matriz de puntos en la zona derecha
 * - Corte inferior escalonado diagonal a 45° subrayado con línea luminosa #0047FF -> #38BDF8
 * - Título oficial del documento alineado a la derecha sobre hoja blanca limpia
 */
export function PrintDocumentHeader({
  title,
  folio,
  issuedAt,
  subtitle,
  compact = false,
  copyLabel,
  fullBleed = false,
}: {
  title: string;
  folio: string;
  issuedAt: string;
  subtitle?: string;
  compact?: boolean;
  copyLabel?: string;
  fullBleed?: boolean;
}) {
  const bannerHeight = compact ? 74 : 102;

  return (
    <header className={cn(fullBleed ? "" : "overflow-hidden rounded-t-lg", compact ? "mb-2.5" : "mb-4")}>
      {/* Banner Oscuro Escalonado con Logo Real + Circuitos PCB */}
      <div
        className="relative w-full overflow-hidden select-none"
        style={{ height: `${bannerHeight}px` }}
      >
        {/* Fondo oscuro con corte diagonal escalonado a 45° + trazos PCB + borde azul/cian */}
        <svg
          viewBox="0 0 1000 130"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="logikBannerBg" x1="0%" y1="0%" x2="100%" y2="25%">
              <stop offset="0%" stopColor="#020305" />
              <stop offset="48%" stopColor="#050A12" />
              <stop offset="82%" stopColor="#081C33" />
              <stop offset="100%" stopColor="#0B2442" />
            </linearGradient>
            <linearGradient id="logikStepGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0047FF" />
              <stop offset="35%" stopColor="#38BDF8" />
              <stop offset="65%" stopColor="#0EA5E9" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <radialGradient id="logikRightGlow" cx="85%" cy="35%" r="40%">
              <stop offset="0%" stopColor="#0047FF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#0047FF" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Forma principal del banner con corte diagonal escalonado */}
          <path
            d="M0 0 H1000 V78 H535 L488 118 H0 Z"
            fill="url(#logikBannerBg)"
          />
          <path
            d="M0 0 H1000 V78 H535 L488 118 H0 Z"
            fill="url(#logikRightGlow)"
          />

          {/* Trazos de circuito PCB en el lado derecho (idénticos a la papelería oficial) */}
          <g stroke="#38BDF8" strokeOpacity="0.34" strokeWidth="1.4" fill="none">
            <path d="M580 14 H760 L784 36 H940" />
            <path d="M625 28 H745 L768 48 H895 L916 28 H1000" />
            <path d="M710 0 V18 L732 38 H845" />
            <path d="M815 0 V24 L838 46 H970" />
            <path d="M680 62 H865 L888 42 H1000" />
            <circle cx="580" cy="14" r="2.6" fill="#38BDF8" fillOpacity="0.55" />
            <circle cx="625" cy="28" r="2.4" fill="#38BDF8" fillOpacity="0.5" />
            <circle cx="680" cy="62" r="2.4" fill="#38BDF8" fillOpacity="0.45" />
            <circle cx="845" cy="38" r="2.4" fill="#38BDF8" fillOpacity="0.55" />
            <circle cx="940" cy="36" r="2.4" fill="#38BDF8" fillOpacity="0.6" />
          </g>

          {/* Matriz de micropuntos en la esquina derecha */}
          <g fill="#38BDF8" fillOpacity="0.35">
            <rect x="928" y="54" width="4" height="4" rx="0.5" />
            <rect x="938" y="54" width="4" height="4" rx="0.5" />
            <rect x="948" y="54" width="4" height="4" rx="0.5" />
            <rect x="958" y="54" width="4" height="4" rx="0.5" />
            <rect x="928" y="63" width="4" height="4" rx="0.5" />
            <rect x="938" y="63" width="4" height="4" rx="0.5" />
            <rect x="948" y="63" width="4" height="4" rx="0.5" />
            <rect x="958" y="63" width="4" height="4" rx="0.5" />
          </g>

          {/* Línea fina cian/azul siguiendo exactamente el borde escalonado */}
          <path
            d="M0 121 H490 L537 81 H1000"
            fill="none"
            stroke="url(#logikStepGlow)"
            strokeWidth="4.5"
          />
          <path
            d="M0 127 H492 L539 87 H1000"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
        </svg>

        {/* Logo Oficial Oscuro LOGIK posicionado a la izquierda */}
        <div
          className={cn(
            "relative z-10 flex items-center h-full",
            compact ? "px-4 pb-2" : "px-8 pb-3"
          )}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logik-logo-dark.png"
            alt="LOGIK"
            className={cn(
              "object-contain mix-blend-lighten block",
              compact ? "h-11 w-auto" : "h-16 w-auto"
            )}
          />
        </div>
      </div>

      {/* Franja blanca bajo el escalón: subtítulo a la izquierda y Título Oficial + Folio a la derecha */}
      <div
        className={cn(
          "flex items-start justify-between gap-4",
          fullBleed
            ? compact
              ? "px-[8mm] pt-1.5"
              : "px-[12mm] pt-2"
            : "pt-2"
        )}
      >
        <div className="space-y-0.5 pt-1">
          <p
            className={cn(
              "font-medium text-[#475569]",
              compact ? "text-[8px]" : "text-[9.5px]"
            )}
          >
            {subtitle ?? "LogiK · Laptops Empresariales Certificadas & Servicio Técnico"}
          </p>
          <p
            className={cn(
              "font-mono tabular-nums text-[#64748B]",
              compact ? "text-[7.5px]" : "text-[9px]"
            )}
          >
            RIF J-50419283-0 · Emisión: {issuedAt}
          </p>
        </div>

        <div className="text-right space-y-0.5">
          {copyLabel && (
            <span className="inline-block rounded border border-[#0047FF]/30 bg-[#EBF2FF] px-1.5 py-0.5 font-mono text-[7.5px] font-bold uppercase tracking-wider text-[#0047FF] mb-0.5">
              {copyLabel}
            </span>
          )}
          <h1
            className={cn(
              "font-display font-extrabold uppercase tracking-wide text-[#090D0B] leading-tight",
              compact ? "text-[13px]" : "text-[18px]"
            )}
          >
            {title}
          </h1>
          <p
            className={cn(
              "font-mono font-bold tabular-nums text-[#0047FF]",
              compact ? "text-[9.5px]" : "text-[11.5px]"
            )}
          >
            {folio}
          </p>
        </div>
      </div>
    </header>
  );
}

export function PrintLayout({
  paperSize,
  title,
  folio,
  issuedAt,
  subtitle,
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
          "print-sheet relative mx-auto bg-white text-[#090D0B] border border-[#CBD5E1] shadow-[0_8px_30px_rgba(10,10,10,0.08)] overflow-hidden flex flex-col",
          isHalfLetter
            ? "w-[140mm] min-h-[216mm] text-[10px] leading-[1.35]"
            : "w-[210mm] min-h-[297mm] text-[11.5px] leading-[1.45]",
          className
        )}
      >
        {/* Fondo de agua oficial: Isotipo K de LogiK */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logik-isotipo-watermark.png"
            alt=""
            className={cn(
              "object-contain opacity-[0.065]",
              isHalfLetter ? "w-[68mm] h-[68mm]" : "w-[105mm] h-[105mm]"
            )}
          />
        </div>

        {/* Membrete full-bleed de borde a borde como la papelería corporativa oficial */}
        {!hideStandardHeader && (
          <div className="relative z-10">
            <PrintDocumentHeader
              title={title}
              folio={folio}
              issuedAt={issuedAt}
              subtitle={subtitle}
              compact={isHalfLetter}
              fullBleed
            />
          </div>
        )}

        <div
          className={cn(
            "relative z-10 flex-1 flex flex-col justify-between",
            isHalfLetter
              ? "px-[8mm] pb-[8mm] pt-1"
              : "px-[12mm] pb-[12mm] pt-2"
          )}
        >
          <div className="flex-1 flex flex-col">{children}</div>

          <footer
            className={cn(
              "mt-auto flex items-center justify-between border-t border-[#E2E8F0] text-[#475569]",
              isHalfLetter ? "pt-2 text-[8px]" : "pt-3 text-[9.5px]"
            )}
          >
            <span>LogiK · Laboratorio Algorítmico · Tecnología con criterio</span>
            <span className="font-mono tabular-nums">
              {folio} · {isHalfLetter ? "Media Carta (140×216mm)" : "A4 (210×297mm)"}
            </span>
          </footer>
        </div>
      </article>
    </>
  );
}
