import * as React from "react";
import { cn } from "@/lib/utils";

export type ServiceOrderStatus =
  | "Recibido"
  | "En Diagnóstico"
  | "Esperando Aprobación"
  | "En Reparación"
  | "Control de Calidad"
  | "Listo para Entrega"
  | "Entregado";

export interface ServiceOrderStatusBadgeProps {
  status: ServiceOrderStatus;
  className?: string;
}

const statusStyles: Record<
  ServiceOrderStatus,
  { container: string; dot: string }
> = {
  Recibido: {
    container: "bg-[#E5E5E0] text-[#334155] border-[#CBD5E1]",
    dot: "bg-[#52524E]",
  },
  "En Diagnóstico": {
    container: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    dot: "bg-[#B45309]",
  },
  "Esperando Aprobación": {
    container: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    dot: "bg-[#B45309]",
  },
  "En Reparación": {
    container: "bg-[#FFF0EB] text-[#FF4500] border-[#FFCCBA]",
    dot: "bg-[#FF4500]",
  },
  "Control de Calidad": {
    container: "bg-[#FFF0EB] text-[#FF4500] border-[#FFCCBA]",
    dot: "bg-[#FF4500]",
  },
  "Listo para Entrega": {
    container: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
    dot: "bg-[#047857]",
  },
  Entregado: {
    container: "bg-[#E5E5E0] text-[#334155] border-[#CBD5E1]",
    dot: "bg-[#334155]",
  },
};

export function ServiceOrderStatusBadge({
  status,
  className,
}: ServiceOrderStatusBadgeProps) {
  const style = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        style.container,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", style.dot)}
      />
      {status}
    </span>
  );
}
