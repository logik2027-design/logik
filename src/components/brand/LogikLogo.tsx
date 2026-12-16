import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogikLogoProps {
  theme?: "dark" | "light" | "mono";
  size?: "sm" | "md" | "lg";
  showAccentRule?: boolean;
  className?: string;
}

const logoDimensions = {
  sm: { width: 96, height: 26 },
  md: { width: 126, height: 34 },
  lg: { width: 176, height: 48 },
};

/**
 * Logotipo Algorítmico Oficial de LogiK:
 * - theme="dark": "LOGI" en #FFFFFF con microtrazos de circuito + "K" en Azul Eléctrico #0047FF con acento cian #38BDF8.
 * - theme="light": versión plana de alto contraste con "LOGI" en #090D0B y "K" en #0047FF.
 * - theme="mono": versión monocromática #090D0B para impresoras térmicas.
 */
export function LogikLogo({
  theme = "light",
  size = "md",
  showAccentRule = false,
  className,
}: LogikLogoProps) {
  const { width, height } = logoDimensions[size];
  const ink = theme === "dark" ? "#FFFFFF" : "#090D0B";
  const kColor = theme === "mono" ? "#090D0B" : "#0047FF";
  const cyanColor =
    theme === "dark" ? "#38BDF8" : theme === "light" ? "#38BDF8" : "#090D0B";

  return (
    <span
      className={cn("inline-flex flex-col items-start select-none", className)}
      aria-label="LogiK"
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 126 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="LogiK"
        className="block"
      >
        {/* L */}
        <path d="M2 5H7.6V22.8H18.5V28H2V5Z" fill={ink} />

        {/* O — geométrica con microtrazo de circuito interno en dark */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M32 5C25.2 5 20.5 9.8 20.5 16.5C20.5 23.2 25.2 28 32 28C38.8 28 43.5 23.2 43.5 16.5C43.5 9.8 38.8 5 32 5ZM32 10C28.4 10 26 12.6 26 16.5C26 20.4 28.4 23 32 23C35.6 23 38 20.4 38 16.5C38 12.6 35.6 10 32 10Z"
          fill={ink}
        />
        {theme === "dark" && (
          <circle cx="32" cy="16.5" r="2" fill={cyanColor} opacity="0.9" />
        )}

        {/* G — industrial algorítmica */}
        <path
          d="M58.8 15.2H70.2V27.6H65.6L65.1 25C63.6 27 60.9 28.2 57.8 28.2C51.2 28.2 46.6 23.3 46.6 16.5C46.6 9.7 51.3 4.8 58.2 4.8C63.6 4.8 67.6 7.4 69.4 11.7L64.1 13.5C63.1 11.2 61.1 9.8 58.3 9.8C54.6 9.8 52.2 12.5 52.2 16.5C52.2 20.6 54.6 23.2 58.5 23.2C61.8 23.2 64.1 21.5 64.7 19.2H58.8V15.2Z"
          fill={ink}
        />

        {/* I — asta vertical con nodo de circuito */}
        <rect x="75.2" y="5" width="5.4" height="23" fill={ink} />
        {theme !== "mono" && (
          <rect x="75.2" y="5" width="5.4" height="3.2" fill={cyanColor} />
        )}

        {/* K — Azul Eléctrico #0047FF con trazo algorítmico cian #38BDF8 */}
        <rect x="87.5" y="5" width="5.8" height="23" fill={kColor} />
        <path
          d="M96.8 16.5L108.6 5H116.2L104.2 16.5L116.8 28H109L96.8 16.5Z"
          fill={kColor}
        />
        {/* Microtrazo de circuito cian conectando nodo K */}
        {theme !== "mono" && (
          <>
            <path
              d="M90.4 16.5H96.8"
              stroke={cyanColor}
              strokeWidth="2.2"
              strokeLinecap="square"
            />
            <circle cx="119.5" cy="7.5" r="2.2" fill={cyanColor} />
          </>
        )}
      </svg>

      {showAccentRule && (
        <span
          aria-hidden="true"
          className={cn(
            "mt-1.5 block h-[2px] w-full",
            theme === "mono"
              ? "bg-[#090D0B]"
              : "bg-gradient-to-r from-[#0047FF] to-[#38BDF8]"
          )}
        />
      )}
    </span>
  );
}

export interface LogikIsotipoProps {
  theme?: "dark" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const isoDimensions = {
  sm: 32,
  md: 44,
  lg: 64,
};

/**
 * Isotipo cuadrado 1:1 oficial LogiK:
 * Letra "K" geométrica en Azul Eléctrico #0047FF con trazos internos de circuito
 * en Cian Algoritmo #38BDF8 sobre fondo Negro Laboratorio #090D0B.
 */
export function LogikIsotipo({
  theme = "dark",
  size = "md",
  className,
}: LogikIsotipoProps) {
  const px = isoDimensions[size];
  const bg = theme === "dark" ? "#090D0B" : "#FFFFFF";
  const border = theme === "dark" ? "#1F2933" : "#E2E8F0";

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="LogiK Isotipo K"
      className={cn("inline-block shrink-0 select-none", className)}
    >
      <rect
        x="0.5"
        y="0.5"
        width="63"
        height="63"
        rx="14"
        fill={bg}
        stroke={border}
      />
      {/* Asta vertical K */}
      <rect x="14" y="13" width="9.5" height="38" fill="#0047FF" />
      {/* Diagonales K */}
      <path
        d="M27.5 32L44.5 13H54L36.5 32L54.5 51H44.5L27.5 32Z"
        fill="#0047FF"
      />
      {/* Trazos internos de circuito en Cian Algoritmo #38BDF8 */}
      <path
        d="M18.75 18V32H28.5L38 21.5"
        stroke="#38BDF8"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18.75" cy="18" r="2.4" fill="#38BDF8" />
      <circle cx="38" cy="21.5" r="2.4" fill="#38BDF8" />
      <circle cx="46" cy="45" r="2.2" fill="#38BDF8" />
    </svg>
  );
}
