"use client";

import * as React from "react";
import { Download, Landmark, Plus, RefreshCw } from "lucide-react";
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
import { cn, formatCurrency } from "@/lib/utils";

interface AccountingRow {
  id: string;
  entryNumber: string;
  entryDate: string;
  reference: string;
  accountCode: string;
  accountName: string;
  description: string;
  debitUsd: number;
  creditUsd: number;
  entryType: "VENTA" | "TRADE_IN" | "TESORERIA" | "CASHEA" | "NOMINA" | "AJUSTE";
}

export default function ContabilidadPage() {
  const { sales, cashMovements, exchangeRate } = useStore();
  const [entries, setEntries] = React.useState<AccountingRow[]>([]);
  const [filterType, setFilterType] = React.useState<string>("TODOS");
  const [loading, setLoading] = React.useState(true);

  // Nuevo asiento manual de Tesorería / Trade-in / Ajuste
  const [entryType, setEntryType] =
    React.useState<AccountingRow["entryType"]>("TESORERIA");
  const [reference, setReference] = React.useState("");
  const [debitAccount, setDebitAccount] = React.useState(
    "1.1.04 · Inventario Trade-in (Parte de Pago)"
  );
  const [creditAccount, setCreditAccount] = React.useState(
    "1.1.01 · Caja Divisas USD"
  );
  const [description, setDescription] = React.useState("");
  const [amountUsd, setAmountUsd] = React.useState("");

  const loadEntries = React.useCallback(async () => {
    setLoading(true);
    try {
      if (!supabase) return;
      const { data } = await supabase
        .from("accounting_entries")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) {
        setEntries(
          data.map((r) => ({
            id: String(r.id),
            entryNumber: String(r.entry_number),
            entryDate: String(r.entry_date),
            reference: String(r.reference),
            accountCode: String(r.account_code),
            accountName: String(r.account_name),
            description: String(r.description),
            debitUsd: Number(r.debit_usd ?? 0),
            creditUsd: Number(r.credit_usd ?? 0),
            entryType: r.entry_type as AccountingRow["entryType"],
          }))
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void loadEntries();
  }, [loadEntries]);

  const handleAddDoubleEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amountUsd);
    if (!description.trim() || Number.isNaN(amt) || amt <= 0) return;

    const now = Date.now();
    const entryNumber = `AS-2026-${String(now).slice(-4)}`;
    const today = new Date().toISOString().slice(0, 10);
    const ref = reference.trim() || entryNumber;
    const [dCode, dName] = debitAccount.split(" · ");
    const [cCode, cName] = creditAccount.split(" · ");

    const pair: AccountingRow[] = [
      {
        id: `ae-d-${now}`,
        entryNumber,
        entryDate: today,
        reference: ref,
        accountCode: dCode,
        accountName: dName,
        description: description.trim(),
        debitUsd: amt,
        creditUsd: 0,
        entryType,
      },
      {
        id: `ae-c-${now}`,
        entryNumber,
        entryDate: today,
        reference: ref,
        accountCode: cCode,
        accountName: cName,
        description: description.trim(),
        debitUsd: 0,
        creditUsd: amt,
        entryType,
      },
    ];

    setEntries((prev) => [...pair, ...prev]);
    setReference("");
    setDescription("");
    setAmountUsd("");

    if (supabase) {
      await supabase.from("accounting_entries").insert(
        pair.map((p) => ({
          id: p.id,
          entry_number: p.entryNumber,
          entry_date: p.entryDate,
          reference: p.reference,
          account_code: p.accountCode,
          account_name: p.accountName,
          description: p.description,
          debit_usd: p.debitUsd,
          credit_usd: p.creditUsd,
          entry_type: p.entryType,
        }))
      );
    }
  };

  const filtered =
    filterType === "TODOS"
      ? entries
      : entries.filter((e) => e.entryType === filterType);

  const totalDebit = entries.reduce((s, e) => s + e.debitUsd, 0);
  const totalCredit = entries.reduce((s, e) => s + e.creditUsd, 0);
  const tradeInAssetUsd = entries
    .filter((e) => e.accountCode === "1.1.04")
    .reduce((s, e) => s + e.debitUsd - e.creditUsd, 0);

  const liveTreasuryUsd =
    sales
      .filter((s) => s.status !== "Anulado")
      .reduce((sum, s) => sum + s.totalUsd, 0) -
    cashMovements
      .filter((m) => m.type === "Egreso")
      .reduce((sum, m) => sum + m.amountUsd, 0);

  const handleExportCsv = () => {
    downloadCsv(
      "libro-diario-logik.csv",
      [
        "Asiento",
        "Fecha",
        "Tipo",
        "Referencia",
        "Cuenta",
        "Descripción",
        "Débito USD",
        "Crédito USD",
      ],
      filtered.map((e) => [
        e.entryNumber,
        e.entryDate,
        e.entryType,
        e.reference,
        `${e.accountCode} ${e.accountName}`,
        e.description,
        e.debitUsd.toFixed(2),
        e.creditUsd.toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Contabilidad y Tesorería · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Libro Diario por partida doble, tesorería multi-moneda y registro
            contable de equipos recibidos como Parte de Pago (Trade-in).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            shape="pill"
            onClick={() => void loadEntries()}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Actualizar
          </Button>
          <Button
            variant="primary"
            size="sm"
            shape="pill"
            onClick={handleExportCsv}
          >
            <Download className="h-3.5 w-3.5" />
            Exportar Libro CSV
          </Button>
        </div>
      </div>

      {/* 4 KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="md">
          <span className="field-label">Tesorería Operativa Neta</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#090D0B]">
            {formatCurrency(Math.max(0, liveTreasuryUsd))}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            {formatCurrency(Math.max(0, liveTreasuryUsd) * exchangeRate, "VES")}
          </p>
        </Card>

        <Card padding="md">
          <span className="field-label">Activo Trade-in (Cuenta 1.1.04)</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#0047FF]">
            {formatCurrency(Math.max(0, tradeInAssetUsd))}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Equipos recibidos como parte de pago
          </p>
        </Card>

        <Card padding="md">
          <span className="field-label">Total Débitos / Créditos</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#090D0B]">
            {formatCurrency(totalDebit)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            Créditos: {formatCurrency(totalCredit)}
          </p>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Cuadre Partida Doble</span>
            <Landmark className="h-4 w-4 text-[#0047FF]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#047857]">
            {Math.abs(totalDebit - totalCredit) < 0.01 ? "$0.00 OK" : "Revisar"}
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            {entries.length} líneas contables registradas
          </p>
        </Card>
      </div>

      {/* Formulario Asiento Partida Doble */}
      <Card padding="lg" className="space-y-4">
        <h2>Registrar Asiento Contable (Partida Doble)</h2>
        <form
          onSubmit={(e) => void handleAddDoubleEntry(e)}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end"
        >
          <div className="space-y-1">
            <label className="field-label block">Tipo</label>
            <select
              value={entryType}
              onChange={(e) =>
                setEntryType(e.target.value as AccountingRow["entryType"])
              }
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold"
            >
              <option value="TRADE_IN">Trade-in (Parte de Pago)</option>
              <option value="TESORERIA">Tesorería / Banco</option>
              <option value="VENTA">Venta</option>
              <option value="CASHEA">Cashea</option>
              <option value="NOMINA">Nómina</option>
              <option value="AJUSTE">Ajuste / Activo Fijo</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="field-label block">Cuenta Débito</label>
            <select
              value={debitAccount}
              onChange={(e) => setDebitAccount(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs"
            >
              <option>1.1.04 · Inventario Trade-in (Parte de Pago)</option>
              <option>1.1.01 · Caja Divisas USD</option>
              <option>1.1.02 · Bancos Nacionales Bs</option>
              <option>1.1.06 · CxC Plataforma Cashea</option>
              <option>1.2.01 · Activos Fijos Laboratorio</option>
              <option>5.1.02 · Gastos de Nómina</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="field-label block">Cuenta Crédito</label>
            <select
              value={creditAccount}
              onChange={(e) => setCreditAccount(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs"
            >
              <option>1.1.01 · Caja Divisas USD</option>
              <option>1.1.02 · Bancos Nacionales Bs</option>
              <option>4.1.01 · Ingresos por Ventas Refurbished</option>
              <option>2.1.01 · Cuentas por Pagar Proveedores</option>
              <option>1.1.04 · Inventario Trade-in (Parte de Pago)</option>
            </select>
          </div>

          <Input
            label="Referencia / Folio"
            placeholder="FAC-004899"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />

          <Input
            label="Concepto / S/N *"
            placeholder="Descripción del asiento..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />

          <div className="flex gap-2 items-end">
            <Input
              label="Monto USD *"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amountUsd}
              onChange={(e) => setAmountUsd(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" shape="rounded">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>

      {/* Filtros + Tabla Libro Diario */}
      <div className="space-y-3">
        <div className="inline-flex flex-wrap rounded-xl border border-[#E2E8F0] bg-white p-1">
          {(
            [
              "TODOS",
              "VENTA",
              "TRADE_IN",
              "CASHEA",
              "TESORERIA",
              "NOMINA",
            ] as const
          ).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                filterType === t
                  ? "bg-[#090D0B] text-white"
                  : "text-[#475569] hover:text-[#090D0B]"
              )}
            >
              {t}
            </button>
          ))}
        </div>

        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Asiento / Fecha</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cuenta Contable</TableHead>
                <TableHead>Referencia y Concepto</TableHead>
                <TableHead numeric>Débito USD</TableHead>
                <TableHead numeric>Crédito USD</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>
                    <p className="font-mono text-xs font-bold text-[#0047FF]">
                      {row.entryNumber}
                    </p>
                    <p className="font-mono text-[10px] text-[#64748B]">
                      {row.entryDate}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.entryType === "TRADE_IN"
                          ? "brand"
                          : row.entryType === "CASHEA"
                            ? "warning"
                            : "neutral"
                      }
                      dot={false}
                    >
                      {row.entryType}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="font-mono text-xs font-semibold text-[#090D0B]">
                      {row.accountCode}
                    </span>{" "}
                    <span className="text-xs text-[#475569]">
                      {row.accountName}
                    </span>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs font-semibold text-[#090D0B]">
                      {row.description}
                    </p>
                    <p className="font-mono text-[10px] text-[#64748B]">
                      Ref: {row.reference}
                    </p>
                  </TableCell>
                  <TableCell numeric className="font-mono font-semibold">
                    {row.debitUsd > 0 ? formatCurrency(row.debitUsd) : "—"}
                  </TableCell>
                  <TableCell numeric className="font-mono font-semibold">
                    {row.creditUsd > 0 ? formatCurrency(row.creditUsd) : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>
    </div>
  );
}
