import * as React from "react";
import {
  PAYMENT_METHOD_META,
  type EstadioSaleEvent,
} from "@/config/logikEstadioConfig";

export interface RecentSalesFeedProps {
  events: EstadioSaleEvent[];
}

export function RecentSalesFeed({ events }: RecentSalesFeedProps) {
  const visible = events.slice(0, 4);

  return (
    <section className="rounded-2xl border border-[#2E2E2B] bg-[#1C1C1A] p-4 flex flex-col min-h-0 flex-[35]">
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8A8A84]">
          Últimas Operaciones
        </span>
        <span className="font-mono text-[10px] text-[#FF4500] font-semibold">
          Tiempo Real
        </span>
      </div>

      <div className="flex-1 flex flex-col justify-between gap-1.5 min-h-0 overflow-hidden">
        {visible.map((ev) => {
          const pm = PAYMENT_METHOD_META[ev.paymentMethod];
          return (
            <div
              key={ev.id}
              className="animate-logik-feed-in flex items-center justify-between gap-2.5 rounded-xl border border-[#2E2E2B] bg-[#141414]/75 px-3 py-1.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="font-mono text-[10px] tabular-nums text-[#64748B] shrink-0">
                  {ev.time}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    {ev.itemLabel}
                  </p>
                  <p className="text-[10px] text-[#8A8A84] truncate">
                    {ev.advisorName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className="rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-semibold whitespace-nowrap"
                  style={{
                    color: pm.color,
                    borderColor: pm.border,
                    backgroundColor: pm.bgSoft,
                  }}
                >
                  {ev.paymentMethod}
                </span>
                <span className="font-mono text-xs font-extrabold tabular-nums text-white w-14 text-right">
                  ${ev.amountUsd}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
