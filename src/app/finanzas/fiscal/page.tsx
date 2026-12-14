"use client";

import * as React from "react";
import { Download, Plus, Receipt } from "lucide-react";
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
import { downloadCsv, useStore } from "@/components/store/StoreProvider";
import { supabase } from "@/lib/supabase";
import { formatCurrency } from "@/lib/utils";

interface RetentionRow {
  id: string;
  voucherNumber: string;
  taxType: "IVA" | "ISLR" | "IGTF";
  counterparty: string;
  rif: string;
  baseUsd: number;
  ratePct: number;
  retainedUsd: number;
  periodMonth: string;
}

export default function GestionFiscalPage() {
  const { sales, exchangeRate } = useStore();
  const [retentions, setRetentions] = React.useState<RetentionRow[]>([]);
  const [fiscalCreditUsd, setFiscalCreditUsd] = React.useState<number>(0);

  // Nueva retención
  const [voucherNumber, setVoucherNumber] = React.useState("");
  const [taxType, setTaxType] = React.useState<"IVA" | "ISLR" | "IGTF">("IVA");
  const [counterparty, setCounterparty] = React.useState("");
  const [rif, setRif] = React.useState("");
  const [baseUsd, setBaseUsd] = React.useState("");
  const [ratePct, setRatePct] = React.useState("75");

  React.useEffect(() => {
    if (!supabase) return;
    void Promise.all([
      supabase
        .from("fiscal_retentions")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("purchase_batches")
        .select("base_cost_usd, quantity, has_fiscal_credit")
        .eq("has_fiscal_credit", true),
    ]).then(([retRes, batchRes]) => {
      if (retRes.data) {
        setRetentions(
          retRes.data.map((r) => ({
            id: String(r.id),
            voucherNumber: String(r.voucher_number),
            taxType: r.tax_type as RetentionRow["taxType"],
            counterparty: String(r.counterparty),
            rif: String(r.rif),
            baseUsd: Number(r.base_usd ?? 0),
            ratePct: Number(r.rate_pct ?? 0),
            retainedUsd: Number(r.retained_usd ?? 0),
            periodMonth: String(r.period_month),
          }))
        );
      }
      if (batchRes.data) {
        const credit = batchRes.data.reduce(
          (sum, b) =>
            sum +
            Number(b.base_cost_usd ?? 0) * Number(b.quantity ?? 1) * 0.16,
          0
        );
        setFiscalCreditUsd(Number(credit.toFixed(2)));
      }
    });
  }, []);

  const effectiveSales = sales.filter((s) => s.status !== "Anulado");
  const grossSalesUsd = effectiveSales.reduce((s, r) => s + r.totalUsd, 0);
  const ivaDebitoUsd = Number((grossSalesUsd - grossSalesUsd / 1.16).toFixed(2));
  const igtfUsd = Number(
    effectiveSales
      .filter((s) => s.paymentMethod === "Efectivo USD")
      .reduce((s, r) => s + r.totalUsd * 0.03, 0)
      .toFixed(2)
  );
  const netVatPayableUsd = Math.max(
    0,
    Number((ivaDebitoUsd - fiscalCreditUsd).toFixed(2))
  );

  const handleAddRetention = async (e: React.FormEvent) => {
    e.preventDefault();
    const base = Number(baseUsd);
    const rate = Number(ratePct);
    if (!voucherNumber.trim() || !counterparty.trim() || base <= 0) return;

    const retainedUsd =
      taxType === "IVA"
        ? Number((base * 0.16 * (rate / 100)).toFixed(2))
        : Number((base * (rate / 100)).toFixed(2));

    const periodMonth = new Date().toISOString().slice(0, 7);
    const newRow: RetentionRow = {
      id: `ret-${Date.now()}`,
      voucherNumber: voucherNumber.trim(),
      taxType,
      counterparty: counterparty.trim(),
      rif: rif.trim() || "J-00000000-0",
      baseUsd: base,
      ratePct: rate,
      retainedUsd,
      periodMonth,
    };

    setRetentions((prev) => [newRow, ...prev]);
    setVoucherNumber("");
    setCounterparty("");
    setRif("");
    setBaseUsd("");

    if (supabase) {
      await supabase.from("fiscal_retentions").insert({
        id: newRow.id,
        voucher_number: newRow.voucherNumber,
        tax_type: newRow.taxType,
        counterparty: newRow.counterparty,
        rif: newRow.rif,
        base_usd: newRow.baseUsd,
        rate_pct: newRow.ratePct,
        retained_usd: newRow.retainedUsd,
        period_month: newRow.periodMonth,
      });
    }
  };

  const handleExportLibroVentas = () => {
    downloadCsv(
      "libro-ventas-fiscal-ve-logik.csv",
      [
        "Factura",
        "Fecha",
        "Cliente",
        "Método",
        "Base Imponible USD",
        "IVA 16% USD",
        "Total USD",
        "Total Bs (BCV)",
      ],
      effectiveSales.map((s) => {
        const base = s.totalUsd / 1.16;
        const iva = s.totalUsd - base;
        return [
          s.invoice,
          s.date,
          s.customer,
          s.paymentMethod,
          base.toFixed(2),
          iva.toFixed(2),
          s.totalUsd.toFixed(2),
          (s.totalUsd * exchangeRate).toFixed(2),
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Gestión Fiscal Venezuela · LogiK</h1>
          <p className="mt-1 text-sm text-[#52524E]">
            Débito/Crédito Fiscal IVA 16%, IGTF 3% en divisas, comprobantes de
            retención IVA/ISLR y exportación de Libro de Ventas (SENIAT).
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          shape="pill"
          onClick={handleExportLibroVentas}
        >
          <Download className="h-3.5 w-3.5" />
          Exportar Libro de Ventas CSV
        </Button>
      </div>

      {/* 4 KPIs Fiscales */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="md">
          <span className="field-label">Débito Fiscal IVA (16%)</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141414]">
            {formatCurrency(ivaDebitoUsd)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#52524E]">
            {formatCurrency(ivaDebitoUsd * exchangeRate, "VES")}
          </p>
        </Card>

        <Card padding="md">
          <span className="field-label">Crédito Fiscal (Compras Nac.)</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#047857]">
            {formatCurrency(fiscalCreditUsd)}
          </p>
          <p className="mt-1 text-xs text-[#52524E]">
            Calculado de lotes con factura fiscal
          </p>
        </Card>

        <Card padding="md">
          <span className="field-label">Cuota Tributaria IVA Neta</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FF4500]">
            {formatCurrency(netVatPayableUsd)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#52524E]">
            {formatCurrency(netVatPayableUsd * exchangeRate, "VES")} a BCV
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">IGTF Estimado (3% Divisas)</span>
            <Receipt className="h-4 w-4 text-[#B45309]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
            {formatCurrency(igtfUsd)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#52524E]">
            {formatCurrency(igtfUsd * exchangeRate, "VES")}
          </p>
        </Card>
      </div>

      {/* Registro de Retención IVA / ISLR */}
      <Card padding="lg" className="space-y-4">
        <h2>Registrar Comprobante de Retención (IVA / ISLR)</h2>
        <form
          onSubmit={(e) => void handleAddRetention(e)}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end"
        >
          <Input
            label="N° Comprobante *"
            placeholder="20261200000144"
            value={voucherNumber}
            onChange={(e) => setVoucherNumber(e.target.value)}
            required
          />
          <div className="space-y-1">
            <label className="field-label block">Impuesto</label>
            <select
              value={taxType}
              onChange={(e) => {
                const v = e.target.value as "IVA" | "ISLR" | "IGTF";
                setTaxType(v);
                setRatePct(v === "IVA" ? "75" : v === "ISLR" ? "2" : "3");
              }}
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold"
            >
              <option value="IVA">Retención IVA</option>
              <option value="ISLR">Retención ISLR</option>
              <option value="IGTF">IGTF 3%</option>
            </select>
          </div>
          <Input
            label="Proveedor / Cliente *"
            placeholder="Razón Social C.A."
            value={counterparty}
            onChange={(e) => setCounterparty(e.target.value)}
            required
          />
          <Input
            label="RIF"
            placeholder="J-40192837-5"
            value={rif}
            onChange={(e) => setRif(e.target.value)}
          />
          <Input
            label="Base USD *"
            type="number"
            step="0.01"
            min="0.01"
            value={baseUsd}
            onChange={(e) => setBaseUsd(e.target.value)}
            required
          />
          <div className="flex gap-2 items-end">
            <Input
              label="% Ret."
              type="number"
              step="0.1"
              value={ratePct}
              onChange={(e) => setRatePct(e.target.value)}
            />
            <Button type="submit" variant="primary" shape="rounded">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>

      {/* Tabla Comprobantes */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Comprobante</TableHead>
              <TableHead>Impuesto</TableHead>
              <TableHead>Contribuyente / RIF</TableHead>
              <TableHead>Periodo</TableHead>
              <TableHead numeric>Base USD</TableHead>
              <TableHead numeric>Retenido USD / Bs.</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {retentions.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-xs font-bold text-[#FF4500]">
                  {r.voucherNumber}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={r.taxType === "IVA" ? "brand" : "warning"}
                    dot={false}
                  >
                    {r.taxType} ({r.ratePct}%)
                  </Badge>
                </TableCell>
                <TableCell>
                  <p className="text-xs font-semibold text-[#141414]">
                    {r.counterparty}
                  </p>
                  <p className="font-mono text-[10px] text-[#64748B]">
                    {r.rif}
                  </p>
                </TableCell>
                <TableCell className="font-mono text-xs text-[#52524E]">
                  {r.periodMonth}
                </TableCell>
                <TableCell numeric className="font-mono tabular-nums">
                  {formatCurrency(r.baseUsd)}
                </TableCell>
                <TableCell numeric>
                  <p className="font-mono text-xs font-bold tabular-nums text-[#141414]">
                    {formatCurrency(r.retainedUsd)}
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-[#64748B]">
                    {formatCurrency(r.retainedUsd * exchangeRate, "VES")}
                  </p>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
