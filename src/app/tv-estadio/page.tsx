"use client";

import * as React from "react";
import { Zap, Play, Pause, EyeOff, Eye } from "lucide-react";
import {
  ALL_PAYMENT_METHODS,
  INITIAL_ESTADIO_ADVISORS,
  INITIAL_ESTADIO_FEED,
  INITIAL_HOURLY_SALES,
  LOGIK_ESTADIO_CONFIG,
  SIMULATED_CATALOG_ITEMS,
  type EstadioAdvisor,
  type EstadioHourlyBucket,
  type EstadioSaleEvent,
} from "@/config/logikEstadioConfig";
import { EstadioHeader } from "@/components/estadio/EstadioHeader";
import { TeamDuelCard } from "@/components/estadio/TeamDuelCard";
import { TopThreePodium } from "@/components/estadio/TopThreePodium";
import { HourlySalesChart } from "@/components/estadio/HourlySalesChart";
import {
  AdvisorFlipRanking,
  type ActiveRowFlash,
} from "@/components/estadio/AdvisorFlipRanking";
import { RecentSalesFeed } from "@/components/estadio/RecentSalesFeed";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

function sortAdvisors(list: EstadioAdvisor[]) {
  return [...list].sort((a, b) => {
    if (b.totalUsd !== a.totalUsd) return b.totalUsd - a.totalUsd;
    return b.dealsCount - a.dealsCount;
  });
}

function getCurrentHourSlot(): number {
  const h = new Date().getHours();
  if (h < 9) return 10;
  if (h > 19) return 17;
  return h;
}

