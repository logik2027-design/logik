"use client";

import * as React from "react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import {
  PAYMENT_METHOD_META,
  type EstadioSaleEvent,
} from "@/config/logikEstadioConfig";
import { cn } from "@/lib/utils";

function useAnimatedNumber(target: number, durationMs = 550) {
  const [display, setDisplay] = React.useState(target);
  const prevRef = React.useRef(target);

  React.useEffect(() => {
    const start = prevRef.current;
    const diff = target - start;
    if (diff === 0) return;

    let frameId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, durationMs]);

  return display;
}

function formatUsdCompact(amount: number) {
  return `$${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export interface EstadioHeaderProps {
  totalUsd: number;
  goalUsd: number;
  tickerEvents: EstadioSaleEvent[];
}

export function EstadioHeader({
  totalUsd,
  goalUsd,
  tickerEvents,
}: EstadioHeaderProps) {
  const animatedTotal = useAnimatedNumber(totalUsd);
  const [clock, setClock] = React.useState("--:--:--");

  React.useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("es-VE", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const rawPct = goalUsd > 0 ? (totalUsd / goalUsd) * 100 : 0;
  const barWidth = Math.min(100, rawPct);
  const goalReached = totalUsd >= goalUsd;

  const marqueeItems = tickerEvents.slice(0, 12);

  return (
    <header className="shrink-0 space-y-2.5">
      {/* Top Broadcast Bar */}
      <div
        className={cn(
          "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between rounded-2xl border bg-[#12171A] px-5 py-3 transition-colors duration-500",
          goalReached
            ? "border-[#10B981]/60 shadow-[0_0_24px_rgba(16,185,129,0.12)]"
            : "border-[#1F2933]"
        )}
      >
        {/* Left: Logo + EN VIVO + Clock */}
        <div className="flex items-center gap-4 shrink-0">
          <LogikLogo theme="dark" size="md" />

          <div className="h-7 w-px bg-[#1F2933] hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-[#10B981]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
              </span>
              EN VIVO
            </span>

            <span className="font-mono text-sm font-semibold tabular-nums text-[#94A3B8]">
              {clock}
            </span>
          </div>
        </div>

        {/* Center / Right: Giant Global Goal Bar */}
        <div className="flex-1 lg:max-w-3xl space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[#94A3B8]">
                Meta Global del Día
              </span>
              {goalReached && (
                <span className="rounded-full border border-[#10B981]/50 bg-[#10B981]/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#10B981]">
                  META SUPERADA
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xl xl:text-2xl font-extrabold tabular-nums text-white">
                {formatUsdCompact(animatedTotal)}
                <span className="text-sm font-medium text-[#94A3B8]">
                  {" "}
                  / {formatUsdCompact(goalUsd)}
                </span>
              </span>
              <span
                className={cn(
                  "font-mono text-lg xl:text-xl font-extrabold tabular-nums",
                  goalReached ? "text-[#10B981]" : "text-[#38BDF8]"
                )}
              >
                {rawPct.toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Progress bar with continuous shimmer (#0047FF -> #38BDF8) */}
          <div
            className={cn(
              "relative h-5 w-full overflow-hidden rounded-full bg-[#1F2933] border",
              goalReached ? "border-[#10B981]/50" : "border-[#1F2933]"
            )}
          >
            <div
              className={cn(
                "relative h-full rounded-full transition-all duration-700 ease-out overflow-hidden",
                goalReached
                  ? "bg-[#10B981]"
                  : "bg-gradient-to-r from-[#0047FF] to-[#38BDF8]"
              )}
              style={{ width: `${barWidth}%` }}
            >
              {/* Diagonal continuous shimmer */}
              <div
                aria-hidden="true"
                className="animate-logik-shimmer pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Continuous Marquee Tape */}
      <div className="relative overflow-hidden rounded-xl border border-[#1F2933] bg-[#12171A] py-2">
        <div className="animate-logik-marquee flex items-center">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex items-center shrink-0"
            >
              {marqueeItems.map((ev) => {
                const pm = PAYMENT_METHOD_META[ev.paymentMethod];
                return (
                  <span
                    key={`${dupIndex}-${ev.id}`}
                    className="inline-flex items-center gap-2 px-5 text-xs whitespace-nowrap"
                  >
                    <span className="font-mono text-[#94A3B8] tabular-nums">
                      {ev.time}
                    </span>
                    <span className="font-semibold text-white">
                      {ev.advisorName}
                    </span>
                    <span className="text-[#475569]">·</span>
                    <span className="text-[#CBD5E1]">{ev.itemLabel}</span>
                    <span className="text-[#475569]">·</span>
                    <span className="font-mono font-bold tabular-nums text-white">
                      ${ev.amountUsd}
                    </span>
                    <span className="text-[#475569]">·</span>
                    <span
                      className="font-mono text-[11px] font-semibold"
                      style={{ color: pm.color }}
                    >
                      {ev.paymentMethod}
                    </span>
                    <span className="ml-3 text-[#0047FF] font-bold">•</span>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
