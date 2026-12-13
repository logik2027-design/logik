"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Download,
  Printer,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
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
import {
  DeliveryNotePrint,
  type PaperSize,
} from "@/components/print";
import { downloadCsv, useStore } from "@/components/store/StoreProvider";
import {
  getSaleStatusVariant,
  type PaymentMethod,
  type SaleRecord,
} from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

type CashTab = "facturas" | "arqueo" | "movimientos";

const ALL_METHODS: PaymentMethod[] = [
  "Efectivo USD",
  "Zelle",
  "Pago Móvil",
  "Punto de Venta",
  "Cashea",
  "Transferencia",
];

export default function VentasPage() {
  const {
    sales,
    cashMovements,
    cashClosings,
    activeBranch,
    exchangeRate,
    setExchangeRate,
    addCashMovement,
    registerDailyClosing,
    voidSale,
  } = useStore();
  const [tab, setTab] = React.useState<CashTab>("facturas");
  const [printingSale, setPrintingSale] = React.useState<SaleRecord | null>(
    null
  );
  const [voidingSale, setVoidingSale] = React.useState<SaleRecord | null>(null);
  const [voidReason, setVoidReason] = React.useState("");
  const [paperSize, setPaperSize] = React.useState<PaperSize>("A4");
  const [rateDraft, setRateDraft] = React.useState(String(exchangeRate));
  const [closingFeedback, setClosingFeedback] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // New cash movement state
  const [movType, setMovType] = React.useState<"Ingreso" | "Egreso">("Egreso");
  const [movConcept, setMovConcept] = React.useState("");
  const [movMethod, setMovMethod] =
    React.useState<PaymentMethod>("Efectivo USD");
  const [movAmount, setMovAmount] = React.useState("");

  const paidTotal = sales
    .filter((s) => s.status === "Pagado")
    .reduce((sum, s) => sum + s.totalUsd, 0);
  const pendingTotal = sales
    .filter((s) => s.status === "Pendiente" || s.status === "En Taller")
    .reduce((sum, s) => sum + s.totalUsd, 0);
  const creditTotal = sales
    .filter((s) => s.status === "Cashea")
    .reduce((sum, s) => sum + s.totalUsd, 0);

  const ingresosTotal = cashMovements
    .filter((m) => m.type === "Ingreso")
    .reduce((s, m) => s + m.amountUsd, 0);
  const egresosTotal = cashMovements
    .filter((m) => m.type === "Egreso")
    .reduce((s, m) => s + m.amountUsd, 0);

  const byMethod = React.useMemo(() => {
    const map: Record<string, { count: number; totalUsd: number }> = {};
    ALL_METHODS.forEach((m) => {
      map[m] = { count: 0, totalUsd: 0 };
    });

    sales
      .filter((s) => s.status !== "Anulado")
      .forEach((sale) => {
        if (sale.paymentSplits && sale.paymentSplits.length > 0) {
          sale.paymentSplits.forEach((split) => {
            if (!map[split.method]) {
              map[split.method] = { count: 0, totalUsd: 0 };
            }
            map[split.method].count += 1;
            map[split.method].totalUsd += split.amountUsd;
          });
        } else {
          const key = sale.paymentMethod;
          if (!map[key]) map[key] = { count: 0, totalUsd: 0 };
          map[key].count += 1;
          map[key].totalUsd += sale.totalUsd;
        }
      });

    return map;
  }, [sales]);

  const handleExportCsv = () => {
    downloadCsv(
      "caja-y-ventas-logik.csv",
      [
        "Factura",
        "Fecha",
        "Cliente",
        "Método",
        "Estado",
        "Ítems",
        "Total USD",
        "Equiv VES",
      ],
      sales.map((s) => [
        s.invoice,
        s.date,
        s.customer,
        s.paymentMethod,
        s.status,
        s.itemsCount,
        s.totalUsd.toFixed(2),
        (s.totalUsd * exchangeRate).toFixed(2),
      ])
    );
  };

  const handleSaveRate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(rateDraft);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setExchangeRate(parsed);
    }
  };

  const handleAddMovement = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(movAmount);
    if (!movConcept.trim() || Number.isNaN(parsed) || parsed <= 0) return;
    addCashMovement({
      type: movType,
      concept: movConcept.trim(),
      method: movMethod,
      amountUsd: parsed,
      author: "Operador LogiK",
    });
    setMovConcept("");
    setMovAmount("");
  };

  const handleCloseToday = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const res = await registerDailyClosing({
      closingDate: today,
      branch: "LogiK Central",
      openingUsd: ingresosTotal,
      salesUsd: paidTotal,
      expensesUsd: egresosTotal,
      closedBy: "Operador LogiK",
      notes: `Cierre diario único (${sales.length} operaciones)`,
    });
    setClosingFeedback({
      ok: res.ok,
      message: res.ok
        ? `Cierre único del ${today} guardado en Supabase correctamente.`
        : res.error ?? "Error al cerrar caja.",
    });
  };

  if (printingSale) {
    return (
      <div className="space-y-4 print:space-y-0">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-sm">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPrintingSale(null)}
            >
              <X className="h-4 w-4" />
              Volver a Ventas
            </Button>
            <div className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => setPaperSize("A4")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-semibold",
                  paperSize === "A4"
                    ? "bg-[#0A0A0A] text-white"
                    : "text-[#475569]"
                )}
              >
                A4
              </button>
              <button
                type="button"
                onClick={() => setPaperSize("HALF_LETTER")}
                className={cn(
                  "rounded-md px-2.5 py-1 font-semibold",
                  paperSize === "HALF_LETTER"
                    ? "bg-[#0A0A0A] text-white"
                    : "text-[#475569]"
                )}
              >
                Media Carta
              </button>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            shape="pill"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir Nota / Guardar PDF
          </Button>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 sm:p-8 overflow-x-auto print:rounded-none print:border-0 print:bg-white print:p-0">
          <div className="mx-auto w-fit print:w-auto">
            <DeliveryNotePrint
              paperSize={paperSize}
              data={{
                docType: "NOTA DE ENTREGA",
                folio: printingSale.invoice,
                issuedAt: printingSale.date,
                customerName: printingSale.customer,
                advisorName: "Mostrador LogiK",
                modality: printingSale.priceModality ?? "DIVISAS",
                exchangeRate,
                deliveryMode: printingSale.deliveryMode ?? "TIENDA",
                deliveryDetails: printingSale.deliveryDetails,
                paymentSummary: printingSale.paymentMethod,
                paymentSplits: printingSale.paymentSplits,
                pendingBalanceUsd: printingSale.pendingBalanceUsd,
                casheaOrderCode: printingSale.casheaOrderCode,
                items: [
                  {
                    description: `Equipos / Servicios LogiK (${printingSale.itemsCount} ítem${printingSale.itemsCount === 1 ? "" : "s"})`,
                    qty: printingSale.itemsCount,
                    unitPrice: Number(
                      (
                        printingSale.totalUsd /
                        Math.max(1, printingSale.itemsCount)
                      ).toFixed(2)
                    ),
                  },
                ],
                totalUsd: printingSale.totalUsd,
                note: printingSale.note,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Caja y Arqueo · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Flujo por método de pago, tasa BCV, devoluciones y arqueo de cierre
            diario ·{" "}
            <strong className="font-mono text-xs text-[#0052FF]">
              {activeBranch === "Consolidada" ? "Todas las Sedes" : activeBranch}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Exportar CSV/Excel
          </Button>
          <Button
            variant="secondary"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir Corte Z
          </Button>
          <Link href="/pos">
            <Button variant="primary">
              <ShoppingCart className="h-4 w-4" />
              Nueva Venta
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Cobrado en Caja</span>
            <Badge variant="success">Pagado</Badge>
          </div>
          <p className="kpi-amount mt-3">{formatCurrency(paidTotal)}</p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            {formatCurrency(paidTotal * exchangeRate, "VES")}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Financiado (Cashea)</span>
            <Badge variant="info">Cashea</Badge>
          </div>
          <p className="kpi-amount mt-3">{formatCurrency(creditTotal)}</p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            {formatCurrency(creditTotal * exchangeRate, "VES")}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Cuenta por Cobrar / Taller</span>
            <Badge variant="warning">Pendiente</Badge>
          </div>
          <p className="kpi-amount mt-3">{formatCurrency(pendingTotal)}</p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            {formatCurrency(pendingTotal * exchangeRate, "VES")}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Neto Caja (Ing. - Egr.)</span>
            <Badge variant="brand">Arqueo</Badge>
          </div>
          <p className="kpi-amount mt-3">
            {formatCurrency(paidTotal + ingresosTotal - egresosTotal)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            Apertura + Ventas − Egresos ({formatCurrency(egresosTotal)})
          </p>
        </Card>
      </div>

      {/* Tabs + Tasa BCV Editor */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-white p-1">
          {(
            [
              ["facturas", "Facturas y Ventas"],
              ["arqueo", "Flujo por Método y Arqueo"],
              ["movimientos", "Ingresos y Egresos"],
            ] as [CashTab, string][]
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

        <form onSubmit={handleSaveRate} className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#475569]">
            Tasa BCV:
          </span>
          <input
            type="number"
            step="0.01"
            min="1"
            value={rateDraft}
            onChange={(e) => setRateDraft(e.target.value)}
            className="h-9 w-24 rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-right font-mono text-xs font-semibold text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
          />
          <Button type="submit" variant="secondary" size="sm">
            Actualizar
          </Button>
        </form>
      </div>

      {/* Tab 1: Facturas y Ventas */}
      {tab === "facturas" && (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Factura</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Método de Pago</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead numeric>Ítems</TableHead>
                <TableHead numeric>Total USD</TableHead>
                <TableHead numeric>Equiv. VES</TableHead>
                <TableHead align="right">Nota</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#0A0A0A]">
                      {sale.invoice}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-[#475569] whitespace-nowrap">
                    {sale.date}
                  </TableCell>
                  <TableCell className="font-medium max-w-[220px] truncate">
                    {sale.customer}
                  </TableCell>
                  <TableCell className="text-xs text-[#475569]">
                    <p className="whitespace-nowrap font-medium text-[#0A0A0A]">
                      {sale.paymentMethod}
                    </p>
                    {sale.paymentSplits && sale.paymentSplits.length > 0 && (
                      <p className="font-mono text-[10px] text-[#94A3B8]">
                        {sale.paymentSplits
                          .map((sp) => `${sp.method}: $${sp.amountUsd}`)
                          .join(" · ")}
                      </p>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getSaleStatusVariant(sale.status)}>
                      {sale.status}
                    </Badge>
                  </TableCell>
                  <TableCell numeric>{sale.itemsCount}</TableCell>
                  <TableCell numeric>{formatCurrency(sale.totalUsd)}</TableCell>
                  <TableCell numeric className="text-[#475569]">
                    {formatCurrency(sale.totalUsd * exchangeRate, "VES")}
                  </TableCell>
                  <TableCell align="right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setPrintingSale(sale)}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Nota
                      </Button>
                      {sale.status !== "Anulado" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setVoidingSale(sale);
                            setVoidReason("");
                          }}
                          className="text-[#BE123C] hover:bg-[#FFF1F2]"
                        >
                          Anular
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Tab 2: Flujo por Método y Arqueo + Cierre Diario Único */}
      {tab === "arqueo" && (
        <div className="space-y-5">
          <Card
            padding="md"
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2>Cierre Diario Único por Fecha y Sede</h2>
              <p className="text-xs text-[#475569]">
                Protegido en Supabase PostgreSQL (
                <code className="font-mono">UNIQUE(closing_date, branch)</code>)
                para impedir cierres duplicados.
              </p>
            </div>
            <Button variant="primary" shape="pill" onClick={handleCloseToday}>
              Registrar Cierre de Hoy
            </Button>
          </Card>

          {closingFeedback && (
            <div
              className={cn(
                "rounded-xl border px-4 py-3 text-xs font-semibold",
                closingFeedback.ok
                  ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                  : "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
              )}
            >
              {closingFeedback.message}
            </div>
          )}

          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Método de Pago</TableHead>
                  <TableHead numeric>Operaciones</TableHead>
                  <TableHead numeric>Total USD</TableHead>
                  <TableHead numeric>Equivalente VES</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ALL_METHODS.map((method) => {
                  const stats = byMethod[method] ?? { count: 0, totalUsd: 0 };
                  return (
                    <TableRow key={method}>
                      <TableCell className="font-semibold text-[#0A0A0A]">
                        {method}
                      </TableCell>
                      <TableCell numeric>{stats.count}</TableCell>
                      <TableCell numeric>
                        {formatCurrency(stats.totalUsd)}
                      </TableCell>
                      <TableCell numeric className="text-[#475569]">
                        {formatCurrency(stats.totalUsd * exchangeRate, "VES")}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          {cashClosings.length > 0 && (
            <div className="space-y-2.5">
              <h2>Historial de Cierres Únicos Registrados</h2>
              <TableContainer>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Fecha</TableHead>
                      <TableHead>Sede</TableHead>
                      <TableHead>Responsable</TableHead>
                      <TableHead numeric>Ventas USD</TableHead>
                      <TableHead numeric>Egresos</TableHead>
                      <TableHead numeric>Neto Cierre</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cashClosings.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-mono text-xs font-semibold">
                          {c.closingDate}
                        </TableCell>
                        <TableCell className="text-xs font-medium">
                          {c.branch}
                        </TableCell>
                        <TableCell className="text-xs text-[#475569]">
                          {c.closedBy}
                        </TableCell>
                        <TableCell numeric>
                          {formatCurrency(c.salesUsd)}
                        </TableCell>
                        <TableCell numeric className="text-[#BE123C]">
                          -{formatCurrency(c.expensesUsd)}
                        </TableCell>
                        <TableCell
                          numeric
                          className="text-[#047857] font-semibold"
                        >
                          {formatCurrency(c.netUsd)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Ingresos y Egresos */}
      {tab === "movimientos" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <Card padding="lg" className="lg:col-span-5 space-y-4">
            <h2>Registrar Movimiento de Caja</h2>
            <form onSubmit={handleAddMovement} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                {(["Ingreso", "Egreso"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setMovType(t)}
                    className={cn(
                      "rounded-xl border py-2 text-xs font-semibold transition-colors",
                      movType === t
                        ? t === "Ingreso"
                          ? "border-[#047857] bg-[#ECFDF5] text-[#047857]"
                          : "border-[#BE123C] bg-[#FFF1F2] text-[#BE123C]"
                        : "border-[#E2E8F0] bg-white text-[#475569]"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="space-y-1">
                <label className="field-label block">Concepto *</label>
                <input
                  type="text"
                  required
                  value={movConcept}
                  onChange={(e) => setMovConcept(e.target.value)}
                  placeholder="Ej. Retiro a bóveda, flete, insumos de taller..."
                  className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="field-label block">Método</label>
                  <select
                    value={movMethod}
                    onChange={(e) =>
                      setMovMethod(e.target.value as PaymentMethod)
                    }
                    className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                  >
                    {ALL_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="field-label block">Monto USD *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={movAmount}
                    onChange={(e) => setMovAmount(e.target.value)}
                    placeholder="25.00"
                    className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-3 text-right font-mono text-sm font-semibold text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" shape="pill" fullWidth>
                <Plus className="h-4 w-4" />
                Registrar {movType}
              </Button>
            </form>
          </Card>

          <div className="lg:col-span-7 min-w-0">
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Hora</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Concepto</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead numeric>Monto USD</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cashMovements.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell className="font-mono text-xs text-[#475569]">
                        {m.time}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={m.type === "Ingreso" ? "success" : "danger"}
                        >
                          {m.type === "Ingreso" ? (
                            <ArrowDownLeft className="h-3 w-3 inline mr-0.5" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3 inline mr-0.5" />
                          )}
                          {m.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs font-medium text-[#0A0A0A]">
                        {m.concept}
                      </TableCell>
                      <TableCell className="text-xs text-[#475569]">
                        {m.method}
                      </TableCell>
                      <TableCell numeric>
                        {m.type === "Egreso" ? "-" : "+"}
                        {formatCurrency(m.amountUsd)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </div>
        </div>
      )}
      {/* Modal de Devolución / Anulación controlada */}
      {voidingSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0A0A0A]">
                Anular / Devolver {voidingSale.invoice}
              </h2>
              <button
                type="button"
                onClick={() => setVoidingSale(null)}
                className="text-[#94A3B8] hover:text-[#0A0A0A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#475569]">
              Cliente: <strong>{voidingSale.customer}</strong> · Monto:{" "}
              <span className="font-mono font-bold text-[#0A0A0A]">
                {formatCurrency(voidingSale.totalUsd)}
              </span>
              . Se registrará el reverso automático en los movimientos de caja.
            </p>
            <div className="space-y-1.5">
              <label className="field-label block">
                Motivo de Devolución / Anulación *
              </label>
              <input
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                placeholder="Ej. Cambio de equipo, error de cobro, devolución..."
                className="h-10 w-full rounded-xl border border-[#CBD5E1] px-3 text-xs text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="secondary"
                size="sm"
                shape="pill"
                onClick={() => setVoidingSale(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                size="sm"
                shape="pill"
                disabled={!voidReason.trim()}
                onClick={() => {
                  voidSale(voidingSale.id, voidReason);
                  setVoidingSale(null);
                }}
              >
                Confirmar Anulación
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
