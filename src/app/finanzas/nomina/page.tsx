"use client";

import * as React from "react";
import { BadgeDollarSign, CheckCircle2, Download } from "lucide-react";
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
import { formatCurrency } from "@/lib/utils";

interface StaffPayrollRow {
  id: string;
  fullName: string;
  idNumber: string;
  roleTitle: string;
  department: string;
  hasSystemAccess: boolean;
  baseSalaryUsd: number;
  commissionRatePct: number;
}

export default function NominaPage() {
  const { sales, exchangeRate } = useStore();
  const [staff, setStaff] = React.useState<StaffPayrollRow[]>([]);
  const [periodLabel, setPeriodLabel] = React.useState("Quincena 1 · Dic 2026");
  const [deductionsMap, setDeductionsMap] = React.useState<
    Record<string, number>
  >({});
  const [paidIds, setPaidIds] = React.useState<Record<string, boolean>>({});
  const [toast, setToast] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!supabase) return;
    void supabase
      .from("staff_members")
      .select("*")
      .eq("active", true)
      .order("has_system_access", { ascending: false })
      .then(({ data }) => {
        if (!data) return;
        setStaff(
          data.map((r) => ({
            id: String(r.id),
            fullName: String(r.full_name),
            idNumber: String(r.id_number),
            roleTitle: String(r.role_title),
            department: String(r.department),
            hasSystemAccess: Boolean(r.has_system_access),
            baseSalaryUsd: Number(r.base_salary_usd ?? 0),
            commissionRatePct: Number(r.commission_rate_pct ?? 0),
          }))
        );
      });
  }, []);

  const totalSalesUsd = sales
    .filter((s) => s.status !== "Anulado")
    .reduce((sum, s) => sum + s.totalUsd, 0);

  const computedRows = staff.map((member) => {
    const quincenaBase = Number((member.baseSalaryUsd / 2).toFixed(2));
    const commissionsUsd =
      member.commissionRatePct > 0
        ? Number(((totalSalesUsd * member.commissionRatePct) / 100).toFixed(2))
        : 0;
    const deductionsUsd = deductionsMap[member.id] ?? 0;
    const netUsd = Math.max(
      0,
      Number((quincenaBase + commissionsUsd - deductionsUsd).toFixed(2))
    );
    return { member, quincenaBase, commissionsUsd, deductionsUsd, netUsd };
  });

  const totalPayrollUsd = computedRows.reduce((s, r) => s + r.netUsd, 0);
  const noAccessCount = staff.filter((m) => !m.hasSystemAccess).length;

  const handlePayMember = async (row: (typeof computedRows)[number]) => {
    setPaidIds((prev) => ({ ...prev, [row.member.id]: true }));
    if (supabase) {
      await supabase.from("payroll_runs").insert({
        id: `pay-${Date.now()}-${row.member.id}`,
        period_label: periodLabel,
        staff_id: row.member.id,
        staff_name: row.member.fullName,
        base_usd: row.quincenaBase,
        commissions_usd: row.commissionsUsd,
        deductions_usd: row.deductionsUsd,
        net_usd: row.netUsd,
        status: "PAGADA",
      });
    }
    setToast(`Pago de nómina registrado para ${row.member.fullName}.`);
    window.setTimeout(() => setToast(null), 3000);
  };

  const handleExportCsv = () => {
    downloadCsv(
      "nomina-logik.csv",
      [
        "Periodo",
        "Empleado",
        "C.I.",
        "Cargo",
        "Acceso Sistema",
        "Base Quincena USD",
        "Comisiones USD",
        "Deducciones USD",
        "Neto USD",
        "Neto Bs (BCV)",
      ],
      computedRows.map((r) => [
        periodLabel,
        r.member.fullName,
        r.member.idNumber,
        r.member.roleTitle,
        r.member.hasSystemAccess ? "Con Acceso" : "Sin Acceso",
        r.quincenaBase.toFixed(2),
        r.commissionsUsd.toFixed(2),
        r.deductionsUsd.toFixed(2),
        r.netUsd.toFixed(2),
        (r.netUsd * exchangeRate).toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Nómina y Liquidaciones · LogiK</h1>
          <p className="mt-1 text-sm text-[#52524E]">
            Cálculo quincenal para personal con acceso y sin acceso al sistema,
            comisiones, deducciones y pago multi-moneda (USD / Bs. a BCV).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={periodLabel}
            onChange={(e) => setPeriodLabel(e.target.value)}
            className="h-9 rounded-xl border border-[#CBD5E1] bg-white px-3 text-xs font-semibold text-[#141414]"
          />
          <Button
            variant="primary"
            size="sm"
            shape="pill"
            onClick={handleExportCsv}
          >
            <Download className="h-3.5 w-3.5" />
            Exportar Nómina CSV
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Total Nómina ({periodLabel})</span>
            <BadgeDollarSign className="h-4 w-4 text-[#FF4500]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#141414]">
            {formatCurrency(totalPayrollUsd)}
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-[#52524E]">
            {formatCurrency(totalPayrollUsd * exchangeRate, "VES")} a BCV
          </p>
        </Card>

        <Card padding="md">
          <span className="field-label">Personal Activo en Nómina</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#FF4500]">
            {staff.length} personas
          </p>
          <p className="mt-1 text-xs text-[#52524E]">
            {staff.length - noAccessCount} con acceso ERP · {noAccessCount} sin
            acceso al sistema
          </p>
        </Card>

        <Card padding="md">
          <span className="field-label">Base Comisional del Periodo</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#047857]">
            {formatCurrency(totalSalesUsd)}
          </p>
          <p className="mt-1 text-xs text-[#52524E]">
            Ventas efectivas POS sincronizadas
          </p>
        </Card>
      </div>

      {toast && (
        <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857]">
          {toast}
        </div>
      )}

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Colaborador</TableHead>
              <TableHead>Acceso ERP</TableHead>
              <TableHead numeric>Base (Quincena)</TableHead>
              <TableHead numeric>Comisiones</TableHead>
              <TableHead numeric>Deducciones ($)</TableHead>
              <TableHead numeric>Neto a Pagar</TableHead>
              <TableHead align="right">Estado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {computedRows.map((row) => {
              const isPaid = Boolean(paidIds[row.member.id]);
              return (
                <TableRow key={row.member.id}>
                  <TableCell>
                    <p className="font-semibold text-[#141414]">
                      {row.member.fullName}
                    </p>
                    <p className="font-mono text-[10px] text-[#64748B]">
                      {row.member.idNumber} · {row.member.roleTitle}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={row.member.hasSystemAccess ? "brand" : "neutral"}
                      dot={false}
                    >
                      {row.member.hasSystemAccess
                        ? "Con Acceso"
                        : "Sin Acceso ERP"}
                    </Badge>
                  </TableCell>
                  <TableCell numeric className="font-mono tabular-nums">
                    {formatCurrency(row.quincenaBase)}
                  </TableCell>
                  <TableCell
                    numeric
                    className="font-mono tabular-nums text-[#047857]"
                  >
                    +{formatCurrency(row.commissionsUsd)}
                  </TableCell>
                  <TableCell numeric>
                    <input
                      type="number"
                      step="1"
                      min="0"
                      value={deductionsMap[row.member.id] ?? 0}
                      onChange={(e) =>
                        setDeductionsMap((prev) => ({
                          ...prev,
                          [row.member.id]: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        }))
                      }
                      className="h-8 w-20 rounded-lg border border-[#CBD5E1] px-2 text-right font-mono text-xs"
                    />
                  </TableCell>
                  <TableCell numeric>
                    <p className="font-mono text-xs font-bold tabular-nums text-[#141414]">
                      {formatCurrency(row.netUsd)}
                    </p>
                    <p className="font-mono text-[10px] tabular-nums text-[#64748B]">
                      {formatCurrency(row.netUsd * exchangeRate, "VES")}
                    </p>
                  </TableCell>
                  <TableCell align="right">
                    {isPaid ? (
                      <Badge variant="success">Pagada ✓</Badge>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => void handlePayMember(row)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#FF4500]" />
                        Registrar Pago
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
