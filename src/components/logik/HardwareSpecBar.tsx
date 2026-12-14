import * as React from "react";
import { Cpu, MemoryStick, HardDrive, BatteryCharging } from "lucide-react";
import { cn } from "@/lib/utils";

export interface HardwareSpecBarProps {
  processor: string;
  ram: string;
  storage: string;
  batteryHealth: number;
  className?: string;
}

export function HardwareSpecBar({
  processor,
  ram,
  storage,
  batteryHealth,
  className,
}: HardwareSpecBarProps) {
  const specs = [
    { label: "CPU", value: processor, icon: Cpu },
    { label: "RAM", value: ram, icon: MemoryStick },
    { label: "SSD", value: storage, icon: HardDrive },
    { label: "BAT", value: `${batteryHealth}%`, icon: BatteryCharging },
  ];

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2", className)}
      aria-label="Especificaciones técnicas de hardware"
    >
      {specs.map((spec) => {
        const Icon = spec.icon;
        return (
          <span
            key={spec.label}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6D6CE] bg-[#E5E5E0] px-2.5 py-1 font-mono text-xs font-medium tabular-nums text-[#141414]"
          >
            <Icon className="h-3.5 w-3.5 shrink-0 text-[#52524E]" />
            <span>{spec.value}</span>
          </span>
        );
      })}
    </div>
  );
}
