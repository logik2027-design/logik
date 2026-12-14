import * as React from "react";
import type { EstadioHourlyBucket } from "@/config/logikEstadioConfig";
import { cn } from "@/lib/utils";

export interface HourlySalesChartProps {
  buckets: EstadioHourlyBucket[];
  pulsingHour: number | null;
}

function fmtShort(amount: number) {
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}k`;
  }
  return `$${amount}`;
}

export function HourlySalesChart({
  buckets,
  pulsingHour,
}: HourlySalesChartProps) {
  const maxVal = Math.max(1000, ...buckets.map((b) => b.totalUsd));
  const peakHour = buckets.reduce(
    (best, curr) => (curr.totalUsd > best.totalUsd ? curr : best),
    buckets[0]
  )?.hour;

  return (
    <section className="rounded-2xl border border-[#222B26] bg-[#121815] p-4 xl:p-5 flex flex-col justify-between min-h-0">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#828D87]">
          Ritmo por Hora (9AM – 7PM)
        </span>
        <span className="font-mono text-[11px] text-[#828D87] tabular-nums">
          Pico: <strong className="text-white">{fmtShort(maxVal)}</strong>
        </span>
      </div>

      <div className="flex flex-1 items-end justify-between gap-1.5 min-h-[200px] pt-4">
        {buckets.map((bucket) => {
          const heightPct =
            bucket.totalUsd > 0
              ? Math.max(8, (bucket.totalUsd / maxVal) * 100)
              : 3;
          const isHighlighted =
            bucket.hour === pulsingHour || bucket.hour === peakHour;
          const isPulsing = bucket.hour === pulsingHour;

          return (
            <div
              key={bucket.hour}
              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
            >
              <span
                className={cn(
                  "font-mono text-[9px] tabular-nums transition-opacity",
                  bucket.totalUsd > 0
                    ? isHighlighted
                      ? "text-white font-semibold"
                      : "text-[#828D87]"
                    : "opacity-0"
                )}
              >
                {fmtShort(bucket.totalUsd)}
              </span>

              <div className="relative flex w-full flex-1 items-end justify-center">
                <div
                  className={cn(
                    "w-full max-w-[26px] rounded-t-md transition-all duration-500 ease-out",
                    bucket.totalUsd === 0
                      ? "bg-[#222B26]/60"
                      : isHighlighted
                      ? "bg-[#B6FF00]"
                      : "bg-[#222B26] hover:bg-[#334155]",
                    isPulsing &&
                      "shadow-[0_0_20px_rgba(182, 255, 0,0.85)] ring-1 ring-white/50"
                  )}
                  style={{ height: `${heightPct}%` }}
                />
              </div>

              <span
                className={cn(
                  "font-mono text-[10px] tabular-nums",
                  isHighlighted ? "text-[#B6FF00] font-bold" : "text-[#828D87]"
                )}
              >
                {bucket.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
