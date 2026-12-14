import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface RefurbishedChecklistItem {
  label: string;
  verified?: boolean;
}

export interface RefurbishedChecklistProps {
  items?: RefurbishedChecklistItem[];
  className?: string;
}

const DEFAULT_ITEMS: RefurbishedChecklistItem[] = [
  { label: "Diagnóstico de placa", verified: true },
  { label: "Pasta térmica nueva y limpieza", verified: true },
  { label: "Test de SSD y RAM", verified: true },
  { label: "Batería y cargador verificados", verified: true },
];

export function RefurbishedChecklist({
  items = DEFAULT_ITEMS,
  className,
}: RefurbishedChecklistProps) {
  return (
    <ul
      className={cn(
        "grid grid-cols-1 gap-2 sm:grid-cols-2",
        className
      )}
    >
      {items.map((item) => {
        const verified = item.verified !== false;
        return (
          <li
            key={item.label}
            className="flex items-center gap-2 text-xs font-medium text-[#141414]"
          >
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                verified
                  ? "border-[#FFCCBA] bg-[#FFF0EB] text-[#FF4500]"
                  : "border-[#D6D6CE] bg-[#E5E5E0] text-[#8A8A84]"
              )}
            >
              <Check className="h-2.5 w-2.5 stroke-[2.75]" />
            </span>
            <span className={cn(!verified && "text-[#8A8A84]")}>
              {item.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
