import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogikLogoProps {
  /**
   * "dark"  = Fondo oscuro (#090D0B): arte oficial LOGI blanco metálico + K azul/cian luminoso
   * "light" = Fondo claro (#FFFFFF / #F6F8FB): arte plano LOGI negro con circuitos + K azul eléctrico
   * "mono"  = Impresora térmica / monocromático de alto contraste
   */
  theme?: "light" | "dark" | "mono";
  size?: "sm" | "md" | "lg";
  className?: string;
  showAccentRule?: boolean;
}

const SIZE_MAP: Record<
  NonNullable<LogikLogoProps["size"]>,
  { imgClass: string; ruleWidth: string }
> = {
  sm: { imgClass: "h-10 w-auto", ruleWidth: "w-20" },
  md: { imgClass: "h-14 w-auto", ruleWidth: "w-28" },
  lg: { imgClass: "h-20 w-auto", ruleWidth: "w-36" },
};

/**
 * Logotipo oficial definitivo de LogiK (Laboratorio Algorítmico).
 * Usa los assets oficiales de marca con mezcla limpia sobre fondos claros u oscuros.
 */
export function LogikLogo({
  theme = "dark",
  size = "md",
  className,
  showAccentRule = false,
}: LogikLogoProps) {
  const { imgClass, ruleWidth } = SIZE_MAP[size];
  const isDark = theme === "dark";
  const isMono = theme === "mono";

  const src = isDark
    ? "/brand/logik-logo-dark.png"
    : "/brand/logik-logo-light.png";

  return (
    <span
      className={cn(
        "inline-flex flex-col items-start select-none leading-none",
        className
      )}
      aria-label="LogiK"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="LOGIK"
        className={cn(
          imgClass,
          "object-contain block",
          isDark ? "mix-blend-lighten" : "mix-blend-multiply",
          isMono && "grayscale contrast-200"
        )}
      />

      {showAccentRule && (
        <span
          className={cn(
            "mt-1.5 block h-[2px] rounded-full",
            ruleWidth,
            isMono
              ? "bg-[#090D0B]"
              : "bg-gradient-to-r from-[#0047FF] to-[#38BDF8]"
          )}
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export interface LogikIsotipoProps {
  theme?: "dark" | "light" | "mono";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ISO_SIZE_MAP: Record<NonNullable<LogikIsotipoProps["size"]>, string> = {
  sm: "h-8 w-8 rounded-lg",
  md: "h-12 w-12 rounded-xl",
  lg: "h-20 w-20 rounded-2xl",
};

/**
 * Isotipo 1:1 oficial de LogiK: letra "K" geométrica en #0047FF con circuitos #38BDF8 sobre #090D0B.
 */
export function LogikIsotipo({
  theme = "dark",
  size = "md",
  className,
}: LogikIsotipoProps) {
  const isMono = theme === "mono";
  const isLight = theme === "light";

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center overflow-hidden shrink-0 border",
        ISO_SIZE_MAP[size],
        isLight
          ? "border-[#E2E8F0] bg-[#090D0B]"
          : "border-[#1F2933] bg-[#090D0B]",
        className
      )}
      aria-label="LogiK Isotipo"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logik-isotipo.png"
        alt="LogiK K"
        className={cn(
          "h-full w-full object-cover block",
          isMono && "grayscale contrast-200"
        )}
      />
    </span>
  );
}
