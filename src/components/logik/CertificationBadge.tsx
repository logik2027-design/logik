import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type RefurbishedGrade = "Grado A+" | "Grado A" | "Empresarial";

export interface CertificationBadgeProps {
  grade: RefurbishedGrade;
  certifiedLabel?: string;
  className?: string;
}

export function CertificationBadge({
  grade,
  certifiedLabel = "Certificada en Taller LogiK",
  className,
}: CertificationBadgeProps) {
  return (
    <div className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <span className="inline-flex items-center rounded-full border border-[#141414] bg-[#141414] px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight text-white">
        {grade}
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFCCBA] bg-[#FFF0EB] px-2.5 py-0.5 text-xs font-semibold text-[#FF4500]">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF4500]"
        />
        <Check className="h-3 w-3 stroke-[2.5]" />
        <span>{certifiedLabel}</span>
      </span>
    </div>
  );
}