function formatCurrentHHMM(): string {
  const now = new Date();
  return now.toLocaleTimeString("es-VE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export default function TvEstadioPage() {
  const [advisors, setAdvisors] = React.useState<EstadioAdvisor[]>(() =>
    sortAdvisors(INITIAL_ESTADIO_ADVISORS)
  );
  const [hourly, setHourly] = React.useState<EstadioHourlyBucket[]>(
    INITIAL_HOURLY_SALES
  );
  const [feed, setFeed] =
    React.useState<EstadioSaleEvent[]>(INITIAL_ESTADIO_FEED);
  const [rankDeltas, setRankDeltas] = React.useState<
    Record<string, "up" | "down">
  >({});
  const [activeFlash, setActiveFlash] = React.useState<ActiveRowFlash | null>(
    null
  );
  const [pulsingHour, setPulsingHour] = React.useState<number | null>(null);
  const [autoSimulate, setAutoSimulate] = React.useState<boolean>(false);
  const [cleanTvMode, setCleanTvMode] = React.useState<boolean>(false);

  const flashTimerRef = React.useRef<number | null>(null);
  const deltaTimerRef = React.useRef<number | null>(null);
  const pulseTimerRef = React.useRef<number | null>(null);

  const applySaleEvent = React.useCallback(
    (payload: {
      advisorIndex?: number;
      itemLabel?: string;
      amountUsd?: number;
      paymentMethod?: (typeof ALL_PAYMENT_METHODS)[number];
    }) => {
      setAdvisors((prevSorted) => {
        const targetIndex =
          payload.advisorIndex !== undefined
            ? payload.advisorIndex % prevSorted.length
            : Math.floor(Math.random() * prevSorted.length);
        const chosen = prevSorted[targetIndex];
        const catalog = SIMULATED_CATALOG_ITEMS[chosen.teamId];
        const fallbackItem =
          catalog[Math.floor(Math.random() * catalog.length)];
        const itemLabel = payload.itemLabel ?? fallbackItem.label;
        const amountUsd = Math.round(
          payload.amountUsd ?? fallbackItem.priceUsd
        );
        const paymentMethod =
          payload.paymentMethod ??
          ALL_PAYMENT_METHODS[
            Math.floor(Math.random() * ALL_PAYMENT_METHODS.length)
          ];

        const hourSlot = getCurrentHourSlot();
        const eventId = `ev-${Date.now()}-${Math.floor(Math.random() * 999)}`;
        const prevOrderIds = prevSorted.map((a) => a.id);

        const updatedUnsorted = prevSorted.map((adv) =>
          adv.id === chosen.id
            ? {
                ...adv,
                totalUsd: adv.totalUsd + amountUsd,
                dealsCount: adv.dealsCount + 1,
              }
            : adv
        );

        const nextSorted = sortAdvisors(updatedUnsorted);

        const nextDeltas: Record<string, "up" | "down"> = {};
        nextSorted.forEach((adv, nextIdx) => {
          const prevIdx = prevOrderIds.indexOf(adv.id);
          if (prevIdx !== -1 && nextIdx < prevIdx) {
            nextDeltas[adv.id] = "up";
          } else if (prevIdx !== -1 && nextIdx > prevIdx) {
            nextDeltas[adv.id] = "down";
          }
        });

        if (Object.keys(nextDeltas).length > 0) {
          setRankDeltas(nextDeltas);
          if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
          deltaTimerRef.current = window.setTimeout(() => {
            setRankDeltas({});
          }, 4000);
        }

        setActiveFlash({
          eventId,
          advisorId: chosen.id,
          amountUsd,
          paymentMethod,
        });
        if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = window.setTimeout(() => {
          setActiveFlash(null);
        }, 1200);

        setHourly((prevHourly) =>
          prevHourly.map((bucket) =>
            bucket.hour === hourSlot
              ? { ...bucket, totalUsd: bucket.totalUsd + amountUsd }
              : bucket
          )
        );
        setPulsingHour(hourSlot);
        if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => {
          setPulsingHour(null);
        }, 1200);

        const newEvent: EstadioSaleEvent = {
          id: eventId,
          time: formatCurrentHHMM(),
          hourSlot,
          advisorId: chosen.id,
          advisorName: chosen.shortName,
          teamId: chosen.teamId,
          itemLabel,
          amountUsd,
          paymentMethod,
        };
        setFeed((prevFeed) => [newEvent, ...prevFeed].slice(0, 20));

        return nextSorted;
      });
    },
    []
  );

  const simulateSale = React.useCallback(() => {
    applySaleEvent({});
  }, [applySaleEvent]);

  // Suscripción a Supabase Realtime (public.sales INSERT)
  React.useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel("logik-estadio-sales-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sales" },
        (payload) => {
          const row = payload.new as {
            invoice?: string;
            customer?: string;
            payment_method?: string;
            total_usd?: number;
          };
          const rawPm = row.payment_method ?? "";
          const mappedPm: (typeof ALL_PAYMENT_METHODS)[number] =
            rawPm === "Efectivo USD"
              ? "Efectivo $"
              : rawPm === "Zelle"
              ? "Zelle"
              : rawPm === "Pago Móvil"
              ? "Pago Móvil"
              : rawPm === "Cashea"
              ? "Cashea"
              : "Punto de Venta";

          applySaleEvent({
            itemLabel: `${row.invoice ?? "POS"} · ${row.customer ?? "Mostrador"}`,
            amountUsd: Number(row.total_usd) || 100,
            paymentMethod: mappedPm,
          });
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [applySaleEvent]);

  // Auto-Simulación cada 5s
  React.useEffect(() => {
    if (!autoSimulate) return;
    const interval = window.setInterval(
      simulateSale,
      LOGIK_ESTADIO_CONFIG.autoSimulationIntervalMs
    );
    return () => window.clearInterval(interval);
  }, [autoSimulate, simulateSale]);

  // Atajo de teclado H (Modo TV Limpio)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "h" || e.key === "H") {
        setCleanTvMode((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Cleanup timers on unmount
  React.useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
      if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  // Totales agregados
  const totalGlobalUsd = advisors.reduce((sum, a) => sum + a.totalUsd, 0);
  const refurbishedAdvisors = advisors.filter(
    (a) => a.teamId === "refurbished"
  );
  const tallerAdvisors = advisors.filter((a) => a.teamId === "taller");

  const refurbishedTotal = refurbishedAdvisors.reduce(
    (s, a) => s + a.totalUsd,
    0
  );
  const refurbishedDeals = refurbishedAdvisors.reduce(
    (s, a) => s + a.dealsCount,
    0
  );
  const tallerTotal = tallerAdvisors.reduce((s, a) => s + a.totalUsd, 0);
  const tallerDeals = tallerAdvisors.reduce((s, a) => s + a.dealsCount, 0);

  return (
    <div className="min-h-screen lg:h-screen lg:w-screen lg:overflow-hidden bg-[#090D0B] text-white p-3 xl:p-4 flex flex-col gap-3 select-none">
      {/* ZONA A — CABECERA, META GLOBAL Y MARQUEE */}
      <EstadioHeader
        totalUsd={totalGlobalUsd}
        goalUsd={LOGIK_ESTADIO_CONFIG.dailyGoalUsd}
        tickerEvents={feed}
      />

      {/* ZONA B (58% / 7 cols) + ZONA C (42% / 5 cols) */}
      <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 lg:grid-cols-12">
        {/* ZONA B — COLUMNA IZQUIERDA (58%) */}
        <div className="flex flex-col gap-3 lg:col-span-7 min-h-0">
          <TeamDuelCard
            refurbishedTotal={refurbishedTotal}
            refurbishedDeals={refurbishedDeals}
            tallerTotal={tallerTotal}
            tallerDeals={tallerDeals}
          />

          <div className="grid flex-1 min-h-0 grid-cols-1 gap-3 md:grid-cols-2">
            <TopThreePodium topThree={advisors.slice(0, 3)} />
            <HourlySalesChart buckets={hourly} pulsingHour={pulsingHour} />
          </div>
        </div>

        {/* ZONA C — COLUMNA DERECHA (42%) */}
        <div className="flex flex-col gap-3 lg:col-span-5 min-h-0">
          <AdvisorFlipRanking
            advisors={advisors}
            rankDeltas={rankDeltas}
            activeFlash={activeFlash}
          />
          <RecentSalesFeed events={feed} />
        </div>
      </div>

      {/* BARRA DE SIMULACIÓN FLOTANTE (OCULTABLE CON TECLA H) */}
      {cleanTvMode ? (
        <button
          type="button"
          onClick={() => setCleanTvMode(false)}
          title="Presiona H para mostrar controles"
          className="fixed bottom-3 right-3 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#1F2933] bg-[#12171A]/60 px-2.5 py-1 font-mono text-[10px] text-[#64748B] opacity-40 hover:opacity-100 hover:text-white transition-all backdrop-blur"
        >
          <Eye className="h-3 w-3" />
          H
        </button>
      ) : (
        <div className="fixed bottom-4 right-4 z-40 flex flex-wrap items-center gap-2 rounded-full border border-[#1F2933] bg-[#12171A]/90 px-3 py-1.5 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={simulateSale}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0047FF] px-3.5 py-1.5 text-xs font-semibold text-white font-semibold transition-all hover:bg-[#0038CC] active:scale-[0.97]"
          >
            <Zap className="h-3.5 w-3.5" />
            Simular Nueva Venta
          </button>

          <button
            type="button"
            onClick={() => setAutoSimulate((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all",
              autoSimulate
                ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                : "border-[#1F2933] bg-[#090D0B] text-[#94A3B8] hover:text-white"
            )}
          >
            {autoSimulate ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            Auto (5s)
          </button>

          <button
            type="button"
            onClick={() => setCleanTvMode(true)}
            title="Ocultar barra (Atajo: tecla H)"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#1F2933] bg-[#090D0B] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#94A3B8] hover:text-white transition-colors"
          >
            <EyeOff className="h-3.5 w-3.5" />
            [H] TV Limpio
          </button>
        </div>
      )}
    </div>
  );
}
