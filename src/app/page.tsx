"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Check,
  ExternalLink,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  Tv,
  Wrench,
  X,
} from "lucide-react";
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
import { ServiceOrderStatusBadge } from "@/components/logik";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import { useStore } from "@/components/store/StoreProvider";
import { getOrderQuoteTotal } from "@/lib/workshop-data";
import { cn, formatCurrency } from "@/lib/utils";

type PeriodKey = "hoy" | "7d" | "mes";
type ActivityTab = "todas" | "ventas" | "taller";

interface PaymentChannelRow {
  key: "efectivo" | "zelle" | "pago_movil" | "pos" | "cashea";
  label: string;
  color: string;
  txCount: number;
  amountUsd: number;
  showVes?: boolean;
  casheaDownRatio?: number;
}

interface TrendPoint {
  label: string;
  refurbishedUsd: number;
  workshopUsd: number;
}

interface PeriodDataset {
  label: string;
  goalLabel: string;
  salesUsd: number;
  salesCount: number;
  deltaPct: string;
  goalUsd: number;
  channels: PaymentChannelRow[];
  trend: TrendPoint[];
}

const PERIOD_META: Record<
  PeriodKey,
  { label: string; goalLabel: string; goalUsd: number }
> = {
  hoy: { label: "Hoy", goalLabel: "Meta Diaria", goalUsd: 5000.0 },
  "7d": { label: "7 Días", goalLabel: "Meta Semanal", goalUsd: 25000.0 },
  mes: { label: "Este Mes", goalLabel: "Meta Mensual", goalUsd: 90000.0 },
};

function classifyChannel(
  method: string
): PaymentChannelRow["key"] | null {
  const m = method.toLowerCase();
  if (m.includes("efectivo")) return "efectivo";
  if (m.includes("zelle")) return "zelle";
  if (m.includes("móvil") || m.includes("movil") || m.includes("transferencia")) {
    return "pago_movil";
  }
  if (m.includes("punto") || m.includes("pos") || m.includes("tarjeta")) {
    return "pos";
  }
  if (m.includes("cashea")) return "cashea";
  return null;
}

