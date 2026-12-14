import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogikLogoProps {
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showAccentRule?: boolean;
  className?: string;
}

const logoDimensions = {
  sm: { width: 92, height: 26 },
  md: { width: 120, height: 34 },
  lg: { width: 168, height: 48 },
};

/**
 * Wordmark oficial LogiK — Laboratorio de Precisión:
 * Negro Profundo (#090D0B) / Blanco (#FFFFFF) con trazos diagonales `<` de la "K"
 * en Lima Ácido (#B6FF00).
 */
export function LogikLogo({
  theme = "light",
  size = "md",
  showAccentRule = false,
  className,
}: LogikLogoProps) {
  const { width, height } = logoDimensions[size];
  const ink = theme === "dark" ? "#FFFFFF" : "#090D0B";
  const kAccentStroke = theme === "light" ? "#090D0B" : "none";

  return (
    <span
      className={cn("inline-flex flex-col items-start select-none", className)}
      aria-label="LogiK"
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 112 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="LogiK"
        className="block"
      >
        {/* L — geométrica sólida */}
        <path d="M2 5H7.7V22.5H19V27.6H2V5Z" fill={ink} />

        {/* o — anillo geométrico robusto */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M30 10.6C24.7 10.6 20.8 14.3 20.8 19.3C20.8 24.3 24.7 28.0 30 28.0C35.3 28.0 39.2 24.3 39.2 19.3C39.2 14.3 35.3 10.6 30 10.6ZM30 15.2C27.7 15.2 26.1 16.9 26.1 19.3C26.1 21.7 27.7 23.4 30 23.4C32.3 23.4 33.9 21.7 33.9 19.3C33.9 16.9 32.3 15.2 30 15.2Z"
          fill={ink}
        />

        {/* g — industrial */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M55.3 11H60.5V25.8C60.5 30.8 56.8 33.8 50.8 33.8C46.3 33.8 43.1 31.9 42.1 28.9L47 27.6C47.6 28.9 49 29.6 50.9 29.6C53.7 29.6 55.2 28.2 55.2 25.6V24.7C54 26.3 52 27.2 49.6 27.2C44.9 27.2 41.4 23.7 41.4 18.9C41.4 14.1 44.9 10.6 49.6 10.6C52.1 10.6 54.1 11.5 55.3 13.1V11ZM50.9 15.1C48.4 15.1 46.7 16.7 46.7 18.9C46.7 21.1 48.4 22.8 50.9 22.8C53.4 22.8 55.2 21.1 55.2 18.9C55.2 16.7 53.4 15.1 50.9 15.1Z"
          fill={ink}
        />

        {/* i — sólida en tinta principal */}
        <rect x="66.3" y="4.5" width="5.2" height="4.8" fill={ink} />
        <rect x="66.3" y="11" width="5.2" height="16.6" fill={ink} />

        {/* K — asta vertical en tinta + trazos diagonales `<` en Lima Ácido #B6FF00 */}
        <rect x="78" y="5" width="5.6" height="22.6" fill={ink} />
        <path
          d="M87 16.3L98.3 5H105.5L93.8 16.3L106.1 27.6H98.7L87 16.3Z"
          fill="#B6FF00"
          stroke={kAccentStroke}
          strokeWidth={theme === "light" ? "0.75" : "0"}
          strokeLinejoin="miter"
        />
      </svg>

      {showAccentRule && (
        <span
          aria-hidden="true"
          className="mt-1.5 block h-[2px] w-full bg-[#B6FF00]"
        />
      )}
    </span>
  );
}

export interface LogikIsotipoProps {
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const isoDimensions = {
  sm: 32,
  md: 44,
  lg: 64,
};

/**
 * Isotipo cuadrado 1:1 oficial LogiK — Laboratorio de Precisión:
 * Monograma geométrico "K" con asta sólida y diagonales `<` en Lima Ácido #B6FF00.
 */
export function LogikIsotipo({
  theme = "dark",
  size = "md",
  className,
}: LogikIsotipoProps) {
  const px = isoDimensions[size];
  const bg = theme === "dark" ? "#090D0B" : "#F7F8F7";
  const ink = theme === "dark" ? "#FFFFFF" : "#090D0B";
  const stroke = theme === "dark" ? "#222B26" : "#DCE1DD";

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="LogiK Isotipo"
      className={cn("inline-block shrink-0 select-none", className)}
    >
      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="14"
        fill={bg}
        stroke={stroke}
      />
      {/* Asta vertical K */}
      <rect x="15" y="13" width="9.5" height="38" fill={ink} />
      {/* Trazos diagonales `<` de la K en Lima Ácido #B6FF00 */}
      <path
        d="M27.5 32L44.5 13H54L36.5 32L54.5 51H44.5L27.5 32Z"
        fill="#B6FF00"
        stroke={theme === "light" ? "#090D0B" : "none"}
        strokeWidth={theme === "light" ? "1" : "0"}
      />
    </svg>
  );
}
