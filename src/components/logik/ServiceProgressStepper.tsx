import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ServiceStep {
  code: string;
  title: string;
  detail?: string;
}

export interface ServiceProgressStepperProps {
  steps?: ServiceStep[];
  currentStepIndex: number; // 0-based index of the active step
  className?: string;
}

const DEFAULT_STEPS: ServiceStep[] = [
  { code: "01", title: "Recepción", detail: "Ingreso e inventario" },
  { code: "02", title: "Diagnóstico", detail: "Revisión técnica" },
  { code: "03", title: "Reparación", detail: "Intervención en taller" },
  { code: "04", title: "Control y Entrega", detail: "Pruebas finales" },
];

export function ServiceProgressStepper({
  steps = DEFAULT_STEPS,
  currentStepIndex,
  className,
}: ServiceProgressStepperProps) {
  return (
    <ol
      className={cn(
        "grid grid-cols-1 gap-4 md:grid-cols-4 md:gap-0",
        className
      )}
      aria-label="Progreso de orden de servicio"
    >
      {steps.map((step, index) => {
        const isCompleted = index < currentStepIndex;
        const isActive = index === currentStepIndex;
        const isReached = isCompleted || isActive;
        const isLast = index === steps.length - 1;

        return (
          <li
            key={step.code}
            className="relative flex items-start gap-3 md:flex-col md:gap-2.5 md:pr-4"
          >
            {/* Horizontal connector (desktop) */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "hidden md:block absolute top-3.5 left-9 right-2 h-[1.5px]",
                  isCompleted ? "bg-[#FF4500]" : "bg-[#D6D6CE]"
                )}
              />
            )}

            {/* Vertical connector (mobile) */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn(
                  "md:hidden absolute left-3.5 top-8 -bottom-4 w-[1.5px]",
                  isCompleted ? "bg-[#FF4500]" : "bg-[#D6D6CE]"
                )}
              />
            )}

            {/* Step number indicator */}
            <div
              className={cn(
                "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] font-semibold tabular-nums transition-colors",
                isCompleted &&
                  "border-[#FF4500] bg-[#FF4500] text-white",
                isActive &&
                  "border-[#FF4500] bg-[#FFF0EB] text-[#FF4500] ring-4 ring-[#FF4500]/10",
                !isReached &&
                  "border-[#D6D6CE] bg-white text-[#8A8A84]"
              )}
            >
              {isCompleted ? (
                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              ) : (
                step.code
              )}
            </div>

            {/* Step label */}
            <div className="min-w-0 pt-0.5 md:pt-0">
              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "font-mono text-[11px] font-semibold tabular-nums",
                    isReached ? "text-[#FF4500]" : "text-[#8A8A84]"
                  )}
                >
                  {step.code}
                </span>
                <p
                  className={cn(
                    "text-xs font-semibold tracking-tight",
                    isReached ? "text-[#141414]" : "text-[#8A8A84]"
                  )}
                >
                  {step.title}
                </p>
              </div>
              {step.detail && (
                <p className="mt-0.5 text-[11px] text-[#52524E]">
                  {step.detail}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
