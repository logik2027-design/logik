import * as React from "react";
import { cn } from "@/lib/utils";

export interface LogikLogoProps {
  theme?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showAccentRule?: boolean;
  className?: string;
}

const dimensions = {
  sm: { width: 92, height: 26 },
  md: { width: 120, height: 34 },
  lg: { width: 168, height: 48 },
};

export function LogikLogo({
  theme = "light",
  size = "md",
  showAccentRule = false,
  className,
}: LogikLogoProps) {
  const { width, height } = dimensions[size];
  const ink = theme === "dark" ? "#FFFFFF" : "#0A0A0A";

  return (
    <span
      className={cn("inline-flex flex-col items-start select-none", className)}
      aria-label="LogiK"
    >
      <svg
        width={width}
        height={height}
        viewBox="0 0 120 34"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="LogiK"
        className="block"
      >
        {/* L — geométrica sólida */}
        <path d="M2 4H7.2V21.8H18.5V26.8H2V4Z" fill={ink} />

        {/* o — anillo geométrico limpio */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M29.5 10.2C24.4 10.2 20.6 13.8 20.6 18.6C20.6 23.4 24.4 27.1 29.5 27.1C34.6 27.1 38.4 23.4 38.4 18.6C38.4 13.8 34.6 10.2 29.5 10.2ZM29.5 14.7C27.2 14.7 25.6 16.3 25.6 18.6C25.6 21.0 27.2 22.6 29.5 22.6C31.8 22.6 33.4 21.0 33.4 18.6C33.4 16.3 31.8 14.7 29.5 14.7Z"
          fill={ink}
        />

        {/* g — geométrica industrial con descendente preciso */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M54.1 10.6H58.9V25.2C58.9 30.2 55.4 33.2 49.6 33.2C45.3 33.2 42.3 31.3 41.3 28.4L45.9 27.1C46.5 28.4 47.8 29.1 49.7 29.1C52.5 29.1 54.0 27.7 54.0 25.1V24.1C52.8 25.7 50.9 26.6 48.6 26.6C44.0 26.6 40.6 23.1 40.6 18.4C40.6 13.6 44.0 10.2 48.6 10.2C51.0 10.2 52.9 11.1 54.1 12.7V10.6ZM49.8 14.6C47.3 14.6 45.6 16.2 45.6 18.4C45.6 20.6 47.3 22.2 49.8 22.2C52.2 22.2 54.0 20.6 54.0 18.4C54.0 16.2 52.2 14.6 49.8 14.6Z"
          fill={ink}
        />

        {/* i — asta vertical */}
        <rect x="64.5" y="10.6" width="5" height="16.2" fill={ink} />

        {/* Detalle 1: Punto cuadrado perfecto sobre la "i" en Azul Eléctrico #0052FF */}
        <rect x="64.5" y="3.2" width="5" height="5" fill="#0052FF" />

        {/* Detalle 2: K mayúscula con separación vertical limpia entre barra izquierda y ángulo < */}
        <rect x="76.5" y="4" width="5.2" height="22.8" fill={ink} />
        <path
          d="M85.4 15.4L96.3 4H103.0L91.8 15.4L103.6 26.8H96.7L85.4 15.4Z"
          fill={ink}
        />
      </svg>

      {showAccentRule && (
        <span
          aria-hidden="true"
          className="mt-1.5 block h-[2px] w-full bg-[#0052FF]"
        />
      )}
    </span>
  );
}
