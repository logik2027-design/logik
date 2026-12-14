"use client";

import * as React from "react";
import { Activity, Download, Search, ShieldCheck } from "lucide-react";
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
import { downloadCsv } from "@/components/store/StoreProvider";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

interface AuditLogRow {
  id: string;
  actorName: string;
  actorEmail?: string;
  module: string;
  action: string;
  entityRef: string;
  severity: "INFO" | "WARN" | "CRITICAL";
  beforeVal?: string;
  afterVal?: string;
  branch: string;
  createdAt: string;
}

const MODULES = [
  "Todos",
  "POS",
  "Caja",
  "Tasas",
  "Inventario",
  "Taller",
  "Contabilidad",
] as const;

export default function AuditoriaPage() {
  const [logs, setLogs] = React.useState<AuditLogRow[]>([]);
  const [moduleFilter, setModuleFilter] = React.useState<string>("Todos");
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    if (!supabase) return;
    void supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)
      .then(({ data }) => {
        if (!data) return;
        setLogs(
          data.map((r) => ({
            id: String(r.id),
            actorName: String(r.actor_name),
            actorEmail: r.actor_email ? String(r.actor_email) : undefined,
            module: String(r.module),
            action: String(r.action),
            entityRef: String(r.entity_ref),
            severity: r.severity as AuditLogRow["severity"],
            beforeVal: r.before_val ? String(r.before_val) : undefined,
            afterVal: r.after_val ? String(r.after_val) : undefined,
            branch: String(r.branch ?? "Sede Principal"),
            createdAt: new Date(r.created_at).toLocaleString("es-VE"),
          }))
        );
      });
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((l) => {
      const okMod = moduleFilter === "Todos" || l.module === moduleFilter;
      const okQ =
        !q ||
        l.actorName.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.entityRef.toLowerCase().includes(q) ||
        (l.afterVal && l.afterVal.toLowerCase().includes(q));
      return okMod && okQ;
    });
  }, [logs, moduleFilter, query]);

  const criticalCount = logs.filter((l) => l.severity === "CRITICAL").length;
  const warnCount = logs.filter((l) => l.severity === "WARN").length;

  const handleExport = () => {
    downloadCsv(
      "motor-auditoria-logik.csv",
      [
        "Fecha",
        "Actor",
        "Módulo",
        "Acción",
        "Referencia",
        "Severidad",
        "Antes",
        "Después",
        "Sede",
      ],
      filtered.map((l) => [
        l.createdAt,
        l.actorName,
        l.module,
        l.action,
        l.entityRef,
        l.severity,
        l.beforeVal ?? "",
        l.afterVal ?? "",
        l.branch,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Motor de Auditoría · LogiK</h1>
          <p className="mt-1 text-sm text-[#4B5550]">
            Registro inmutable (solo lectura / inserción en PostgreSQL) de
            cambios de tasas, anulaciones, trade-ins, cierres diarios y stock.
          </p>
        </div>
        <Button variant="primary" size="sm" shape="pill" onClick={handleExport}>
          <Download className="h-3.5 w-3.5" />
          Exportar Logs CSV
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Eventos Registrados</span>
            <Activity className="h-4 w-4 text-[#2D5A00]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#090D0B]">
            {logs.length}
          </p>
          <p className="mt-1 text-xs text-[#4B5550]">
            Trazabilidad inmutable RLS (sin DELETE/UPDATE)
          </p>
        </Card>
        <Card padding="md">
          <span className="field-label">Eventos Críticos / Alertas</span>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#BE123C]">
            {criticalCount} críticos · {warnCount} advert.
          </p>
          <p className="mt-1 text-xs text-[#4B5550]">
            Anulaciones, cambios de precios y alertas fiscales
          </p>
        </Card>
        <Card padding="md">
          <div className="flex items-center justify-between">
            <span className="field-label">Integridad de Bitácora</span>
            <ShieldCheck className="h-4 w-4 text-[#047857]" />
          </div>
          <p className="mt-2 font-mono text-lg font-bold text-[#047857]">
            APPEND-ONLY ✓
          </p>
          <p className="mt-1 text-xs text-[#4B5550]">
            Protegido por política RLS en Supabase
          </p>
        </Card>
      </div>

      {/* Filtros + Búsqueda */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap rounded-xl border border-[#DCE1DD] bg-white p-1">
          {MODULES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModuleFilter(m)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                moduleFilter === m
                  ? "bg-[#090D0B] text-white"
                  : "text-[#4B5550] hover:text-[#090D0B]"
              )}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#828D87]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar actor, folio, S/N..."
            className="h-9 w-full rounded-xl border border-[#DCE1DD] bg-white pl-8 pr-3 text-xs focus:border-[#B6FF00] focus:outline-none"
          />
        </div>
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha / Hora</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Módulo / Ref</TableHead>
              <TableHead>Acción</TableHead>
              <TableHead>Antes → Después</TableHead>
              <TableHead align="right">Severidad</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                  {row.createdAt}
                </TableCell>
                <TableCell>
                  <p className="text-xs font-semibold text-[#090D0B]">
                    {row.actorName}
                  </p>
                  <p className="font-mono text-[10px] text-[#64748B]">
                    {row.branch}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge variant="neutral" dot={false}>
                    {row.module}
                  </Badge>
                  <p className="mt-0.5 font-mono text-[10.5px] font-bold text-[#2D5A00]">
                    {row.entityRef}
                  </p>
                </TableCell>
                <TableCell className="text-xs font-semibold text-[#090D0B]">
                  {row.action}
                </TableCell>
                <TableCell className="font-mono text-[10.5px] text-[#4B5550] max-w-[260px]">
                  <span className="line-through opacity-70">
                    {row.beforeVal || "—"}
                  </span>{" "}
                  → <strong className="text-[#090D0B]">{row.afterVal || "—"}</strong>
                </TableCell>
                <TableCell align="right">
                  <Badge
                    variant={
                      row.severity === "CRITICAL"
                        ? "danger"
                        : row.severity === "WARN"
                          ? "warning"
                          : "success"
                    }
                  >
                    {row.severity}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
