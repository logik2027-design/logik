import * as React from "react";
import { LOGIK_ESTADIO_CONFIG } from "@/config/logikEstadioConfig";

export interface TeamDuelCardProps {
  refurbishedTotal: number;
  refurbishedDeals: number;
  tallerTotal: number;
  tallerDeals: number;
}

function fmt(amount: number) {
  return `$${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function TeamDuelCard({
  refurbishedTotal,
  refurbishedDeals,
  tallerTotal,
  tallerDeals,
}: TeamDuelCardProps) {
  const teamA = LOGIK_ESTADIO_CONFIG.teams.refurbished;
  const teamB = LOGIK_ESTADIO_CONFIG.teams.taller;

  const combined = Math.max(1, refurbishedTotal + tallerTotal);
  const pctA = (refurbishedTotal / combined) * 100;
  const pctB = 100 - pctA;

  const diff = Math.abs(refurbishedTotal - tallerTotal);
  const leader =
    refurbishedTotal > tallerTotal
      ? teamA
      : tallerTotal > refurbishedTotal
      ? teamB
      : null;

  return (
    <section className="rounded-2xl border border-[#1E293B] bg-[#14161A] p-4 xl:p-5 flex flex-col justify-between gap-3.5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-[#94A3B8]">
          Duelo de Equipos · En Vivo
        </span>
        {leader ? (
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
            style={{
              borderColor: `${leader.accentColor}66`,
              backgroundColor: `${leader.accentColor}1A`,
              color: leader.accentColor,
            }}
          >
            {leader.shortTag} +{fmt(diff)} arriba
          </span>
        ) : (
          <span className="font-mono text-xs text-[#94A3B8]">Empate técnico</span>
        )}
      </div>

      {/* Scores Row */}
      <div className="grid grid-cols-2 gap-4 items-end">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: teamA.accentColor }}
            />
            <p className="font-display text-sm xl:text-base font-bold text-white truncate">
              {teamA.name}
            </p>
          </div>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl xl:text-3xl font-extrabold tabular-nums text-white">
              {fmt(refurbishedTotal)}
            </span>
            <span className="font-mono text-xs tabular-nums text-[#94A3B8]">
              {refurbishedDeals} equipos
            </span>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-2">
            <p className="font-display text-sm xl:text-base font-bold text-white truncate">
              {teamB.name}
            </p>
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: teamB.accentColor }}
            />
          </div>
          <div className="mt-1 flex items-baseline justify-end gap-2.5">
            <span className="font-mono text-xs tabular-nums text-[#94A3B8]">
              {tallerDeals} órdenes
            </span>
            <span className="font-mono text-2xl xl:text-3xl font-extrabold tabular-nums text-white">
              {fmt(tallerTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Tug-of-war Center Pulse Bar */}
      <div className="space-y-1.5">
        <div className="relative flex h-4 w-full overflow-hidden rounded-full bg-[#0A0A0A] border border-[#1E293B]">
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{
              width: `${pctA}%`,
              backgroundColor: teamA.accentColor,
            }}
          />
          <div className="w-[3px] shrink-0 bg-[#0A0A0A] z-10" />
          <div
            className="h-full transition-all duration-700 ease-out"
            style={{
              width: `${pctB}%`,
              backgroundColor: teamB.accentColor,
            }}
          />
        </div>
        <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-[#94A3B8]">
          <span>{pctA.toFixed(1)}%</span>
          <span>{pctB.toFixed(1)}%</span>
        </div>
      </div>
    </section>
  );
}
