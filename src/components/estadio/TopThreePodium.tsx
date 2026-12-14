import * as React from "react";
import type { EstadioAdvisor } from "@/config/logikEstadioConfig";
import { cn } from "@/lib/utils";

export interface TopThreePodiumProps {
  topThree: EstadioAdvisor[];
}

function fmt(amount: number) {
  return `$${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function TopThreePodium({ topThree }: TopThreePodiumProps) {
  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  // Visual podium order: #2 (left), #1 (center tallest), #3 (right)
  const slots = [
    {
      rank: 2,
      label: "#2",
      medalColor: "#CBD5E1",
      advisor: second,
      heightClass: "h-[76%]",
      highlight: false,
    },
    {
      rank: 1,
      label: "#1",
      medalColor: "#F59E0B",
      advisor: first,
      heightClass: "h-full",
      highlight: true,
    },
    {
      rank: 3,
      label: "#3",
      medalColor: "#CD7F32",
      advisor: third,
      heightClass: "h-[66%]",
      highlight: false,
    },
  ];

  return (
    <section className="rounded-2xl border border-[#222B26] bg-[#121815] p-4 xl:p-5 flex flex-col justify-between min-h-0">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#828D87]">
          Podio Top 3
        </span>
        <span className="font-mono text-[11px] text-[#B6FF00] font-semibold">
          Líderes del Día
        </span>
      </div>

      <div className="grid flex-1 grid-cols-3 items-end gap-2.5 min-h-[200px]">
        {slots.map((slot) => {
          if (!slot.advisor) return <div key={slot.rank} />;
          return (
            <div
              key={`${slot.rank}-${slot.advisor.id}`}
              className={cn(
                "flex flex-col items-center justify-between rounded-xl border p-3 text-center transition-all duration-500",
                slot.heightClass,
                slot.highlight
                  ? "border-[#B6FF00] bg-[#B6FF00]/10 shadow-[0_0_24px_rgba(182, 255, 0,0.16)]"
                  : "border-[#222B26] bg-[#090D0B]/80"
              )}
            >
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className="font-mono text-xs font-extrabold tracking-wider"
                  style={{ color: slot.medalColor }}
                >
                  {slot.label}
                </span>

                <div
                  className={cn(
                    "flex items-center justify-center rounded-full font-mono font-bold",
                    slot.highlight
                      ? "h-11 w-11 bg-[#B6FF00] text-[#090D0B] font-bold text-sm"
                      : "h-9 w-9 bg-[#222B26] text-white text-xs"
                  )}
                >
                  {slot.advisor.initials}
                </div>

                <p className="font-display text-xs xl:text-sm font-bold text-white leading-tight line-clamp-1">
                  {slot.advisor.shortName}
                </p>
              </div>

              <div className="pt-2 border-t border-white/10 w-full space-y-0.5">
                <p className="font-mono text-sm xl:text-base font-extrabold tabular-nums text-white">
                  {fmt(slot.advisor.totalUsd)}
                </p>
                <p className="font-mono text-[10px] tabular-nums text-[#828D87]">
                  {slot.advisor.dealsCount} cierres
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
