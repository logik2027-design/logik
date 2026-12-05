"use client";

import * as React from "react";
import { Download, Printer, ClipboardCheck } from "lucide-react";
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
import { downloadCsv, useStore } from "@/components/store/StoreProvider";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import { INITIAL_ESTADIO_ADVISORS } from "@/config/logikEstadioConfig";
import { getOrderQuoteTotal } from "@/lib/workshop-data";
import { cn, formatCurrency } from "@/lib/utils";

type ReportTab =
  | "resumen"
  | "cxc_cashea"
  | "contable"
  | "fiscal"
  | "laboral"
  | "auditoria";

export default function ReportesPage() {
  const { products, sales, cashMovements, exchangeRate, casheaFeePct } =
    useStore();
  const { orders } = useWorkshop();
  const [tab, setTab] = React.useState<ReportTab>("resumen");
  const [blindCounts, setBlindCounts] = React.useState<Record<string, string>>(
    {}
  );

  const effectiveSales = sales.filter((s) => s.status !== "Anulado");
  const totalRevenue = effectiveSales.reduce((s, r) => s + r.totalUsd, 0);
  const estimatedGrossProfit = totalRevenue * 0.34;
  const totalExpenses = cashMovements
    .filter((m) => m.type === "Egreso")
    .reduce((s, m) => s + m.amountUsd, 0);
  const netMarginUsd = estimatedGrossProfit - totalExpenses;

  const inventoryCapital = products
    .filter((p) => p.category !== "Servicios")
    .reduce((s, p) => s + p.priceUsd * p.stock, 0);

  const workshopPipelineUsd = orders.reduce(
    (s, o) => s + getOrderQuoteTotal(o),
    0
  );

  const categoryBreakdown = React.useMemo(() => {
    const groups = new Map<
      string,
      { skus: number; units: number; valueUsd: number; estMarginPct: number }
    >();

    products.forEach((p) => {
      const prev = groups.get(p.category) ?? {
        skus: 0,
        units: 0,
        valueUsd: 0,
        estMarginPct:
          p.category === "Servicios"
            ? 75
            : p.category === "Laptops"
            ? 32
            : 40,
      };
      prev.skus += 1;
      prev.units += p.category === "Servicios" ? 0 : p.stock;
      prev.valueUsd += p.category === "Servicios" ? 0 : p.priceUsd * p.stock;
      groups.set(p.category, prev);
    });

    return Array.from(groups.entries()).map(([category, stats]) => ({
      category,
      ...stats,
    }));
  }, [products]);

  // Pareto 80/20 sobre capital de inventario físico (commit 031a88b adaptado a LogiK)
  const paretoItems = React.useMemo(() => {
    const physical = products
      .filter((p) => p.category !== "Servicios")
      .map((p) => ({
        ...p,
        totalVal: p.priceUsd * p.stock,
      }))
      .sort((a, b) => b.totalVal - a.totalVal);

    const grandTotal = Math.max(
      1,
      physical.reduce((s, p) => s + p.totalVal, 0)
    );
    let running = 0;

    return physical.map((item) => {
      running += item.totalVal;
      const cumulativePct = (running / grandTotal) * 100;
      const tier = cumulativePct <= 80 ? "A (80%)" : "B/C (20%)";
      return { ...item, cumulativePct, tier };
    });
  }, [products]);

  const ivaDebitoUsd = totalRevenue - totalRevenue / 1.16;
  const igtfUsd = effectiveSales
    .filter((s) => s.paymentMethod === "Efectivo USD")
    .reduce((sum, s) => sum + s.totalUsd * 0.03, 0);

  // Cuentas por Cobrar (CxC)
  const cxcSales = effectiveSales.filter(
    (s) => (s.pendingBalanceUsd ?? 0) > 0.01
  );
  const totalCxcUsd = cxcSales.reduce(
    (sum, s) => sum + (s.pendingBalanceUsd ?? 0),
    0
  );

  // Financiamiento Cashea (con deducibles de plataforma)
  const casheaRows = effectiveSales
    .filter(
      (s) =>
        s.paymentMethod === "Cashea" ||
        s.status === "Cashea" ||
        s.priceModality === "CASHEA" ||
        (s.casheaFinancedUsd ?? 0) > 0 ||
        s.paymentSplits?.some((sp) => sp.method === "Cashea")
    )
    .map((s) => {
      const splitCashea =
        s.paymentSplits
          ?.filter((sp) => sp.method === "Cashea")
          .reduce((acc, sp) => acc + sp.amountUsd, 0) ?? 0;
      const financedUsd =
        (s.casheaFinancedUsd ?? 0) > 0
          ? Number(s.casheaFinancedUsd)
          : splitCashea > 0
            ? splitCashea
            : Number((s.totalUsd * 0.6).toFixed(2));
      const downPaymentUsd = Math.max(
        0,
        Number((s.totalUsd - financedUsd).toFixed(2))
      );
      const feePct =
        (s.casheaFeePct ?? 0) > 0 ? Number(s.casheaFeePct) : casheaFeePct;
      const deductibleUsd =
        (s.casheaDeductibleUsd ?? 0) > 0
          ? Number(s.casheaDeductibleUsd)
          : Number((financedUsd * (feePct / 100)).toFixed(2));
      const netReceivableUsd =
        (s.casheaNetReceivableUsd ?? 0) > 0
          ? Number(s.casheaNetReceivableUsd)
          : Math.max(0, Number((financedUsd - deductibleUsd).toFixed(2)));
      return {
        sale: s,
        downPaymentUsd,
        financedUsd,
        feePct,
        deductibleUsd,
        netReceivableUsd,
      };
    });

  const totalCasheaFinancedUsd = casheaRows.reduce(
    (sum, r) => sum + r.financedUsd,
    0
  );
  const totalCasheaDeductibleUsd = casheaRows.reduce(
    (sum, r) => sum + r.deductibleUsd,
    0
  );
  const totalCasheaNetUsd = casheaRows.reduce(
    (sum, r) => sum + r.netReceivableUsd,
    0
  );

  const handleExport = () => {
    downloadCsv(
      "reporte-gerencial-logik.csv",
      [
        "Categoría",
        "SKUs",
        "Unidades en Stock",
        "Valor Inventario USD",
        "Margen Est. %",
      ],
      categoryBreakdown.map((c) => [
        c.category,
        c.skus,
        c.units,
        c.valueUsd.toFixed(2),
        `${c.estMarginPct}%`,
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Reportes, Finanzas y Auditoría</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Módulos administrativos unificados: Resumen, Contable, Fiscal,
            Laboral y Auditoría Semanal (Conteo Ciego + Pareto 80/20).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <Button variant="secondary" shape="pill" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
          <Button
            variant="primary"
            shape="pill"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir Reporte
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap rounded-xl border border-[#E2E8F0] bg-white p-1 print:hidden">
        {(
          [
            ["resumen", "Resumen"],
            ["cxc_cashea", "CxC & Cashea"],
            ["contable", "Contable"],
            ["fiscal", "Fiscal"],
            ["laboral", "Laboral"],
            ["auditoria", "Auditoría 80/20"],
          ] as [ReportTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-lg px-3.5 py-2 text-xs font-semibold transition-all",
              tab === id
                ? "bg-[#0A0A0A] text-white"
                : "text-[#475569] hover:text-[#0A0A0A]"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: RESUMEN */}
      {tab === "resumen" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card padding="md">
              <span className="field-label">Facturación Efectiva</span>
              <p className="kpi-amount mt-2">{formatCurrency(totalRevenue)}</p>
              <p className="text-xs text-[#475569] mt-1">
                {effectiveSales.length} operaciones válidas
              </p>
            </Card>
            <Card padding="md">
              <span className="field-label">Utilidad Neta Est.</span>
              <p className="kpi-amount mt-2 text-[#047857]">
                {formatCurrency(netMarginUsd)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                Margen bruto − egresos ({formatCurrency(totalExpenses)})
              </p>
            </Card>
            <Card padding="md">
              <span className="field-label">Capital en Inventario</span>
              <p className="kpi-amount mt-2">
                {formatCurrency(inventoryCapital)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                Laptops certificadas + repuestos
              </p>
            </Card>
            <Card padding="md">
              <span className="field-label">Cartera en Taller</span>
              <p className="kpi-amount mt-2 text-[#0052FF]">
                {formatCurrency(workshopPipelineUsd)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                {orders.length} órdenes registradas
              </p>
            </Card>
          </div>

          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Categoría</TableHead>
                  <TableHead numeric>SKUs</TableHead>
                  <TableHead numeric>Unidades</TableHead>
                  <TableHead numeric>Valor en Stock</TableHead>
                  <TableHead numeric>Margen Estimado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categoryBreakdown.map((row) => (
                  <TableRow key={row.category}>
                    <TableCell className="font-semibold text-[#0A0A0A]">
                      {row.category}
                    </TableCell>
                    <TableCell numeric>{row.skus}</TableCell>
                    <TableCell numeric>{row.units}</TableCell>
                    <TableCell numeric>
                      {formatCurrency(row.valueUsd)}
                    </TableCell>
                    <TableCell numeric>
                      <Badge variant="success" dot={false}>
                        {row.estMarginPct}%
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      )}

      {/* TAB 2: CONTABLE */}
      {tab === "contable" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card padding="lg" className="space-y-4">
            <h2>Estado de Resultados Simplificado (P&amp;L)</h2>
            <dl className="divide-y divide-[#F1F5F9] text-sm">
              {[
                ["Ingresos por Ventas", formatCurrency(totalRevenue)],
                [
                  "Costo de Ventas Estimado (66%)",
                  `-${formatCurrency(totalRevenue * 0.66)}`,
                ],
                ["Utilidad Bruta", formatCurrency(estimatedGrossProfit)],
                ["Gastos Operativos de Caja", `-${formatCurrency(totalExpenses)}`],
                ["Resultado Neto del Período", formatCurrency(netMarginUsd)],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-2.5"
                >
                  <dt className="text-[#475569]">{label}</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#0A0A0A]">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card padding="lg" className="space-y-4">
            <h2>Balance Rápido de Activos</h2>
            <dl className="divide-y divide-[#F1F5F9] text-sm">
              {[
                ["Inventario Físico (Valor Venta)", formatCurrency(inventoryCapital)],
                [
                  "Cuentas por Cobrar / Cashea",
                  formatCurrency(
                    sales
                      .filter(
                        (s) => s.status === "Cashea" || s.status === "Pendiente"
                      )
                      .reduce((sum, s) => sum + s.totalUsd, 0)
                  ),
                ],
                ["Equivalencia en Bolívares (BCV)", formatCurrency(inventoryCapital * exchangeRate, "VES")],
              ].map(([label, val]) => (
                <div
                  key={label}
                  className="flex items-center justify-between py-2.5"
                >
                  <dt className="text-[#475569]">{label}</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[#0A0A0A]">
                    {val}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      )}

      {/* TAB 3: FISCAL */}
      {tab === "fiscal" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card padding="md">
            <span className="field-label">Base Imponible (USD)</span>
            <p className="kpi-amount mt-2">
              {formatCurrency(totalRevenue / 1.16)}
            </p>
            <p className="font-mono text-xs text-[#475569] mt-1">
              {formatCurrency((totalRevenue / 1.16) * exchangeRate, "VES")}
            </p>
          </Card>
          <Card padding="md">
            <span className="field-label">Débito Fiscal IVA (16%)</span>
            <p className="kpi-amount mt-2 text-[#0052FF]">
              {formatCurrency(ivaDebitoUsd)}
            </p>
            <p className="font-mono text-xs text-[#475569] mt-1">
              {formatCurrency(ivaDebitoUsd * exchangeRate, "VES")}
            </p>
          </Card>
          <Card padding="md">
            <span className="field-label">IGTF Divisas Efectivo (3%)</span>
            <p className="kpi-amount mt-2 text-[#B45309]">
              {formatCurrency(igtfUsd)}
            </p>
            <p className="text-xs text-[#475569] mt-1">
              Sobre cobros en Efectivo USD
            </p>
          </Card>
        </div>
      )}

      {/* TAB 4: LABORAL */}
      {tab === "laboral" && (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead>Área</TableHead>
                <TableHead numeric>Base Quincenal</TableHead>
                <TableHead numeric>Comisión Est.</TableHead>
                <TableHead numeric>Total Nómina</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {INITIAL_ESTADIO_ADVISORS.map((adv) => {
                const base = adv.teamId === "taller" ? 180 : 150;
                const comm =
                  adv.teamId === "taller"
                    ? adv.totalUsd * 0.12
                    : adv.totalUsd * 0.045;
                return (
                  <TableRow key={adv.id}>
                    <TableCell className="font-semibold text-[#0A0A0A]">
                      {adv.name}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569]">
                      {adv.teamId === "taller"
                        ? "Taller & Upgrades"
                        : "Refurbished & Mostrador"}
                    </TableCell>
                    <TableCell numeric>{formatCurrency(base)}</TableCell>
                    <TableCell numeric className="text-[#0052FF]">
                      {formatCurrency(comm)}
                    </TableCell>
                    <TableCell numeric className="font-semibold">
                      {formatCurrency(base + comm)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* TAB 5: AUDITORÍA SEMANAL (CONTEO CIEGO + PARETO 80/20) */}
      {tab === "auditoria" && (
        <div className="space-y-4">
          <Card padding="md" className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ClipboardCheck className="h-5 w-5 text-[#0052FF]" />
              <div>
                <h2>Auditoría Semanal: Conteo Ciego &amp; Pareto 80/20</h2>
                <p className="text-xs text-[#475569]">
                  Ingresa el conteo físico en almacén para detectar diferencias
                  en tiempo real sobre los ítems Clase A (80% del capital).
                </p>
              </div>
            </div>
            <Badge variant="brand">Pareto 80/20</Badge>
          </Card>

          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU / Producto</TableHead>
                  <TableHead>Pareto</TableHead>
                  <TableHead numeric>% Acum.</TableHead>
                  <TableHead numeric>Sistema</TableHead>
                  <TableHead numeric>Conteo Ciego</TableHead>
                  <TableHead numeric>Diferencia</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paretoItems.map((item) => {
                  const rawCount = blindCounts[item.id];
                  const hasCount = rawCount !== undefined && rawCount !== "";
                  const diff = hasCount ? Number(rawCount) - item.stock : null;
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <p className="font-semibold text-xs text-[#0A0A0A]">
                          {item.name}
                        </p>
                        <p className="sku-code">{item.sku}</p>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={item.tier.startsWith("A") ? "brand" : "neutral"}
                          dot={false}
                        >
                          {item.tier}
                        </Badge>
                      </TableCell>
                      <TableCell numeric className="text-[#475569]">
                        {item.cumulativePct.toFixed(1)}%
                      </TableCell>
                      <TableCell numeric>{item.stock}</TableCell>
                      <TableCell numeric>
                        <input
                          type="number"
                          min="0"
                          placeholder="—"
                          value={rawCount ?? ""}
                          onChange={(e) =>
                            setBlindCounts((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          className="h-8 w-20 rounded-lg border border-[#CBD5E1] bg-white px-2 text-right font-mono text-xs font-semibold text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                        />
                      </TableCell>
                      <TableCell numeric>
                        {diff === null ? (
                          <span className="text-xs text-[#94A3B8]">
                            Pendiente
                          </span>
                        ) : diff === 0 ? (
                          <Badge variant="success" dot={false}>
                            0 (OK)
                          </Badge>
                        ) : (
                          <Badge variant="danger" dot={false}>
                            {diff > 0 ? `+${diff}` : diff}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      )}

      {/* TAB 6: CUENTAS POR COBRAR (CxC) Y FINANCIAMIENTO CASHEA */}
      {tab === "cxc_cashea" && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card padding="md">
              <span className="field-label">Cuentas por Cobrar (CxC)</span>
              <p className="kpi-amount mt-2 text-[#B45309]">
                {formatCurrency(totalCxcUsd)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                {cxcSales.length} clientes con saldo pendiente ·{" "}
                {formatCurrency(totalCxcUsd * exchangeRate, "VES")}
              </p>
            </Card>
            <Card padding="md">
              <span className="field-label">Financiado por Cashea</span>
              <p className="kpi-amount mt-2 text-[#0052FF]">
                {formatCurrency(totalCasheaFinancedUsd)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                {casheaRows.length} órdenes financiadas (Base Precio Regular)
              </p>
            </Card>
            <Card padding="md">
              <span className="field-label">Deducibles Cashea</span>
              <p className="kpi-amount mt-2 text-[#BE123C]">
                -{formatCurrency(totalCasheaDeductibleUsd)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                Comisión plataforma ({casheaFeePct}% actual)
              </p>
            </Card>
            <Card padding="md">
              <span className="field-label">Neto por Liquidar Cashea</span>
              <p className="kpi-amount mt-2 text-[#047857]">
                {formatCurrency(totalCasheaNetUsd)}
              </p>
              <p className="text-xs text-[#475569] mt-1">
                {formatCurrency(totalCasheaNetUsd * exchangeRate, "VES")} a BCV
              </p>
            </Card>
          </div>

          {/* Tabla 1: Cuentas por Cobrar (CxC) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h2>Cuentas por Cobrar (CxC)</h2>
                <p className="text-xs text-[#475569]">
                  Operaciones con abono parcial registradas desde el POS.
                </p>
              </div>
              <Badge variant={cxcSales.length > 0 ? "warning" : "success"}>
                {cxcSales.length} pendientes
              </Badge>
            </div>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Factura</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead align="right">Total Venta</TableHead>
                    <TableHead align="right">Abonado</TableHead>
                    <TableHead align="right">Saldo CxC</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cxcSales.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-8 text-center text-xs text-[#94A3B8]"
                      >
                        No hay Cuentas por Cobrar (CxC) pendientes en este
                        momento.
                      </TableCell>
                    </TableRow>
                  ) : (
                    cxcSales.map((s) => {
                      const pending = s.pendingBalanceUsd ?? 0;
                      const paid = Math.max(0, s.totalUsd - pending);
                      return (
                        <TableRow key={s.id}>
                          <TableCell className="font-mono text-xs font-semibold text-[#0052FF]">
                            {s.invoice}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-[#64748B]">
                            {s.date}
                          </TableCell>
                          <TableCell className="font-semibold text-[#0A0A0A]">
                            {s.customer}
                          </TableCell>
                          <TableCell numeric>
                            {formatCurrency(s.totalUsd)}
                          </TableCell>
                          <TableCell numeric className="text-[#047857]">
                            {formatCurrency(paid)}
                          </TableCell>
                          <TableCell
                            numeric
                            className="font-bold text-[#B45309]"
                          >
                            {formatCurrency(pending)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </div>

          {/* Tabla 2: Financiamiento Cashea con Deducibles */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h2>Financiamiento Cashea (Liquidación y Deducibles)</h2>
                <p className="text-xs text-[#475569]">
                  Todas las ventas Cashea se calculan a Precio Regular; aquí se
                  desglosa la inicial cobrada, lo financiado por la plataforma,
                  el deducible y el neto por liquidar.
                </p>
              </div>
              <Badge variant="brand">{casheaRows.length} órdenes</Badge>
            </div>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Factura / Orden</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead align="right">Total Regular</TableHead>
                    <TableHead align="right">Inicial Tienda</TableHead>
                    <TableHead align="right">Financiado Cashea</TableHead>
                    <TableHead align="right">Deducible</TableHead>
                    <TableHead align="right">Neto a Recibir</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {casheaRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="py-8 text-center text-xs text-[#94A3B8]"
                      >
                        Aún no hay ventas registradas con Financiamiento Cashea.
                      </TableCell>
                    </TableRow>
                  ) : (
                    casheaRows.map((row) => (
                      <TableRow key={row.sale.id}>
                        <TableCell>
                          <p className="font-mono text-xs font-semibold text-[#0A0A0A]">
                            {row.sale.invoice}
                          </p>
                          {row.sale.casheaOrderCode && (
                            <p className="font-mono text-[10px] text-[#0052FF]">
                              {row.sale.casheaOrderCode}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="font-semibold text-[#0A0A0A]">
                          {row.sale.customer}
                        </TableCell>
                        <TableCell numeric>
                          {formatCurrency(row.sale.totalUsd)}
                        </TableCell>
                        <TableCell numeric className="text-[#475569]">
                          {formatCurrency(row.downPaymentUsd)}
                        </TableCell>
                        <TableCell numeric className="font-semibold text-[#0052FF]">
                          {formatCurrency(row.financedUsd)}
                        </TableCell>
                        <TableCell numeric className="text-[#BE123C]">
                          -{formatCurrency(row.deductibleUsd)}{" "}
                          <span className="text-[10px] opacity-75">
                            ({row.feePct}%)
                          </span>
                        </TableCell>
                        <TableCell
                          numeric
                          className="font-bold text-[#047857]"
                        >
                          {formatCurrency(row.netReceivableUsd)}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </div>
      )}
    </div>
  );
}