function parseSaleDate(dateStr: string): Date | null {
  const direct = new Date(dateStr);
  if (!Number.isNaN(direct.getTime())) return direct;
  if (dateStr.toLowerCase().includes("hoy")) return new Date();
  const match = dateStr.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (match) {
    const day = Number(match[1]);
    const month = Number(match[2]) - 1;
    const year = match[3].length === 2 ? 2000 + Number(match[3]) : Number(match[3]);
    const d = new Date(year, month, day);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return null;
}

function getPaymentPillStyle(method: string): string {
  const m = method.toLowerCase();
  if (m.includes("efectivo")) {
    return "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]";
  }
  if (m.includes("zelle")) {
    return "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]";
  }
  if (m.includes("móvil") || m.includes("movil")) {
    return "bg-[#ECFEFF] text-[#0E7490] border-[#A5F3FC]";
  }
  if (m.includes("cashea")) {
    return "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]";
  }
  if (m.includes("punto")) {
    return "bg-[#EBF1FF] text-[#0047FF] border-[#BFDBFE]";
  }
  return "bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]";
}

export default function DashboardPage() {
  const { orders } = useWorkshop();
  const {
    products,
    sales,
    activeBranch,
    exchangeRate,
    setExchangeRate,
    refreshRates,
    isSyncingRates,
  } = useStore();

  const [period, setPeriod] = React.useState<PeriodKey>("hoy");
  const [activityTab, setActivityTab] = React.useState<ActivityTab>("todas");

  // Editor inline de Tasa BCV desde el pill superior
  const [ratePopoverOpen, setRatePopoverOpen] = React.useState(false);
  const [rateInput, setRateInput] = React.useState(String(exchangeRate));

  React.useEffect(() => {
    setRateInput(exchangeRate.toFixed(2));
  }, [exchangeRate]);

  // Tooltip interactivo para gráfico de barras
  const [hoveredBarIdx, setHoveredBarIdx] = React.useState<number | null>(null);

  const todayFormatted = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat("es-VE", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date());
    } catch {
      return "Hoy";
    }
  }, []);

  const dataset: PeriodDataset = React.useMemo(() => {
    const meta = PERIOD_META[period];
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const startOf7d = new Date(startOfToday.getTime() - 6 * 86400000);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const validSales = sales.filter((s) => s.status !== "Anulado");
    const periodSales = validSales.filter((s) => {
      const d = parseSaleDate(s.date);
      if (!d) return true; // Keep undated/live records in current view
      if (period === "hoy") return d >= startOfToday;
      if (period === "7d") return d >= startOf7d;
      return d >= startOfMonth;
    });

    const channelMap: Record<PaymentChannelRow["key"], PaymentChannelRow> = {
      efectivo: {
        key: "efectivo",
        label: "Efectivo $",
        color: "#10B981",
        txCount: 0,
        amountUsd: 0,
      },
      zelle: {
        key: "zelle",
        label: "Zelle",
        color: "#8B5CF6",
        txCount: 0,
        amountUsd: 0,
      },
      pago_movil: {
        key: "pago_movil",
        label: "Pago Móvil",
        color: "#06B6D4",
        txCount: 0,
        amountUsd: 0,
        showVes: true,
      },
      pos: {
        key: "pos",
        label: "Punto de Venta",
        color: "#0047FF",
        txCount: 0,
        amountUsd: 0,
        showVes: true,
      },
      cashea: {
        key: "cashea",
        label: "Cashea",
        color: "#F59E0B",
        txCount: 0,
        amountUsd: 0,
        casheaDownRatio: 0.4,
      },
    };

    periodSales.forEach((sale) => {
      if (sale.paymentSplits && sale.paymentSplits.length > 0) {
        sale.paymentSplits.forEach((sp) => {
          const k = classifyChannel(sp.method);
          if (k) {
            channelMap[k].txCount += 1;
            channelMap[k].amountUsd += Number(sp.amountUsd ?? 0);
          }
        });
        if (sale.casheaFinancedUsd && sale.casheaFinancedUsd > 0) {
          channelMap.cashea.txCount += 1;
          channelMap.cashea.amountUsd += Number(sale.casheaFinancedUsd);
        }
      } else {
        const k = classifyChannel(sale.paymentMethod) ?? "efectivo";
        channelMap[k].txCount += 1;
        channelMap[k].amountUsd += Number(sale.totalUsd ?? 0);
      }
    });

    const totalPeriodSalesUsd = Number(
      periodSales.reduce((acc, s) => acc + Number(s.totalUsd ?? 0), 0).toFixed(2)
    );
    const totalWorkshopUsd = Number(
      orders.reduce((acc, o) => acc + getOrderQuoteTotal(o), 0).toFixed(2)
    );

    const trend: TrendPoint[] =
      period === "hoy"
        ? ["09h", "10h", "11h", "12h", "13h", "14h", "15h", "16h", "17h"].map(
            (label, idx) => {
              const bucketSales = periodSales
                .filter((_, sIdx) => sIdx % 9 === idx)
                .reduce((a, s) => a + s.totalUsd, 0);
              const bucketWorkshop =
                idx === 4 ? totalWorkshopUsd : 0;
              return {
                label,
                refurbishedUsd: Number(bucketSales.toFixed(2)),
                workshopUsd: Number(bucketWorkshop.toFixed(2)),
              };
            }
          )
        : period === "7d"
          ? ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Hoy"].map(
              (label, idx) => {
                const bucketSales =
                  idx === 6
                    ? totalPeriodSalesUsd
                    : 0;
                return {
                  label,
                  refurbishedUsd: Number(bucketSales.toFixed(2)),
                  workshopUsd: idx === 6 ? totalWorkshopUsd : 0,
                };
              }
            )
          : ["Sem 1", "Sem 2", "Sem 3", "Sem 4"].map((label, idx) => {
              const currentWeek = Math.min(3, Math.floor((now.getDate() - 1) / 7));
              return {
                label,
                refurbishedUsd: idx === currentWeek ? totalPeriodSalesUsd : 0,
                workshopUsd: idx === currentWeek ? totalWorkshopUsd : 0,
              };
            });

    return {
      label: meta.label,
      goalLabel: meta.goalLabel,
      salesUsd: totalPeriodSalesUsd,
      salesCount: periodSales.length,
      deltaPct: periodSales.length > 0 ? "Supabase Live" : "Sin ventas aún",
      goalUsd: meta.goalUsd,
      channels: Object.values(channelMap),
      trend,
    };
  }, [period, sales, orders]);

  const effectiveSalesUsd = dataset.salesUsd;
  const effectiveSalesVes = effectiveSalesUsd * exchangeRate;
  const effectiveSalesCount = dataset.salesCount;

  const goalPct = Math.min(
    100,
    Number(((effectiveSalesUsd / dataset.goalUsd) * 100).toFixed(1))
  );
  const remainingToGoalUsd = Math.max(
    0,
    Number((dataset.goalUsd - effectiveSalesUsd).toFixed(2))
  );

  // Taller: conteos reales sincronizados con WorkshopProvider
  const activeWorkshopOrders = React.useMemo(
    () => orders.filter((o) => o.status !== "Entregado"),
    [orders]
  );
  const diagCount = activeWorkshopOrders.filter(
    (o) =>
      o.status === "Recibido" ||
      o.status === "En Diagnóstico" ||
      o.status === "Esperando Aprobación"
  ).length;
  const repairCount = activeWorkshopOrders.filter(
    (o) => o.status === "En Reparación" || o.status === "Control de Calidad"
  ).length;
  const readyCount = activeWorkshopOrders.filter(
    (o) => o.status === "Listo para Entrega"
  ).length;

  // Priorizar órdenes que requieren atención inmediata (Esperando Aprobación y Urgentes primero)
  const priorityOrders = React.useMemo(() => {
    return [...activeWorkshopOrders]
      .sort((a, b) => {
        const score = (o: typeof a) => {
          let s = 0;
          if (o.status === "Esperando Aprobación") s += 10;
          if (o.priority === "Urgente") s += 5;
          if (o.status === "Listo para Entrega") s += 2;
          return s;
        };
        return score(b) - score(a);
      })
      .slice(0, 4);
  }, [activeWorkshopOrders]);

  // Stock Refurbished Certificado (desde StoreProvider)
  const laptopProducts = React.useMemo(
    () => products.filter((p) => p.category === "Laptops"),
    [products]
  );
  const certifiedLaptopUnits = laptopProducts.reduce(
    (sum, p) => sum + p.stock,
    0
  );
  const certifiedStockValueUsd = laptopProducts.reduce(
    (sum, p) => sum + p.stock * p.priceUsd,
    0
  );
  const pendingCertifyCount = activeWorkshopOrders.filter(
    (o) => o.status === "Control de Calidad" || o.status === "En Diagnóstico"
  ).length;

  // Distribución por Grado Estético
  const gradeCounts = React.useMemo(() => {
    let aPlus = 0;
    let a = 0;
    let b = 0;
    laptopProducts.forEach((p) => {
      if (p.grade === "Grado A+") aPlus += p.stock;
      else if (p.grade === "Grado A") a += p.stock;
      else b += p.stock;
    });
    return { aPlus, a, b };
  }, [laptopProducts]);

  // Alertas de Reposición (Stock Bajo)
  const lowStockItems = React.useMemo(
    () =>
      products
        .filter((p) => p.category !== "Servicios" && p.stock <= p.minStock)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 4),
    [products]
  );

  // Máximo para escalar barras del gráfico
  const maxTrendTotal = Math.max(
    1,
    ...dataset.trend.map((pt) => pt.refurbishedUsd + pt.workshopUsd)
  );

  // Total canales para porcentajes
  const totalChannelsUsd = Math.max(
    1,
    dataset.channels.reduce((sum, c) => sum + c.amountUsd, 0)
  );

  // Actividad Reciente unificada (Ventas POS + Taller)
  const recentActivity = React.useMemo(() => {
    const saleItems = sales.slice(0, 6).map((s) => ({
      id: `sale-${s.id}`,
      time: s.date,
      folio: s.invoice,
      type: "Venta" as const,
      customer: s.customer,
      detail: `${s.itemsCount} ítem${s.itemsCount === 1 ? "" : "s"} · ${s.priceModality ?? "DIVISAS"}`,
      paymentMethod: s.paymentMethod,
      amountUsd: s.totalUsd,
      href: "/ventas",
    }));

    const workshopItems = orders.slice(0, 6).map((o) => ({
      id: `ord-${o.id}`,
      time: o.elapsedLabel,
      folio: o.folio,
      type: "Taller" as const,
      customer: o.customer.fullName,
      detail: `${o.device.brand} ${o.device.model} · S/N ${o.device.serial}`,
      paymentMethod: o.status,
      amountUsd: getOrderQuoteTotal(o),
      href: `/taller/${o.id}`,
    }));

    const merged = [...saleItems, ...workshopItems];
    if (activityTab === "ventas") {
      return merged.filter((i) => i.type === "Venta");
    }
    if (activityTab === "taller") {
      return merged.filter((i) => i.type === "Taller");
    }
    return merged.slice(0, 8);
  }, [sales, orders, activityTab]);

  const handleSaveRate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(rateInput);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setExchangeRate(parsed);
      setRatePopoverOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. BARRA SUPERIOR DE CONTROL Y ACCIONES RÁPIDAS */}
      <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
        {/* Izquierda: Título + fecha + selector de periodo */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 min-w-0">
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#090D0B]">
              Resumen Operativo
            </h1>
            <p className="text-xs capitalize text-[#475569] mt-0.5 flex flex-wrap items-center gap-2">
              <span>{todayFormatted}</span>
              <span className="text-[#CBD5E1]">·</span>
              <span className="font-mono text-[11px] font-semibold normal-case text-[#0047FF]">
                {activeBranch === "Consolidada" ? "Todas las Sedes" : activeBranch}
              </span>
            </p>
          </div>

          {/* Selector de periodo segmentado */}
          <div
            className="inline-flex w-fit items-center rounded-xl border border-[#E2E8F0] bg-white p-1"
            role="tablist"
            aria-label="Periodo del dashboard"
          >
            {(
              [
                ["hoy", "Hoy"],
                ["7d", "7 Días"],
                ["mes", "Este Mes"],
              ] as [PeriodKey, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={period === key}
                onClick={() => {
                  setPeriod(key);
                  setHoveredBarIdx(null);
                }}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                  period === key
                    ? "bg-[#090D0B] text-white"
                    : "text-[#475569] hover:text-[#090D0B]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Centro-Derecha + Accesos Directos */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Pill interactivo de Tasa del Día (editable) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setRatePopoverOpen((v) => !v)}
              title="Haz clic para editar la Tasa BCV y recalcular los montos en Bs."
              className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-2 font-mono text-xs font-semibold tabular-nums text-[#090D0B] hover:border-[#0047FF]/50 transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              <span>BCV: Bs. {exchangeRate.toFixed(2)}</span>
              <Pencil className="h-3 w-3 text-[#64748B]" />
            </button>

            {ratePopoverOpen && (
              <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xl">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-[#090D0B]">
                    Actualizar Tasa BCV (Bs./USD)
                  </span>
                  <button
                    type="button"
                    onClick={() => setRatePopoverOpen(false)}
                    className="text-[#94A3B8] hover:text-[#090D0B]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <form onSubmit={handleSaveRate} className="space-y-2.5">
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={rateInput}
                    onChange={(e) => setRateInput(e.target.value)}
                    className="h-9 w-full rounded-xl border border-[#CBD5E1] px-3 font-mono text-sm font-semibold tabular-nums text-[#090D0B] focus:border-[#0047FF] focus:outline-none"
                    autoFocus
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void refreshRates()}
                      disabled={isSyncingRates}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0047FF] hover:underline"
                    >
                      <RefreshCw
                        className={cn(
                          "h-3 w-3",
                          isSyncingRates && "animate-spin"
                        )}
                      />
                      Sincronizar BCV
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-full bg-[#0047FF] px-3.5 py-1.5 text-xs font-semibold text-white font-semibold hover:bg-[#0038CC]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Aplicar
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* + Orden Taller */}
          <Link href="/taller">
            <Button variant="secondary" size="sm" className="rounded-xl">
              <Plus className="h-3.5 w-3.5" />
              Orden Taller
            </Button>
          </Link>

          {/* + Nueva Venta */}
          <Link href="/pos">
            <Button
              variant="primary"
              size="sm"
              shape="pill"
              className="bg-[#0047FF] hover:bg-[#0038CC]"
            >
              <Plus className="h-3.5 w-3.5" />
              Nueva Venta
            </Button>
          </Link>

          {/* Botón icono minimalista TV Estadio */}
          <Link
            href="/tv-estadio"
            title="Abrir TV Estadio"
            aria-label="Abrir TV Estadio"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#090D0B] hover:border-[#0047FF] hover:text-[#0047FF] transition-colors"
          >
            <Tv className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* 2. FRANJA DE KPIS PRINCIPALES (GRID 4 TARJETAS) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Ventas del Periodo (Multi-Moneda) */}
        <Card padding="md" className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">Ventas · {dataset.label}</span>
            <span className="inline-flex items-center rounded-full bg-[#ECFDF5] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#047857]">
              {dataset.deltaPct}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-3xl font-extrabold tabular-nums tracking-tight text-[#090D0B]">
            {formatCurrency(effectiveSalesUsd)}
          </p>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="font-mono text-xs tabular-nums text-[#475569]">
              {formatCurrency(effectiveSalesVes, "VES")}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#64748B]">
              {effectiveSalesCount} ventas
            </span>
          </div>
        </Card>

        {/* KPI 2: Meta Diaria / Semanal / Mensual */}
        <Card padding="md" className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">{dataset.goalLabel}</span>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-[#475569]">
              Obj. {formatCurrency(dataset.goalUsd)}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-3xl font-extrabold tabular-nums tracking-tight text-[#090D0B]">
            {goalPct.toFixed(1)}%
          </p>
          <div className="mt-2.5 space-y-1.5">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
              <div
                className="h-full rounded-full bg-[#0047FF] transition-all duration-300"
                style={{ width: `${goalPct}%` }}
              />
            </div>
            <p className="font-mono text-[11px] tabular-nums text-[#475569]">
              {remainingToGoalUsd > 0
                ? `Restan ${formatCurrency(remainingToGoalUsd)} para la meta`
                : "Meta superada ✓"}
            </p>
          </div>
        </Card>

        {/* KPI 3: Órdenes de Taller Activas */}
        <Card padding="md" className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">Órdenes de Taller Activas</span>
            <Wrench className="h-4 w-4 text-[#475569]" />
          </div>
          <p className="mt-2.5 font-mono text-3xl font-extrabold tabular-nums tracking-tight text-[#090D0B]">
            {activeWorkshopOrders.length}{" "}
            <span className="font-sans text-sm font-semibold text-[#475569]">
              equipos
            </span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#475569]">
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
              {diagCount} diag.
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[#0047FF]" />
              {repairCount} rep.
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums">
              <span className="h-2 w-2 rounded-full bg-[#10B981]" />
              {readyCount} listos
            </span>
          </div>
        </Card>

        {/* KPI 4: Stock Refurbished Certificado */}
        <Card padding="md" className="rounded-2xl border border-[#E2E8F0] bg-white">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">Stock Refurbished Cert.</span>
            {pendingCertifyCount > 0 && (
              <Link
                href="/taller"
                className="rounded-full bg-[#EBF1FF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0047FF] hover:underline"
              >
                +{pendingCertifyCount} por certificar
              </Link>
            )}
          </div>
          <p className="mt-2.5 font-mono text-3xl font-extrabold tabular-nums tracking-tight text-[#090D0B]">
            {certifiedLaptopUnits}{" "}
            <span className="font-sans text-sm font-semibold text-[#475569]">
              unidades
            </span>
          </p>
          <p className="mt-1.5 font-mono text-xs tabular-nums text-[#475569]">
            Valorizado en{" "}
            <strong className="text-[#090D0B]">
              {formatCurrency(certifiedStockValueUsd)}
            </strong>
          </p>
        </Card>
      </div>

      {/* 3. FILA CENTRAL — FINANZAS Y SALUD OPERATIVA (GRID 12 COLUMNAS) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* COLUMNA IZQUIERDA (7 cols): Métodos de Pago + Tendencia */}
        <div className="space-y-6 xl:col-span-7 min-w-0">
          {/* 3.1 Desglose por Método de Pago (Caja en Tiempo Real) */}
          <Card padding="lg" className="rounded-2xl border border-[#E2E8F0] bg-white space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#090D0B]">
                  Desglose por Método de Pago
                </h2>
                <p className="text-xs text-[#475569]">
                  Caja en tiempo real · Periodo {dataset.label}
                </p>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#475569]">
                Total: {formatCurrency(totalChannelsUsd)}
              </span>
            </div>

            <div className="space-y-3.5">
              {dataset.channels.map((ch) => {
                const pct = Number(
                  ((ch.amountUsd / totalChannelsUsd) * 100).toFixed(1)
                );
                const vesEq = ch.amountUsd * exchangeRate;
                const casheaInit = ch.casheaDownRatio
                  ? ch.amountUsd * ch.casheaDownRatio
                  : 0;
                const casheaFin = ch.casheaDownRatio
                  ? ch.amountUsd - casheaInit
                  : 0;

                return (
                  <div key={ch.key} className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: ch.color }}
                        />
                        <span className="font-semibold text-[#090D0B]">
                          {ch.label}
                        </span>
                        <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
                          ({ch.txCount} ops)
                        </span>
                      </div>

                      <div className="flex flex-wrap items-baseline gap-2.5 font-mono tabular-nums">
                        {ch.showVes && (
                          <span className="text-[11px] text-[#475569]">
                            {formatCurrency(vesEq, "VES")}
                          </span>
                        )}
                        {ch.casheaDownRatio && (
                          <span className="text-[10.5px] text-[#B45309]">
                            Ini {formatCurrency(casheaInit)} + Fin{" "}
                            {formatCurrency(casheaFin)}
                          </span>
                        )}
                        <strong className="text-[#090D0B]">
                          {formatCurrency(ch.amountUsd)}
                        </strong>
                        <span className="w-11 text-right text-[11px] text-[#64748B]">
                          {pct}%
                        </span>
                      </div>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(3, pct)}%`,
                          backgroundColor: ch.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-3.5 text-xs">
              <span className="text-[#64748B]">
                Equivalente en Bs. calculado a BCV{" "}
                <span className="font-mono font-semibold text-[#090D0B] tabular-nums">
                  {exchangeRate.toFixed(2)}
                </span>
              </span>
              <Link
                href="/ventas"
                className="inline-flex items-center gap-1 font-semibold text-[#0047FF] hover:underline"
              >
                Ir a Caja y Arqueo
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>

          {/* 3.2 Tendencia de Ingresos (Gráfico Minimalista) */}
          <Card padding="lg" className="rounded-2xl border border-[#E2E8F0] bg-white space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#090D0B]">
                  Tendencia de Ingresos
                </h2>
                <p className="text-xs text-[#475569]">
                  {period === "hoy"
                    ? "Distribución por hora"
                    : period === "7d"
                      ? "Distribución diaria (últimos 7 días)"
                      : "Distribución semanal del mes"}
                </p>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-medium text-[#475569]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#0047FF]" />
                  Laptops Refurbished
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#090D0B]" />
                  Taller y Upgrades
                </span>
              </div>
            </div>

            {/* Gráfico de barras apiladas con tooltip #090D0B */}
            <div className="relative pt-8">
              <div className="flex h-48 items-end justify-between gap-2 sm:gap-3 border-b border-[#E2E8F0] pb-2">
                {dataset.trend.map((pt, idx) => {
                  const total = pt.refurbishedUsd + pt.workshopUsd;
                  const refPct = (pt.refurbishedUsd / maxTrendTotal) * 100;
                  const workPct = (pt.workshopUsd / maxTrendTotal) * 100;
                  const isHovered = hoveredBarIdx === idx;

                  return (
                    <div
                      key={pt.label}
                      onMouseEnter={() => setHoveredBarIdx(idx)}
                      onMouseLeave={() => setHoveredBarIdx(null)}
                      onFocus={() => setHoveredBarIdx(idx)}
                      onBlur={() => setHoveredBarIdx(null)}
                      tabIndex={0}
                      className="relative flex h-full flex-1 flex-col items-center justify-end outline-none group cursor-pointer"
                    >
                      {/* Tooltip #090D0B */}
                      {isHovered && (
                        <div className="pointer-events-none absolute -top-12 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-xl bg-[#090D0B] px-3 py-2 text-white shadow-lg">
                          <p className="font-mono text-[10px] text-slate-300">
                            {pt.label} · Total {formatCurrency(total)}
                          </p>
                          <div className="mt-0.5 flex items-center gap-2 font-mono text-[10.5px] tabular-nums">
                            <span className="text-[#60A5FA]">
                              Refurb: {formatCurrency(pt.refurbishedUsd)}
                            </span>
                            <span className="text-slate-500">|</span>
                            <span className="text-white">
                              Taller: {formatCurrency(pt.workshopUsd)}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="flex h-full w-full max-w-[38px] flex-col justify-end gap-0.5">
                        {pt.workshopUsd > 0 && (
                          <div
                            className={cn(
                              "w-full rounded-t-md bg-[#090D0B] transition-opacity",
                              hoveredBarIdx !== null && !isHovered && "opacity-40"
                            )}
                            style={{ height: `${Math.max(4, workPct)}%` }}
                          />
                        )}
                        {pt.refurbishedUsd > 0 && (
                          <div
                            className={cn(
                              "w-full bg-[#0047FF] transition-opacity",
                              pt.workshopUsd === 0 ? "rounded-t-md" : "rounded-t-[2px]",
                              "rounded-b-sm",
                              hoveredBarIdx !== null && !isHovered && "opacity-40"
                            )}
                            style={{ height: `${Math.max(6, refPct)}%` }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 sm:gap-3">
                {dataset.trend.map((pt) => (
                  <span
                    key={pt.label}
                    className="flex-1 text-center font-mono text-[10.5px] text-[#64748B]"
                  >
                    {pt.label}
                  </span>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* COLUMNA DERECHA (5 cols): Pulso de Taller + Stock Refurbished */}
        <div className="space-y-6 xl:col-span-5 min-w-0">
          {/* 3.3 Estado del Servicio Técnico */}
          <Card padding="lg" className="rounded-2xl border border-[#E2E8F0] bg-white space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#090D0B]">
                  Estado del Servicio Técnico
                </h2>
                <p className="text-xs text-[#475569]">
                  Priorizando órdenes por aprobar y urgentes.
                </p>
              </div>
              <Link
                href="/taller"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0047FF] hover:underline shrink-0"
              >
                Ver Tablero
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {priorityOrders.map((order) => {
                const phoneDigits = order.customer.phone.replace(/\D/g, "");
                const waText = encodeURIComponent(
                  `Hola ${order.customer.fullName}, te escribimos de Laboratorio LogiK sobre tu orden ${order.folio} (${order.device.brand} ${order.device.model}).`
                );
                return (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-3 hover:border-[#0047FF]/40 hover:bg-white transition-colors"
                  >
                    <Link
                      href={`/taller/${order.id}`}
                      className="min-w-0 flex-1 space-y-0.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-[#0047FF]">
                          {order.folio}
                        </span>
                        {order.priority === "Urgente" && (
                          <span className="rounded bg-[#FFF1F2] px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-[#BE123C]">
                            URGENTE
                          </span>
                        )}
                        <span className="font-mono text-[10.5px] text-[#64748B]">
                          · {order.elapsedLabel}
                        </span>
                      </div>
                      <p className="truncate text-sm font-semibold text-[#090D0B]">
                        {order.device.brand} {order.device.model}
                      </p>
                      <p className="truncate text-xs text-[#475569]">
                        {order.customer.fullName}
                      </p>
                    </Link>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <ServiceOrderStatusBadge status={order.status} />
                      <a
                        href={`https://wa.me/${phoneDigits}?text=${waText}`}
                        target="_blank"
                        rel="noreferrer"
                        title="Contactar cliente por WhatsApp"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#047857] hover:border-[#047857]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                      </a>
                      <Link
                        href={`/taller/${order.id}`}
                        title="Abrir ficha de taller"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#090D0B] hover:border-[#0047FF] hover:text-[#0047FF]"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* 3.4 Distribución de Stock Refurbished */}
          <Card padding="lg" className="rounded-2xl border border-[#E2E8F0] bg-white space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#090D0B]">
                  Distribución de Stock Refurbished
                </h2>
                <p className="text-xs text-[#475569]">
                  Clasificación estética y alertas de reposición.
                </p>
              </div>
              <Link
                href="/inventario"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0047FF] hover:underline shrink-0"
              >
                Ver Inventario
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* 3 mini-bloques por grado estético */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl border border-[#E2E8F0] border-t-2 border-t-[#0047FF] bg-[#F6F8FB] p-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#475569]">
                  Grado A+
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#090D0B]">
                  {gradeCounts.aPlus}
                  <span className="ml-1 font-sans text-xs font-medium text-[#64748B]">
                    uds
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] border-t-2 border-t-[#090D0B] bg-[#F6F8FB] p-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#475569]">
                  Grado A
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#090D0B]">
                  {gradeCounts.a}
                  <span className="ml-1 font-sans text-xs font-medium text-[#64748B]">
                    uds
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-[#E2E8F0] border-t-2 border-t-[#94A3B8] bg-[#F6F8FB] p-3">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-[#475569]">
                  Grado B
                </p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#090D0B]">
                  {gradeCounts.b}
                  <span className="ml-1 font-sans text-xs font-medium text-[#64748B]">
                    uds
                  </span>
                </p>
              </div>
            </div>

            {/* Alertas de Reposición (Stock Bajo) */}
            <div className="space-y-2 border-t border-[#F1F5F9] pt-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#090D0B]">
                  <AlertTriangle className="h-3.5 w-3.5 text-[#B45309]" />
                  Alertas de Reposición (Stock Bajo)
                </span>
                <Link
                  href="/inventario/cobertura"
                  className="font-mono text-[11px] font-semibold text-[#0047FF] hover:underline"
                >
                  Cobertura →
                </Link>
              </div>

              {lowStockItems.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  Todo el inventario se encuentra por encima del mínimo.
                </p>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {lowStockItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#090D0B]">
                          {item.name}
                        </p>
                        <p className="font-mono text-[10px] text-[#64748B]">
                          {item.sku} · Mín. {item.minStock}
                        </p>
                      </div>
                      <Badge
                        variant={item.stock === 0 ? "danger" : "warning"}
                        dot={false}
                      >
                        <span className="font-mono tabular-nums">
                          {item.stock} {item.stock === 1 ? "ud" : "uds"}
                        </span>
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* 4. FILA INFERIOR — ACTIVIDAD RECIENTE (TABLA LIMPIA A TODO LO ANCHO) */}
      <Card padding="lg" className="rounded-2xl border border-[#E2E8F0] bg-white space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#090D0B]">
              Últimas Operaciones
            </h2>
            <p className="text-xs text-[#475569]">
              Actividad consolidada de mostrador POS y Laboratorio Técnico.
            </p>
          </div>

          <div className="inline-flex w-fit rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-1">
            {(
              [
                ["todas", "Todas"],
                ["ventas", "Ventas POS"],
                ["taller", "Taller"],
              ] as [ActivityTab, string][]
            ).map(([tabKey, label]) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => setActivityTab(tabKey)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                  activityTab === tabKey
                    ? "bg-[#090D0B] text-white"
                    : "text-[#475569] hover:text-[#090D0B]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hora</TableHead>
                <TableHead>Folio</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Detalle / S/N</TableHead>
                <TableHead>Método / Estado</TableHead>
                <TableHead align="right">Monto USD / Bs.</TableHead>
                <TableHead align="right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentActivity.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-xs text-[#64748B] whitespace-nowrap">
                    {row.time}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-bold text-[#0047FF] whitespace-nowrap">
                    {row.folio}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={row.type === "Venta" ? "brand" : "neutral"}
                      dot={false}
                    >
                      {row.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-semibold text-[#090D0B] max-w-[170px] truncate">
                    {row.customer}
                  </TableCell>
                  <TableCell className="font-mono text-[11px] text-[#475569] max-w-[230px] truncate">
                    {row.detail}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
                        getPaymentPillStyle(row.paymentMethod)
                      )}
                    >
                      {row.paymentMethod}
                    </span>
                  </TableCell>
                  <TableCell numeric>
                    <p className="font-mono text-xs font-bold tabular-nums text-[#090D0B]">
                      {formatCurrency(row.amountUsd)}
                    </p>
                    <p className="font-mono text-[10px] tabular-nums text-[#64748B]">
                      {formatCurrency(row.amountUsd * exchangeRate, "VES")}
                    </p>
                  </TableCell>
                  <TableCell align="right">
                    <Link
                      href={row.href}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#090D0B] hover:border-[#0047FF] hover:text-[#0047FF] transition-colors"
                    >
                      {row.type === "Venta" ? (
                        <>
                          <Printer className="h-3 w-3" />
                          Ver / PDF
                        </>
                      ) : (
                        <>
                          <ExternalLink className="h-3 w-3" />
                          Abrir
                        </>
                      )}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </div>
  );
}
