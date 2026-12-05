"use client";

import * as React from "react";
import Link from "next/link";
import { Download, Tv, Award } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import {
  INITIAL_ESTADIO_ADVISORS,
  LOGIK_ESTADIO_CONFIG,
} from "@/config/logikEstadioConfig";
import { downloadCsv } from "@/components/store/StoreProvider";
import { formatCurrency } from "@/lib/utils";

export default function ComisionesPage() {
  // Doble escala de comisiones: Pasillo (Mostrador) vs Leads (WhatsApp/IG)
  const [pasilloRate, setPasilloRate] = React.useState(3.5);
  const [leadRate, setLeadRate] = React.useState(5.5);
  const [tallerRate, setTallerRate] = React.useState(12.0);
  const [individualGoal, setIndividualGoal] = React.useState(3000);

  const rows = React.useMemo(() => {
    return [...INITIAL_ESTADIO_ADVISORS]
      .sort((a, b) => b.totalUsd - a.totalUsd)
      .map((adv, idx) => {
        // Distribución realista Pasillo vs Lead (60/40 en Refurbished, 100% Taller en Laboratorio)
        const pasilloUsd =
          adv.teamId === "refurbished"
            ? Math.round(adv.totalUsd * (idx % 2 === 0 ? 0.55 : 0.65))
            : 0;
        const leadUsd =
          adv.teamId === "refurbished" ? adv.totalUsd - pasilloUsd : 0;

        const commissionUsd =
          adv.teamId === "refurbished"
            ? (pasilloUsd * pasilloRate) / 100 + (leadUsd * leadRate) / 100
            : (adv.totalUsd * tallerRate) / 100;

        const goalPct = Math.min(100, (adv.totalUsd / individualGoal) * 100);
        return {
          ...adv,
          teamName: LOGIK_ESTADIO_CONFIG.teams[adv.teamId].shortTag,
          pasilloUsd,
          leadUsd,
          commissionUsd,
          goalPct,
        };
      });
  }, [pasilloRate, leadRate, tallerRate, individualGoal]);

  const totalSales = rows.reduce((s, r) => s + r.totalUsd, 0);
  const totalCommissions = rows.reduce((s, r) => s + r.commissionUsd, 0);

  const handleExport = () => {
    downloadCsv(
      "comisiones-doble-escala-logik.csv",
      [
        "Asesor",
        "Equipo",
        "Cierres",
        "Ventas Pasillo USD",
        "Ventas Leads USD",
        "Total Ventas USD",
        "Comisión USD",
      ],
      rows.map((r) => [
        r.name,
        r.teamName,
        r.dealsCount,
        r.pasilloUsd.toFixed(2),
        r.leadUsd.toFixed(2),
        r.totalUsd.toFixed(2),
        r.commissionUsd.toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Asesores y Comisiones · Doble Escala</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Liquidación comercial con doble escala <strong>Pasillo vs Leads</strong>{" "}
            para mostrador y tasa técnica para taller.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" shape="pill" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Exportar Nómina CSV
          </Button>
          <Link href="/tv-estadio" target="_blank">
            <Button variant="primary" shape="pill">
              <Tv className="h-4 w-4" />
              Abrir TV Estadio
            </Button>
          </Link>
        </div>
      </div>

      {/* KPIs + Parámetros Doble Escala */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card padding="md" className="lg:col-span-3">
          <span className="field-label">Volumen Equipo</span>
          <p className="kpi-amount mt-2">{formatCurrency(totalSales)}</p>
          <p className="text-xs text-[#475569] mt-1">
            Meta global: {formatCurrency(LOGIK_ESTADIO_CONFIG.dailyGoalUsd)}
          </p>
        </Card>

        <Card padding="md" className="lg:col-span-3">
          <span className="field-label">Comisiones a Liquidar</span>
          <p className="kpi-amount mt-2 text-[#0052FF]">
            {formatCurrency(totalCommissions)}
          </p>
          <p className="text-xs text-[#475569] mt-1">
            {rows.length} asesores y técnicos activos
          </p>
        </Card>

        <Card padding="md" className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between">
            <span className="field-label">
              Parámetros Doble Escala (Pasillo / Leads / Taller)
            </span>
            <Award className="h-4 w-4 text-[#0052FF]" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#475569] block">
                % Pasillo
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="30"
                value={pasilloRate}
                onChange={(e) => setPasilloRate(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs font-semibold text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#0052FF] block">
                % Leads (WA/IG)
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="30"
                value={leadRate}
                onChange={(e) => setLeadRate(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-[#0052FF]/40 bg-white px-2.5 font-mono text-xs font-semibold text-[#0052FF] focus:border-[#0052FF] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#475569] block">
                % Taller
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={tallerRate}
                onChange={(e) => setTallerRate(Number(e.target.value) || 0)}
                className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs font-semibold text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-[#475569] block">
                Meta Indiv. USD
              </label>
              <input
                type="number"
                step="100"
                min="500"
                value={individualGoal}
                onChange={(e) =>
                  setIndividualGoal(Math.max(100, Number(e.target.value) || 500))
                }
                className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs font-semibold text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Table */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>#</TableHead>
              <TableHead>Asesor / Técnico</TableHead>
              <TableHead>Equipo</TableHead>
              <TableHead>Meta</TableHead>
              <TableHead numeric>Pasillo</TableHead>
              <TableHead numeric>Leads</TableHead>
              <TableHead numeric>Total USD</TableHead>
              <TableHead numeric>Comisión</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, idx) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-xs font-semibold text-[#475569]">
                  {String(idx + 1).padStart(2, "0")}
                </TableCell>
                <TableCell className="font-semibold text-[#0A0A0A]">
                  {row.name}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={row.teamId === "refurbished" ? "brand" : "info"}
                  >
                    {row.teamName}
                  </Badge>
                </TableCell>
                <TableCell className="w-36">
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 rounded-full bg-[#F1F5F9] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#0052FF]"
                        style={{ width: `${row.goalPct}%` }}
                      />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-[#475569] w-9 text-right">
                      {row.goalPct.toFixed(0)}%
                    </span>
                  </div>
                </TableCell>
                <TableCell numeric className="text-[#475569]">
                  {row.teamId === "refurbished"
                    ? formatCurrency(row.pasilloUsd)
                    : "—"}
                </TableCell>
                <TableCell numeric className="text-[#0052FF]">
                  {row.teamId === "refurbished"
                    ? formatCurrency(row.leadUsd)
                    : "—"}
                </TableCell>
                <TableCell numeric>{formatCurrency(row.totalUsd)}</TableCell>
                <TableCell numeric className="text-[#047857] font-semibold">
                  {formatCurrency(row.commissionUsd)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
