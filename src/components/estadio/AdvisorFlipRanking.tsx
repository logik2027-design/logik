"use client";

import * as React from "react";
import {
  LOGIK_ESTADIO_CONFIG,
  PAYMENT_METHOD_META,
  type EstadioAdvisor,
  type EstadioPaymentMethod,
} from "@/config/logikEstadioConfig";
import { cn } from "@/lib/utils";

export interface ActiveRowFlash {
  eventId: string;
  advisorId: string;
  amountUsd: number;
  paymentMethod: EstadioPaymentMethod;
}

export interface AdvisorFlipRankingProps {
  advisors: EstadioAdvisor[]; // Already sorted descending by totalUsd
  rankDeltas: Record<string, "up" | "down">;
  activeFlash: ActiveRowFlash | null;
}

function fmt(amount: number) {
  return `$${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function AdvisorFlipRanking({
  advisors,
  rankDeltas,
  activeFlash,
}: AdvisorFlipRankingProps) {
  const rowRefs = React.useRef<Map<string, HTMLDivElement>>(new Map());
  const prevTopsRef = React.useRef<Map<string, number>>(new Map());

  // FLIP animation on order change
  React.useLayoutEffect(() => {
    const nextTops = new Map<string, number>();

    advisors.forEach((adv) => {
      const el = rowRefs.current.get(adv.id);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      nextTops.set(adv.id, rect.top);

      const prevTop = prevTopsRef.current.get(adv.id);
      if (prevTop !== undefined) {
        const deltaY = prevTop - rect.top;
        if (Math.abs(deltaY) > 1) {
          el.style.transition = "none";
          el.style.transform = `translateY(${deltaY}px)`;
          // Force layout reflow
          void el.offsetHeight;
          el.style.transition =
            "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)";
          el.style.transform = "translateY(0)";
        }
      }
    });

    prevTopsRef.current = nextTops;
  }, [advisors]);

  return (
    <section className="rounded-2xl border border-[#1E293B] bg-[#14161A] p-4 flex flex-col min-h-0 flex-[65]">
      <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#94A3B8]">
          Ranking en Vivo · Asesores &amp; Técnicos
        </span>
        <span className="font-mono text-[10px] text-[#94A3B8] uppercase">
          Cierres / Total
        </span>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-12 items-center px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#64748B] border-b border-[#1E293B] shrink-0">
        <span className="col-span-2">#</span>
        <span className="col-span-5">Asesor</span>
        <span className="col-span-2 text-right">Cierres</span>
        <span className="col-span-3 text-right">Total</span>
      </div>

      {/* FLIP Rows */}
      <div className="mt-2 flex-1 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden">
        {advisors.map((adv, index) => {
          const rank = index + 1;
          const team = LOGIK_ESTADIO_CONFIG.teams[adv.teamId];
          const delta = rankDeltas[adv.id];
          const isFlashing = activeFlash?.advisorId === adv.id;
          const flashMeta = isFlashing
            ? PAYMENT_METHOD_META[activeFlash.paymentMethod]
            : null;

          return (
            <div
              key={adv.id}
              ref={(node) => {
                if (node) rowRefs.current.set(adv.id, node);
                else rowRefs.current.delete(adv.id);
              }}
              className={cn(
                "relative grid grid-cols-12 items-center rounded-xl border px-3 py-2 transition-colors duration-300 will-change-transform",
                rank === 1 && !isFlashing
                  ? "border-[#0052FF]/45 bg-[#0052FF]/10"
                  : "border-[#1E293B] bg-[#0A0A0A]/70"
              )}
              style={
                isFlashing && flashMeta
                  ? {
                      borderColor: flashMeta.border,
                      backgroundColor: flashMeta.bgSoft,
                      boxShadow: `0 0 22px ${flashMeta.bgSoft}`,
                    }
                  : undefined
              }
            >
              {/* Rank + ▲/▼ indicator */}
              <div className="col-span-2 flex items-center gap-1.5">
                <span
                  className={cn(
                    "font-mono text-xs font-extrabold tabular-nums w-5",
                    rank === 1 ? "text-[#0052FF]" : "text-[#94A3B8]"
                  )}
                >
                  {String(rank).padStart(2, "0")}
                </span>
                {delta === "up" && (
                  <span className="text-[10px] font-bold text-[#10B981]">
                    ▲
                  </span>
                )}
                {delta === "down" && (
                  <span className="text-[10px] font-bold text-[#EF4444]">
                    ▼
                  </span>
                )}
              </div>

              {/* Advisor + Team Tag */}
              <div className="col-span-5 flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1E293B] font-mono text-[10px] font-bold text-white">
                  {adv.initials}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xs xl:text-sm font-bold text-white truncate">
                    {adv.name}
                  </p>
                  <span
                    className="inline-block font-mono text-[9px] font-semibold uppercase tracking-wider"
                    style={{ color: team.accentColor }}
                  >
                    {team.shortTag}
                  </span>
                </div>
              </div>

              {/* Deals */}
              <div className="col-span-2 text-right font-mono text-xs tabular-nums text-[#94A3B8]">
                {adv.dealsCount}
              </div>

              {/* Total */}
              <div className="col-span-3 text-right font-mono text-xs xl:text-sm font-extrabold tabular-nums text-white">
                {fmt(adv.totalUsd)}
              </div>

              {/* Floating Payment Flash Badge */}
              {isFlashing && flashMeta && activeFlash && (
                <span
                  key={activeFlash.eventId}
                  className="animate-logik-float-badge pointer-events-none absolute right-2 -top-2.5 z-20 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums shadow-lg"
                  style={{
                    backgroundColor: "#0A0A0A",
                    borderColor: flashMeta.color,
                    color: flashMeta.color,
                  }}
                >
                  +${activeFlash.amountUsd} · {activeFlash.paymentMethod}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
