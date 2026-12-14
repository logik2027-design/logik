"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  Lock,
  Package,
  Plane,
  RefreshCw,
  ShieldAlert,
  Wrench,
  X,
} from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import {
  Badge,
  Button,
  Card,
  Input,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { usePermissions } from "@/lib/permissions";
import { supabase } from "@/lib/supabase";
import type {
  CoverageAlert,
  CoverageAnalysisPayload,
  OriginType,
  SkuCoverageRow,
} from "@/lib/coverage-service";
import { cn, formatCurrency } from "@/lib/utils";

interface SimulatorState {
  open: boolean;
  sku: string;
  branch: string;
  originType: OriginType;
  quantity: number;
  baseCostUsd: number;
  logisticsCostUsd: number;
  prepCostUsd: number;
  applyIva16: boolean;
  documentReference: string;
  createTransitUnits: boolean;
  notes: string;
}

const DEFAULT_SIMULATOR: SimulatorState = {
  open: false,
  sku: "",
  branch: "Sede Principal",
  originType: "NACIONAL_FACTURA",
  quantity: 4,
  baseCostUsd: 300,
  logisticsCostUsd: 0,
  prepCostUsd: 18,
  applyIva16: true,
  documentReference: "",
  createTransitUnits: false,
  notes: "",
};

export default function CoberturaInventarioPage() {
  const { currentUser } = usePermissions();
  const isAuthorized =
    currentUser.role === "Admin" || currentUser.role === "Encargado";

  const [selectedBranch, setSelectedBranch] =
    React.useState<string>("Consolidada");
  const [data, setData] = React.useState<CoverageAnalysisPayload | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  // Drawer lateral de trazabilidad por seriales
  const [drawerRow, setDrawerRow] = React.useState<SkuCoverageRow | null>(null);

  // Modal Simulador de Compra y Cobertura
  const [sim, setSim] = React.useState<SimulatorState>(DEFAULT_SIMULATOR);
  const [savingOrder, setSavingOrder] = React.useState<boolean>(false);
  const [savedBanner, setSavedBanner] = React.useState<string | null>(null);

  const fetchCoverage = React.useCallback(async (branchName: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const headers: Record<string, string> = {};
      if (supabase) {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }
      }
      const res = await fetch(
        `/api/inventory/coverage-analysis?branch=${encodeURIComponent(branchName)}`,
        { headers, cache: "no-store" }
      );
      if (!res.ok) {
        const errJson = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errJson.error || `Error ${res.status}`);
      }
      const payload = (await res.json()) as CoverageAnalysisPayload;
      setData(payload);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el análisis de cobertura."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (isAuthorized) {
      void fetchCoverage(selectedBranch);
    }
  }, [isAuthorized, selectedBranch, fetchCoverage]);

  // Abrir simulador precargado desde una alerta o botón general
  const openSimulatorForSku = (
    sku: string,
    recommendedOrigin?: OriginType,
    recommendedQty?: number
  ) => {
    const row = data?.rows.find((r) => r.sku === sku) ?? data?.rows[0];
    const origin: OriginType = recommendedOrigin ?? "NACIONAL_FACTURA";
    const baseEst = row
      ? Number(
          (
            row.avgLandedCostUsd *
            (origin === "NACIONAL_FACTURA" ? 0.94 : 0.82)
          ).toFixed(2)
        )
      : 280;

    setSim({
      open: true,
      sku: row?.sku ?? sku,
      branch:
        selectedBranch === "Consolidada" ? "Sede Principal" : selectedBranch,
      originType: origin,
      quantity: recommendedQty ?? 4,
      baseCostUsd: baseEst,
      logisticsCostUsd: origin === "IMPORTACION_DIRECTA" ? 35 : 0,
      prepCostUsd: row?.category === "Laptops" ? 20 : 0,
      applyIva16: origin === "NACIONAL_FACTURA",
      documentReference: "",
      createTransitUnits: origin === "IMPORTACION_DIRECTA",
      notes: "",
    });
  };

  const openSimulatorFromAlert = (alert: CoverageAlert) => {
    openSimulatorForSku(
      alert.sku,
      alert.recommendedOrigin,
      alert.recommendedQty
    );
  };

  // Proyección en tiempo real del Simulador
  const simRow = data?.rows.find((r) => r.sku === sim.sku) ?? data?.rows[0];
  const simProjection = React.useMemo(() => {
    if (!simRow || !data) return null;
    const qty = Math.max(1, Number(sim.quantity) || 1);
    const base = Math.max(0, Number(sim.baseCostUsd) || 0);
    const logistics = Math.max(0, Number(sim.logisticsCostUsd) || 0);
    const prep = Math.max(0, Number(sim.prepCostUsd) || 0);

    // En compra nacional con IVA, el IVA 16% genera crédito fiscal (no infla costo neto, pero sí desembolso de caja)
    const ivaCreditPerUnit =
      sim.originType === "NACIONAL_FACTURA" && sim.applyIva16
        ? Number((base * 0.16).toFixed(2))
        : 0;
    const newUnitLandedUsd = Number((base + logistics + prep).toFixed(2));
    const totalOrderInvestmentUsd = Number(
      ((newUnitLandedUsd + ivaCreditPerUnit) * qty).toFixed(2)
    );

    const existingUnits = simRow.totalAvailable;
    const existingTotalCost = simRow.avgLandedCostUsd * existingUnits;
    const newAvgLandedCostUsd = Number(
      (
        (existingTotalCost + newUnitLandedUsd * qty) /
        Math.max(1, existingUnits + qty)
      ).toFixed(2)
    );

    // Margen neto proyectado con el mismo ajuste de brecha cambiaria BCV/USDT
    const bankedShare = simRow.bankedSharePct / 100;
    const effectiveNetSaleUsd =
      simRow.salePriceUsd * (1 - bankedShare) +
      ((simRow.salePriceUsd *
        (1 + data.regularSurchargePct / 100) *
        bankedShare) /
        (1 + Math.max(0, data.spreadPct) / 100)) *
        0.965;

    const projectedMarginUsd = Number(
      (effectiveNetSaleUsd - newAvgLandedCostUsd).toFixed(2)
    );
    const projectedMarginPct =
      effectiveNetSaleUsd > 0
        ? Number(((projectedMarginUsd / effectiveNetSaleUsd) * 100).toFixed(1))
        : 0;

    const addedFiscalDays =
      sim.originType === "NACIONAL_FACTURA" && simRow.dailySalesBanked > 0
        ? Number((qty / simRow.dailySalesBanked).toFixed(1))
        : 0;

    const newFiscalDays = Number(
      (simRow.fiscalCoverageDays + addedFiscalDays).toFixed(1)
    );

    const addedTotalDays =
      simRow.dailySalesTotal > 0
        ? Number((qty / simRow.dailySalesTotal).toFixed(1))
        : 0;
    const newTotalDays = Number(
      (simRow.totalCoverageDays + addedTotalDays).toFixed(1)
    );

    return {
      newUnitLandedUsd,
      ivaCreditPerUnit,
      totalOrderInvestmentUsd,
      newAvgLandedCostUsd,
      projectedMarginUsd,
      projectedMarginPct,
      addedFiscalDays,
      newFiscalDays,
      addedTotalDays,
      newTotalDays,
    };
  }, [sim, simRow, data]);

  const handleSaveSuggestedOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simRow) return;
    setSavingOrder(true);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (supabase) {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch("/api/inventory/coverage-analysis", {
        method: "POST",
        headers,
        body: JSON.stringify({
          sku: simRow.sku,
          productId: simRow.productId,
          branch: sim.branch,
          originType: sim.originType,
          documentReference: sim.documentReference,
          quantity: sim.quantity,
          baseCostUsd: sim.baseCostUsd,
          logisticsCostUsd: sim.logisticsCostUsd,
          prepCostUsd: sim.prepCostUsd,
          createTransitUnits: sim.createTransitUnits,
          notes: sim.notes,
        }),
      });

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "No se pudo guardar la orden sugerida.");
      }

      const result = (await res.json()) as {
        batch?: { batch_code?: string };
      };
      setSim((prev) => ({ ...prev, open: false }));
      setSavedBanner(
        `Orden ${result.batch?.batch_code ?? "sugerida"} guardada en Supabase (${sim.quantity} uds · ${simRow.sku}).`
      );
      window.setTimeout(() => setSavedBanner(null), 5000);
      await fetchCoverage(selectedBranch);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error al guardar la orden."
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // Restricción de acceso estricta: solo Administrador y Encargado
  if (!isAuthorized) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <Card
          padding="lg"
          className="border-[#E5E7EB] bg-white text-center space-y-4"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] text-[#090D0B]">
            <Lock className="h-5 w-5 text-[#2D5A00]" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-[#090D0B]">
              Acceso Restringido · Control de Cobertura
            </h1>
            <p className="text-sm text-[#4B5550]">
              Este módulo financiero y fiscal está habilitado únicamente para
              los roles <strong>Administrador</strong> y{" "}
              <strong>Encargado</strong>. Tu perfil actual es{" "}
              <span className="font-mono font-semibold text-[#090D0B]">
                {currentUser.role}
              </span>
              .
            </p>
          </div>
          <div className="pt-2">
            <Link href="/">
              <Button variant="primary" shape="pill">
                Volver al Dashboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white">
      {/* 1. Header con isotipo LogiK + selector de sede */}
      <div className="flex flex-col gap-4 border-b border-[#E5E7EB] pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <LogikLogo theme="light" size="sm" />
            <span className="h-4 w-px bg-[#E5E7EB]" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[#2D5A00]">
              Control Fiscal &amp; Compras
            </span>
          </div>
          <h1 className="text-[#090D0B]">
            Cobertura de Inventario y Compras
          </h1>
          <p className="text-sm text-[#4B5550]">
            Trazabilidad por origen (Factura Nacional vs. Importación Miami),
            cobertura fiscal contra ventas bancarizadas/Cashea y margen neto
            real ajustado a brecha BCV/USDT.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Selector de sede */}
          <div className="inline-flex items-center gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-xs">
            <Building2 className="h-3.5 w-3.5 text-[#2D5A00]" />
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              aria-label="Seleccionar sede"
              className="bg-transparent font-semibold text-[#090D0B] focus:outline-none"
            >
              {(data?.branches ?? [
                "Consolidada",
                "Sede Principal",
                "Sede Valencia",
              ]).map((b) => (
                <option key={b} value={b}>
                  {b === "Consolidada" ? "Vista Consolidada" : b}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="secondary"
            size="sm"
            shape="pill"
            onClick={() => void fetchCoverage(selectedBranch)}
            disabled={loading}
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", loading && "animate-spin")}
            />
            Actualizar
          </Button>

          <Button
            variant="primary"
            size="sm"
            shape="pill"
            onClick={() => openSimulatorForSku(data?.rows[0]?.sku ?? "")}
            disabled={!data || data.rows.length === 0}
          >
            <Calculator className="h-3.5 w-3.5" />
            Simular Compra
          </Button>
        </div>
      </div>

      {/* Banners de estado */}
      {savedBanner && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#10B981]/30 bg-[#ECFDF5] px-4 py-3 text-xs font-semibold text-[#047857]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {savedBanner}
          </span>
          <button
            type="button"
            onClick={() => setSavedBanner(null)}
            className="text-[#047857]/70 hover:text-[#047857]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-[#F43F5E]/30 bg-[#FFF1F2] px-4 py-3 text-xs font-semibold text-[#BE123C]">
          {errorMsg}
        </div>
      )}

      {/* 2. 4 Tarjetas KPI */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5">
          <div className="flex items-center justify-between">
            <span className="field-label">Valor Stock Nacional</span>
            <FileCheck2 className="h-4 w-4 text-[#2D5A00]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#090D0B]">
            {data ? formatCurrency(data.kpis.nationalStockValueUsd) : "—"}
          </p>
          <p className="mt-1 text-xs text-[#4B5550]">
            Respaldado con factura fiscal y crédito IVA
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5">
          <div className="flex items-center justify-between">
            <span className="field-label">Valor Stock Importado</span>
            <Plane className="h-4 w-4 text-[#090D0B]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#090D0B]">
            {data ? formatCurrency(data.kpis.importedStockValueUsd) : "—"}
          </p>
          <p className="mt-1 text-xs text-[#4B5550]">
            Costo aterrizado Miami-Venezuela + preparación
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5">
          <div className="flex items-center justify-between">
            <span className="field-label">Índice Cobertura Fiscal</span>
            <span className="font-mono text-[10px] font-semibold text-[#2D5A00]">
              BCV/USDT {data ? `+${data.spreadPct}%` : ""}
            </span>
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#2D5A00]">
            {data ? `${data.kpis.fiscalCoverageIndexPct}%` : "—"}
          </p>
          <p className="mt-1 text-xs text-[#4B5550]">
            Proporción del stock disponible con respaldo fiscal
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-5">
          <div className="flex items-center justify-between">
            <span className="field-label">Total Alertas Activas</span>
            <ShieldAlert className="h-4 w-4 text-[#BE123C]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#090D0B]">
            {data ? data.kpis.activeAlertsCount : "—"}
          </p>
          <div className="mt-1 flex items-center gap-2 font-mono text-[11px] tabular-nums">
            <span className="font-semibold text-[#BE123C]">
              {data?.kpis.redAlertsCount ?? 0} Rojas (Fiscal)
            </span>
            <span className="text-[#CBD5E1]">·</span>
            <span className="font-semibold text-[#B45309]">
              {data?.kpis.amberAlertsCount ?? 0} Ámbar (Miami)
            </span>
          </div>
        </div>
      </div>

      {/* 3. Panel de Alertas Accionables */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[#090D0B]">Alertas Accionables de Reposición</h2>
            <p className="text-xs text-[#4B5550]">
              Roja: cobertura fiscal &lt; 10 días frente a ritmo bancarizado /
              Cashea · Ámbar: stock total + tránsito &lt; 21 días (lead time
              Miami).
            </p>
          </div>
          {data && (
            <Badge
              variant={data.alerts.length > 0 ? "danger" : "success"}
              dot={false}
            >
              {data.alerts.length} alertas
            </Badge>
          )}
        </div>

        {loading && !data ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-6 text-center text-xs text-[#64748B]">
            Calculando cobertura fiscal y velocidad de venta (30 días)...
          </div>
        ) : data && data.alerts.length === 0 ? (
          <div className="rounded-2xl border border-[#10B981]/30 bg-[#ECFDF5] p-5 text-xs font-semibold text-[#047857]">
            Todas las líneas mantienen cobertura fiscal ≥ 10 días y cobertura
            Miami ≥ 21 días.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {data?.alerts.map((alert) => {
              const isRed = alert.severity === "ROJA";
              return (
                <div
                  key={alert.id}
                  className={cn(
                    "flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center",
                    isRed
                      ? "border-[#FCA5A5] bg-[#FFF1F2]/70"
                      : "border-[#FCD34D] bg-[#FFFBEB]/80"
                  )}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
                          isRed
                            ? "bg-[#BE123C] text-white"
                            : "bg-[#B45309] text-white"
                        )}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        {alert.type}
                      </span>
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-[#090D0B]">
                        {alert.daysRemaining} días restantes
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#090D0B] truncate">
                      {alert.modelName}
                    </p>
                    <p className="text-xs text-[#4B5550]">{alert.message}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSimulatorFromAlert(alert)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#B6FF00] px-4 py-2 text-xs font-semibold text-[#090D0B] font-bold hover:bg-[#A1E600] transition-colors"
                  >
                    Simular / Generar Orden
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Tabla de Trazabilidad por SKU */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[#090D0B]">Trazabilidad de Cobertura por SKU</h2>
            <p className="text-xs text-[#4B5550]">
              Haz clic en cualquier fila para inspeccionar sus seriales,{" "}
              <code className="font-mono">document_reference</code> y desglose
              de <code className="font-mono">landed_cost_usd</code>.
            </p>
          </div>
          {data && (
            <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
              BCV Bs. {data.bcvRate.toFixed(2)} · USDT Bs.{" "}
              {data.usdtRate.toFixed(2)} · Reg +{data.regularSurchargePct}%
            </span>
          )}
        </div>

        <TableContainer className="border-[#E5E7EB]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Modelo</TableHead>
                <TableHead numeric>Nacional (Factura)</TableHead>
                <TableHead numeric>Importado (Miami)</TableHead>
                <TableHead numeric>En Taller / Tránsito</TableHead>
                <TableHead numeric>Venta Diaria (30d)</TableHead>
                <TableHead numeric>Cobertura (Días)</TableHead>
                <TableHead numeric>Margen Neto Real</TableHead>
                <TableHead align="right">Semáforo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data?.rows.map((row) => (
                <TableRow
                  key={row.sku}
                  onClick={() => setDrawerRow(row)}
                  className="cursor-pointer hover:bg-[#F8F9FA] transition-colors"
                >
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-[#090D0B] truncate max-w-[260px]">
                          {row.modelName}
                        </p>
                        <p className="font-mono text-[10.5px] text-[#64748B]">
                          {row.sku} · Costo prom.{" "}
                          {formatCurrency(row.avgLandedCostUsd)}
                        </p>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 text-[#828D87] shrink-0" />
                    </div>
                  </TableCell>
                  <TableCell numeric>
                    <span className="font-mono font-bold tabular-nums text-[#2D5A00]">
                      {row.nationalAvailable}
                    </span>
                    <span className="block font-mono text-[10px] text-[#64748B] tabular-nums">
                      {formatCurrency(row.nationalStockValueUsd)}
                    </span>
                  </TableCell>
                  <TableCell numeric>
                    <span className="font-mono font-semibold tabular-nums text-[#090D0B]">
                      {row.importedAvailable}
                    </span>
                    <span className="block font-mono text-[10px] text-[#64748B] tabular-nums">
                      {formatCurrency(row.importedStockValueUsd)}
                    </span>
                  </TableCell>
                  <TableCell numeric>
                    <span className="font-mono text-xs tabular-nums text-[#4B5550]">
                      {row.inWorkshop} taller · {row.inTransit} tráns.
                    </span>
                  </TableCell>
                  <TableCell numeric>
                    <span className="font-mono font-semibold tabular-nums text-[#090D0B]">
                      {row.dailySalesTotal.toFixed(2)}/d
                    </span>
                    <span className="block font-mono text-[10px] text-[#64748B] tabular-nums">
                      Banc: {row.dailySalesBanked.toFixed(2)}/d
                    </span>
                  </TableCell>
                  <TableCell numeric>
                    <span
                      className={cn(
                        "font-mono font-bold tabular-nums",
                        row.fiscalCoverageDays < 10
                          ? "text-[#BE123C]"
                          : "text-[#090D0B]"
                      )}
                    >
                      {row.fiscalCoverageDays}d fiscal
                    </span>
                    <span className="block font-mono text-[10px] text-[#64748B] tabular-nums">
                      {row.totalCoverageDays}d total
                    </span>
                  </TableCell>
                  <TableCell numeric>
                    <span
                      className={cn(
                        "font-mono font-bold tabular-nums",
                        row.realNetMarginPct >= 25
                          ? "text-[#047857]"
                          : row.realNetMarginPct >= 15
                            ? "text-[#B45309]"
                            : "text-[#BE123C]"
                      )}
                    >
                      {row.realNetMarginPct.toFixed(1)}%
                    </span>
                    <span className="block font-mono text-[10px] text-[#64748B] tabular-nums">
                      {formatCurrency(row.realNetMarginUsd)}/ud
                    </span>
                  </TableCell>
                  <TableCell align="right">
                    <Badge
                      variant={
                        row.trafficLight === "ROJO"
                          ? "danger"
                          : row.trafficLight === "AMBAR"
                            ? "warning"
                            : "success"
                      }
                    >
                      {row.trafficLight}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </section>

      {/* Órdenes / Lotes recientes */}
      {data && data.recentBatches.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-[#090D0B]">
            Lotes de Compra y Órdenes Sugeridas Recientes
          </h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {data.recentBatches.slice(0, 6).map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#090D0B]">
                    {b.batchCode}
                  </span>
                  <Badge
                    variant={
                      b.status === "RECIBIDO"
                        ? "success"
                        : b.status === "EN_TRANSITO"
                          ? "brand"
                          : "warning"
                    }
                    dot={false}
                  >
                    {b.status}
                  </Badge>
                </div>
                <p className="font-mono text-[11px] text-[#2D5A00] font-semibold">
                  {b.sku} · {b.quantity} uds · {b.branch}
                </p>
                <p className="text-[#4B5550] truncate">
                  {b.originType === "NACIONAL_FACTURA"
                    ? "Nacional (Factura)"
                    : "Importación Miami"}{" "}
                  · {b.documentReference}
                </p>
                <div className="flex items-center justify-between border-t border-[#E5E7EB] pt-2 font-mono tabular-nums">
                  <span className="text-[#64748B]">Landed / ud</span>
                  <strong className="text-[#090D0B]">
                    {formatCurrency(b.landedCostUsd)}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. DRAWER LATERAL DE TRAZABILIDAD POR SERIALES */}
      {drawerRow && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]">
          <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl border-l border-[#E5E7EB]">
            <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] px-6 py-4">
              <div>
                <p className="font-mono text-[11px] font-semibold text-[#2D5A00]">
                  {drawerRow.sku} · Trazabilidad de Seriales
                </p>
                <h2 className="text-base font-bold text-[#090D0B]">
                  {drawerRow.modelName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerRow(null)}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8F9FA] hover:text-[#090D0B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Resumen rápido del SKU */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                  <span className="text-[10px] uppercase font-semibold text-[#64748B]">
                    Precio Venta
                  </span>
                  <p className="font-mono text-sm font-bold tabular-nums text-[#090D0B]">
                    {formatCurrency(drawerRow.salePriceUsd)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                  <span className="text-[10px] uppercase font-semibold text-[#64748B]">
                    Landed Prom.
                  </span>
                  <p className="font-mono text-sm font-bold tabular-nums text-[#2D5A00]">
                    {formatCurrency(drawerRow.avgLandedCostUsd)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                  <span className="text-[10px] uppercase font-semibold text-[#64748B]">
                    Margen Real
                  </span>
                  <p className="font-mono text-sm font-bold tabular-nums text-[#047857]">
                    {drawerRow.realNetMarginPct.toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* Lista de seriales */}
              <div className="space-y-2.5">
                <p className="field-label">
                  Unidades Serializadas ({drawerRow.serials.length})
                </p>

                {drawerRow.serials.length === 0 ? (
                  <div className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-5 text-center text-xs text-[#64748B]">
                    No hay unidades serializadas registradas para esta sede.
                  </div>
                ) : (
                  drawerRow.serials.map((unit) => (
                    <div
                      key={unit.id}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#090D0B]">
                          S/N {unit.serialNumber}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Badge
                            variant={
                              unit.originType === "NACIONAL_FACTURA"
                                ? "brand"
                                : "neutral"
                            }
                            dot={false}
                          >
                            {unit.originType === "NACIONAL_FACTURA"
                              ? "Nacional Factura"
                              : "Importación Miami"}
                          </Badge>
                          <Badge
                            variant={
                              unit.status === "DISPONIBLE"
                                ? "success"
                                : unit.status === "EN_TALLER"
                                  ? "warning"
                                  : "brand"
                            }
                            dot={false}
                          >
                            {unit.status === "EN_TALLER" && (
                              <Wrench className="h-3 w-3 inline mr-0.5" />
                            )}
                            {unit.status === "EN_TRANSITO" && (
                              <Package className="h-3 w-3 inline mr-0.5" />
                            )}
                            {unit.status}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4B5550]">
                        <span>
                          Doc:{" "}
                          <strong className="font-mono text-[#090D0B]">
                            {unit.documentReference}
                          </strong>
                        </span>
                        <span>
                          {unit.branch} ·{" "}
                          {unit.hasFiscalCredit
                            ? "Con Crédito Fiscal IVA"
                            : "Sin Crédito Fiscal"}
                        </span>
                      </div>

                      {/* Desglose landed_cost_usd */}
                      <div className="grid grid-cols-4 gap-2 rounded-lg border border-[#E5E7EB] bg-white p-2 font-mono text-[10.5px] tabular-nums">
                        <div>
                          <span className="block text-[#64748B]">Base</span>
                          <strong>{formatCurrency(unit.baseCostUsd)}</strong>
                        </div>
                        <div>
                          <span className="block text-[#64748B]">Logística</span>
                          <strong>
                            {formatCurrency(unit.logisticsCostUsd)}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[#64748B]">Prep. Lab</span>
                          <strong>{formatCurrency(unit.prepCostUsd)}</strong>
                        </div>
                        <div className="text-right">
                          <span className="block text-[#2D5A00]">Landed</span>
                          <strong className="text-[#2D5A00]">
                            {formatCurrency(unit.landedCostUsd)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-[#F8F9FA] px-6 py-3.5">
              <Button
                variant="secondary"
                size="sm"
                shape="pill"
                onClick={() => setDrawerRow(null)}
              >
                Cerrar
              </Button>
              <Button
                variant="primary"
                size="sm"
                shape="pill"
                onClick={() => {
                  const targetSku = drawerRow.sku;
                  setDrawerRow(null);
                  openSimulatorForSku(targetSku);
                }}
              >
                <Calculator className="h-3.5 w-3.5" />
                Simular Reposición de este SKU
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL "SIMULADOR DE COMPRA Y COBERTURA" */}
      {sim.open && data && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-2xl rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] px-6 py-4">
              <div>
                <p className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-[#2D5A00]">
                  Simulador Financiero y Fiscal
                </p>
                <h2 className="text-base font-bold text-[#090D0B]">
                  Simulador de Compra y Cobertura
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSim((prev) => ({ ...prev, open: false }))}
                className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8F9FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveSuggestedOrder}
              className="p-6 space-y-5 max-h-[82vh] overflow-y-auto"
            >
              {/* SKU y Sede */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2 space-y-1.5">
                  <label className="field-label block">Modelo / SKU</label>
                  <select
                    value={sim.sku}
                    onChange={(e) => {
                      const nextRow = data.rows.find(
                        (r) => r.sku === e.target.value
                      );
                      setSim((prev) => ({
                        ...prev,
                        sku: e.target.value,
                        baseCostUsd: nextRow
                          ? Number((nextRow.avgLandedCostUsd * 0.9).toFixed(2))
                          : prev.baseCostUsd,
                      }));
                    }}
                    className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#090D0B] focus:border-[#B6FF00] focus:outline-none"
                  >
                    {data.rows.map((r) => (
                      <option key={r.sku} value={r.sku}>
                        {r.modelName} ({r.sku})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="field-label block">Sede Destino</label>
                  <select
                    value={sim.branch}
                    onChange={(e) =>
                      setSim((prev) => ({ ...prev, branch: e.target.value }))
                    }
                    className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#090D0B] focus:border-[#B6FF00] focus:outline-none"
                  >
                    {data.branches
                      .filter((b) => b !== "Consolidada")
                      .map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* Tipo de lote */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setSim((prev) => ({
                      ...prev,
                      originType: "NACIONAL_FACTURA",
                      logisticsCostUsd: 0,
                      applyIva16: true,
                    }))
                  }
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all",
                    sim.originType === "NACIONAL_FACTURA"
                      ? "border-[#B6FF00] bg-[#F2FFD6]/60"
                      : "border-[#E5E7EB] bg-[#F8F9FA]"
                  )}
                >
                  <p className="text-xs font-bold text-[#090D0B]">
                    NACIONAL_FACTURA (Con IVA)
                  </p>
                  <p className="text-[11px] text-[#4B5550] mt-0.5">
                    Suma días de cobertura fiscal y crédito fiscal 16%.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setSim((prev) => ({
                      ...prev,
                      originType: "IMPORTACION_DIRECTA",
                      logisticsCostUsd: prev.logisticsCostUsd || 35,
                      applyIva16: false,
                    }))
                  }
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all",
                    sim.originType === "IMPORTACION_DIRECTA"
                      ? "border-[#B6FF00] bg-[#F2FFD6]/60"
                      : "border-[#E5E7EB] bg-[#F8F9FA]"
                  )}
                >
                  <p className="text-xs font-bold text-[#090D0B]">
                    IMPORTACION_DIRECTA (Miami)
                  </p>
                  <p className="text-[11px] text-[#4B5550] mt-0.5">
                    Mejor margen unitario; incluye flete Miami–Venezuela.
                  </p>
                </button>
              </div>

              {/* Cantidades y Costos */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Input
                  label="Cantidad (uds)"
                  type="number"
                  min="1"
                  max="200"
                  value={sim.quantity}
                  onChange={(e) =>
                    setSim((prev) => ({
                      ...prev,
                      quantity: Math.max(1, Number(e.target.value) || 1),
                    }))
                  }
                />
                <Input
                  label="Costo Base ($/ud)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={sim.baseCostUsd}
                  onChange={(e) =>
                    setSim((prev) => ({
                      ...prev,
                      baseCostUsd: Number(e.target.value) || 0,
                    }))
                  }
                />
                <Input
                  label={
                    sim.originType === "IMPORTACION_DIRECTA"
                      ? "Flete Miami ($/ud)"
                      : "Logística ($/ud)"
                  }
                  type="number"
                  step="0.01"
                  min="0"
                  value={sim.logisticsCostUsd}
                  onChange={(e) =>
                    setSim((prev) => ({
                      ...prev,
                      logisticsCostUsd: Number(e.target.value) || 0,
                    }))
                  }
                />
                <Input
                  label="Prep. Técnica ($/ud)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={sim.prepCostUsd}
                  onChange={(e) =>
                    setSim((prev) => ({
                      ...prev,
                      prepCostUsd: Number(e.target.value) || 0,
                    }))
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Referencia / Factura / Casillero"
                  placeholder={
                    sim.originType === "NACIONAL_FACTURA"
                      ? "Ej. PROFORMA-FAC-00912"
                      : "Ej. MIA-BOX-89012"
                  }
                  value={sim.documentReference}
                  onChange={(e) =>
                    setSim((prev) => ({
                      ...prev,
                      documentReference: e.target.value,
                    }))
                  }
                />
                <Input
                  label="Observaciones del Lote"
                  placeholder="Proveedor, tiempo estimado, notas..."
                  value={sim.notes}
                  onChange={(e) =>
                    setSim((prev) => ({ ...prev, notes: e.target.value }))
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs text-[#4B5550]">
                {sim.originType === "NACIONAL_FACTURA" && (
                  <label className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={sim.applyIva16}
                      onChange={(e) =>
                        setSim((prev) => ({
                          ...prev,
                          applyIva16: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#B6FF00]"
                    />
                    Incluir IVA 16% (Crédito Fiscal) en desembolso
                  </label>
                )}
                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={sim.createTransitUnits}
                    onChange={(e) =>
                      setSim((prev) => ({
                        ...prev,
                        createTransitUnits: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#B6FF00]"
                  />
                  Registrar unidades como EN_TRANSITO de inmediato
                </label>
              </div>

              {/* Proyección en tiempo real */}
              {simProjection && simRow && (
                <div className="rounded-2xl border border-[#B6FF00]/25 bg-[#F8F9FA] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#2D5A00]">
                      Proyección en Tiempo Real · {simRow.sku}
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#090D0B]">
                      Inversión Lote:{" "}
                      {formatCurrency(simProjection.totalOrderInvestmentUsd)}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 font-mono tabular-nums">
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                      <span className="block text-[10px] uppercase text-[#64748B]">
                        Nuevo Costo Aterrizado
                      </span>
                      <p className="mt-1 text-base font-bold text-[#090D0B]">
                        {formatCurrency(simProjection.newAvgLandedCostUsd)}
                      </p>
                      <span className="text-[10px] text-[#64748B]">
                        Lote: {formatCurrency(simProjection.newUnitLandedUsd)}/ud
                        {simProjection.ivaCreditPerUnit > 0
                          ? ` (+${formatCurrency(simProjection.ivaCreditPerUnit)} IVA)`
                          : ""}
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                      <span className="block text-[10px] uppercase text-[#64748B]">
                        Margen Neto Proyectado
                      </span>
                      <p className="mt-1 text-base font-bold text-[#047857]">
                        {simProjection.projectedMarginPct.toFixed(1)}%
                      </p>
                      <span className="text-[10px] text-[#64748B]">
                        {formatCurrency(simProjection.projectedMarginUsd)}/ud
                        (actual {simRow.realNetMarginPct.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-3">
                      <span className="block text-[10px] uppercase text-[#64748B]">
                        Cobertura Fiscal Sumada
                      </span>
                      <p className="mt-1 text-base font-bold text-[#2D5A00]">
                        +{simProjection.addedFiscalDays} días
                      </p>
                      <span className="text-[10px] text-[#64748B]">
                        Fiscal: {simProjection.newFiscalDays}d · Total:{" "}
                        {simProjection.newTotalDays}d
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-[#E5E7EB] pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  shape="pill"
                  onClick={() => setSim((prev) => ({ ...prev, open: false }))}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  shape="pill"
                  disabled={savingOrder}
                >
                  {savingOrder
                    ? "Guardando Orden..."
                    : "Guardar Orden Sugerida"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
