"use client";

import * as React from "react";
import { CheckCircle2, Download, Scale } from "lucide-react";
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
import { supabase } from "@/lib/supabase";
import { cn, formatCurrency } from "@/lib/utils";

interface ReconciledRecord {
  invoice: string;
  bankReference: string;
  status: "PENDIENTE" | "CONCILIADO" | "DIFERENCIA";
}

const BANK_CHANNELS = [
  "Todos",
  "Zelle",
  "Pago Móvil",
  "Punto de Venta",
  "Transferencia",
  "Cashea",
] as const;

export default function ConciliacionBancariaPage() {
  const { sales, exchangeRate } = useStore();
  const [channelFilter, setChannelFilter] = React.useState<string>("Todos");
  const [reconciledMap, setReconciledMap] = React.useState<
    Record<string, ReconciledRecord>
  >({});
  const [refDrafts, setRefDrafts] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (!supabase) return;
    void supabase
      .from("bank_reconciliations")
      .select("invoice, bank_reference, status")
      .then(({ data }) => {
        if (!data) return;
        const map: Record<string, ReconciledRecord> = {};
        data.forEach((r) => {
          map[String(r.invoice)] = {
            invoice: String(r.invoice),
            bankReference: String(r.bank_reference),
            status: r.status as ReconciledRecord["status"],
          };
        });
        setReconciledMap(map);
      });
  }, []);

  const bankableSales = React.useMemo(() => {
    return sales
      .filter((s) => s.status !== "Anulado" && s.paymentMethod !== "Efectivo USD")
      .filter((s) => {
        if (channelFilter === "Todos") return true;
        if (s.paymentMethod === channelFilter) return true;
        return Boolean(
          s.paymentSplits?.some((sp) => sp.method === channelFilter)
        );
      });
  }, [sales, channelFilter]);

  const handleMarkReconciled = async (
    saleId: string,
    invoice: string,
    channel: string,
    amountUsd: number
  ) => {
    const bankRef =
      refDrafts[invoice]?.trim() || `REF-${String(Date.now()).slice(-6)}`;
    const record: ReconciledRecord = {
      invoice,
      bankReference: bankRef,
      status: "CONCILIADO",
    };

    setReconciledMap((prev) => ({ ...prev, [invoice]: record }));

    if (supabase) {
      await supabase.from("bank_reconciliations").upsert(
        {
          id: `rec-${invoice}`,
          sale_id: saleId,
          invoice,
          channel,
          bank_reference: bankRef,
          amount_usd: amountUsd,
          amount_ves: Number((amountUsd * exchangeRate).toFixed(2)),
          status: "CONCILIADO",
          reconciled_at: new Date().toISOString(),
        },
        { onConflict: "invoice" }
      );
    }
  };

  const reconciledCount = bankableSales.filter(
    (s) => reconciledMap[s.invoice]?.status === "CONCILIADO"
  ).length;
  const reconciledUsd = bankableSales
    .filter((s) => reconciledMap[s.invoice]?.status === "CONCILIADO")
    .reduce((sum, s) => sum + s.totalUsd, 0);
  const pendingUsd = bankableSales
    .filter((s) => reconciledMap[s.invoice]?.status !== "CONCILIADO")
    .reduce((sum, s) => sum + s.totalUsd, 0);

  const handleExport = () => {
    downloadCsv(
      "conciliacion-bancaria-logik.csv",
      [
        "Factura",
        "Cliente",
        "Canal",
        "Monto USD",
        "Equiv VES",
        "Referencia Bancaria",
        "Estado",
      ],
      bankableSales.map((s) => {
        const rec = reconciledMap[s.invoice];
        return [
          s.invoice,
          s.customer,
          s.paymentMethod,
          s.totalUsd.toFixed(2),
          (s.totalUsd * exchangeRate).toFixed(2),
          rec?.bankReference ?? "",
          rec?.status ?? "PENDIENTE",
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Conciliación Bancaria · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Cruce sin duplicados de Zelle, Pago Móvil, Punto de Venta,
            Transferencias y liquidaciones Cashea contra extracto bancario.
          </p>
        </div>
        <Button variant="primary" size="sm" shape="pill" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" />
          Exportar Conciliación CSV
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <span className="field-label">Conciliado en Banco</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#047857]">
            {formatCurrency(reconciledUsd)}
          </p>
          <p className="mt-1 font-mono text-xs text-[#475569]">
            {reconciledCount} de {bankableSales.length} operaciones cruzadas
          </p>
        </Card>
        <Card padding="md">
          <span className="field-label">Pendiente por Conciliar</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
            {formatCurrency(pendingUsd)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#475569]">
            {formatCurrency(pendingUsd * exchangeRate, "VES")} a BCV
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Protección Duplicados</span>
            <Scale className="h-4 w-4 text-[#0052FF]" />
          </div>
          <p className="mt-2 font-mono text-lg font-bold text-[#0A0A0A]">
            UNIQUE(invoice)
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Garantía PostgreSQL contra doble conciliación
          </p>
        </Card>
      </div>

      {/* Filtro por canal */}
      <div className="inline-flex flex-wrap rounded-xl border border-[#E2E8F0] bg-white p-1">
        {BANK_CHANNELS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setChannelFilter(ch)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
              channelFilter === ch
                ? "bg-[#0A0A0A] text-white"
                : "text-[#475569] hover:text-[#0A0A0A]"
            )}
          >
            {ch}
          </button>
        ))}
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Factura</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Canal</TableHead>
              <TableHead numeric>Monto USD / Bs.</TableHead>
              <TableHead>Referencia Bancaria</TableHead>
              <TableHead align="right">Estado / Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bankableSales.map((s) => {
              const rec = reconciledMap[s.invoice];
              const isDone = rec?.status === "CONCILIADO";
              return (
                <TableRow key={s.id}>
                  <TableCell className="font-mono text-xs font-bold text-[#0052FF]">
                    {s.invoice}
                  </TableCell>
                  <TableCell className="font-semibold text-[#0A0A0A]">
                    {s.customer}
                  </TableCell>
                  <TableCell className="text-xs text-[#475569]">
                    {s.paymentMethod}
                  </TableCell>
                  <TableCell numeric>
                    <p className="font-mono text-xs font-bold tabular-nums text-[#0A0A0A]">
                      {formatCurrency(s.totalUsd)}
                    </p>
                    <p className="font-mono text-[10px] tabular-nums text-[#64748B]">
                      {formatCurrency(s.totalUsd * exchangeRate, "VES")}
                    </p>
                  </TableCell>
                  <TableCell>
                    {isDone ? (
                      <span className="font-mono text-xs font-semibold text-[#0A0A0A]">
                        {rec.bankReference}
                      </span>
                    ) : (
                      <input
                        placeholder="N° Ref. Banco / Zelle / Cashea"
                        value={refDrafts[s.invoice] ?? ""}
                        onChange={(e) =>
                          setRefDrafts((prev) => ({
                            ...prev,
                            [s.invoice]: e.target.value,
                          }))
                        }
                        className="h-8 w-44 rounded-lg border border-[#CBD5E1] px-2 font-mono text-xs"
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    {isDone ? (
                      <Badge variant="success">Conciliado ✓</Badge>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() =>
                          void handleMarkReconciled(
                            s.id,
                            s.invoice,
                            s.paymentMethod,
                            s.totalUsd
                          )
                        }
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#0052FF]" />
                        Conciliar
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
