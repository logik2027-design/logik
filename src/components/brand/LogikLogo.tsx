import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogikLogoProps {
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showAccentRule?: boolean;
  className?: string;
}

const logoDimensions = {
  sm: { width: 100, height: 26 },
  md: { width: 132, height: 34 },
  lg: { width: 184, height: 48 },
};

/**
 * Wordmark oficial LogiK (Sistema Industrial Suizo 60-30-10):
 * Corchete técnico sólido y grueso `[` en Naranja Señal #FF4500 a la izquierda de "LogiK"
 * en tipografía geométrica robusta (#141414 en modo claro / #FFFFFF en modo oscuro).
 */
export function LogikLogo({
  theme = "light",
  size = "md",
  showAccentRule = false,
  className,
}: LogikLogoProps) {
  const { width, height } = logoDimensions[size];
  const ink = theme === "dark" ? "#FFFFFF" : "#141414";

  return (
    <span
      className={cn("inline-flex flex-col items-start select-none", className)}
      aria-label="LogiK"
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 132 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="LogiK"
        className="block"
      >
        {/* Firma visual: Corchete técnico sólido `[` en Naranja Señal #FF4500 */}
        <path
          d="M2 2.5H13.5V7.5H7.2V26.5H13.5V31.5H2V2.5Z"
          fill="#FF4500"
        />

        {/* L — robusta industrial */}
        <path d="M18.5 5H24.2V22.5H35.5V27.6H18.5V5Z" fill={ink} />

        {/* o — anillo geométrico grueso */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M46.5 10.6C41.2 10.6 37.3 14.3 37.3 19.3C37.3 24.3 41.2 28.0 46.5 28.0C51.8 28.0 55.7 24.3 55.7 19.3C55.7 14.3 51.8 10.6 46.5 10.6ZM46.5 15.2C44.2 15.2 42.6 16.9 42.6 19.3C42.6 21.7 44.2 23.4 46.5 23.4C48.8 23.4 50.4 21.7 50.4 19.3C50.4 16.9 48.8 15.2 46.5 15.2Z"
          fill={ink}
        />

        {/* g — geométrica pesada */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M71.8 11H77V25.8C77 30.8 73.3 33.8 67.3 33.8C62.8 33.8 59.6 31.9 58.6 28.9L63.5 27.6C64.1 28.9 65.5 29.6 67.4 29.6C70.2 29.6 71.7 28.2 71.7 25.6V24.7C70.5 26.3 68.5 27.2 66.1 27.2C61.4 27.2 57.9 23.7 57.9 18.9C57.9 14.1 61.4 10.6 66.1 10.6C68.6 10.6 70.6 11.5 71.8 13.1V11ZM67.4 15.1C64.9 15.1 63.2 16.7 63.2 18.9C63.2 21.1 64.9 22.8 67.4 22.8C69.9 22.8 71.7 21.1 71.7 18.9C71.7 16.7 69.9 15.1 67.4 15.1Z"
          fill={ink}
        />

        {/* i — sólida en tinta principal (sin punto azul) */}
        <rect x="82.8" y="4.5" width="5.2" height="4.8" fill={ink} />
        <rect x="82.8" y="11" width="5.2" height="16.6" fill={ink} />

        {/* K — mayúscula industrial con corte vertical limpio */}
        <rect x="94.5" y="5" width="5.6" height="22.6" fill={ink} />
        <path
          d="M103.5 16.3L114.8 5H122L110.3 16.3L122.6 27.6H115.2L103.5 16.3Z"
          fill={ink}
        />
      </svg>

      {showAccentRule && (
        <span
          aria-hidden="true"
          className="mt-1.5 block h-[2px] w-full bg-[#FF4500]"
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
 * Isotipo cuadrado 1:1 oficial LogiK:
 * Corchete técnico grueso `[` en #FF4500 abrazando una "L" robusta
 * (#141414 sobre #F4F4F0 en modo claro, o #FFFFFF sobre #141414 en modo oscuro).
 */
export function LogikIsotipo({
  theme = "dark",
  size = "md",
  className,
}: LogikIsotipoProps) {
  const px = isoDimensions[size];
  const bg = theme === "dark" ? "#141414" : "#F4F4F0";
  const ink = theme === "dark" ? "#FFFFFF" : "#141414";
  const stroke = theme === "dark" ? "#2E2E2B" : "#D6D6CE";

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
      {/* Corchete grueso `[` en Naranja Señal #FF4500 */}
      <path d="M12 11H26V17.5H19V46.5H26V53H12V11Z" fill="#FF4500" />
      {/* "L" robusta */}
      <path d="M29 15H37.5V41H52V49H29V15Z" fill={ink} />
    </svg>
  );
}
