"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Printer,
  ArrowUpRight,
} from "lucide-react";
import {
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
import { ServiceOrderStatusBadge } from "@/components/logik";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import { ServiceOrderCard } from "@/components/taller/ServiceOrderCard";
import { NewOrderModal } from "@/components/taller/NewOrderModal";
import {
  KANBAN_COLUMNS,
  getOrderQuoteTotal,
} from "@/lib/workshop-data";
import { cn, formatCurrency } from "@/lib/utils";

type ViewMode = "kanban" | "table";

export default function TallerPage() {
  const router = useRouter();
  const { orders, createOrder } = useWorkshop();
  const [viewMode, setViewMode] = React.useState<ViewMode>("kanban");
  const [query, setQuery] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);

  const filteredOrders = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.folio.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        `${o.device.brand} ${o.device.model}`.toLowerCase().includes(q) ||
        o.device.serial.toLowerCase().includes(q)
    );
  }, [orders, query]);

  const activeCount = orders.filter((o) => o.status !== "Entregado").length;
  const awaitingApprovalCount = orders.filter(
    (o) => o.status === "Esperando Aprobación"
  ).length;
  const readyCount = orders.filter(
    (o) => o.status === "Listo para Entrega"
  ).length;

  return (
    <div className="space-y-6">
      {/* Encabezado y Barra de Control */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-baseline gap-3">
          <h1>Servicio Técnico</h1>
          <span className="inline-flex items-center rounded-full border border-[#D6D6CE] bg-white px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#FF4500]">
            {activeCount} activas
          </span>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
          {/* Buscador rápido */}
          <div className="w-full sm:w-72">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Folio, cliente, modelo o S/N..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          {/* Selector segmentado: Tablero Kanban | Tabla */}
          <div
            className="inline-flex h-11 items-center rounded-xl border border-[#D6D6CE] bg-white p-1"
            role="group"
            aria-label="Modo de vista"
          >
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={cn(
                "inline-flex h-full items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all",
                viewMode === "kanban"
                  ? "bg-[#141414] text-white"
                  : "text-[#52524E] hover:text-[#141414]"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Tablero Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={cn(
                "inline-flex h-full items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all",
                viewMode === "table"
                  ? "bg-[#141414] text-white"
                  : "text-[#52524E] hover:text-[#141414]"
              )}
            >
              <List className="h-3.5 w-3.5" />
              Tabla
            </button>
          </div>

          {/* CTA + Nueva Orden */}
          <Button
            variant="primary"
            shape="pill"
            onClick={() => setModalOpen(true)}
            className="h-11 px-5"
          >
            <Plus className="h-4 w-4" />
            Nueva Orden
          </Button>
        </div>
      </div>

      {/* Franja de 4 KPIs Operativos */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card padding="md" className="flex flex-col justify-between">
          <span className="field-label">En Taller Hoy</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#141414]">
              {activeCount}
            </span>
            <span className="font-mono text-[11px] text-[#52524E]">
              equipos
            </span>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between">
          <span className="field-label">Esperando Aprobación</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span
              className={cn(
                "font-mono text-2xl sm:text-3xl font-semibold tabular-nums",
                awaitingApprovalCount > 0 ? "text-[#B45309]" : "text-[#141414]"
              )}
            >
              {awaitingApprovalCount}
            </span>
            <span
              className={cn(
                "text-[11px] font-semibold",
                awaitingApprovalCount > 0 ? "text-[#B45309]" : "text-[#8A8A84]"
              )}
            >
              {awaitingApprovalCount > 0 ? "requiere seguimiento" : "al día"}
            </span>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between">
          <span className="field-label">Listos para Entrega</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#047857]">
              {readyCount}
            </span>
            <span className="text-[11px] font-semibold text-[#047857]">
              en mostrador
            </span>
          </div>
        </Card>

        <Card padding="md" className="flex flex-col justify-between">
          <span className="field-label">Tiempo Promedio</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-[#141414]">
              24h
            </span>
            <span className="font-mono text-[11px] text-[#FF4500]">
              SLA OK
            </span>
          </div>
        </Card>
      </div>

      {/* Vista Kanban (5 Columnas) */}
      {viewMode === "kanban" ? (
        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1120px] grid-cols-5 gap-3.5">
            {KANBAN_COLUMNS.map((columnStatus) => {
              const colOrders = filteredOrders.filter(
                (o) =>
                  o.status === columnStatus ||
                  (columnStatus === "En Reparación" &&
                    o.status === "Control de Calidad")
              );

              return (
                <div
                  key={columnStatus}
                  className="flex flex-col rounded-2xl bg-[#E5E5E0]/60 p-3 border border-[#D6D6CE]/70"
                >
                  <div className="mb-3 flex items-center justify-between gap-2 px-1">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#141414] truncate">
                      {columnStatus}
                    </h2>
                    <span className="rounded-full bg-white border border-[#D6D6CE] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#52524E]">
                      {colOrders.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {colOrders.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white/60 p-4 text-center text-xs text-[#8A8A84]">
                        Sin órdenes
                      </div>
                    ) : (
                      colOrders.map((order) => (
                        <ServiceOrderCard key={order.id} order={order} />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Vista Tabla */
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Folio</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Equipo / S/N</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Técnico</TableHead>
                <TableHead numeric>Presupuesto</TableHead>
                <TableHead>Ingreso</TableHead>
                <TableHead numeric>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => {
                const total = getOrderQuoteTotal(order);
                return (
                  <TableRow key={order.id}>
                    <TableCell>
                      <Link
                        href={`/taller/${order.id}`}
                        className="font-mono text-xs font-semibold tabular-nums text-[#FF4500] hover:underline"
                      >
                        {order.folio}
                      </Link>
                    </TableCell>
                    <TableCell className="font-medium text-[#141414] whitespace-nowrap">
                      {order.customer.fullName}
                    </TableCell>
                    <TableCell>
                      <p className="font-semibold text-[#141414] text-xs whitespace-nowrap">
                        {order.device.brand} {order.device.model}
                      </p>
                      <p className="font-mono text-[11px] text-[#8A8A84] tabular-nums">
                        S/N {order.device.serial}
                      </p>
                    </TableCell>
                    <TableCell>
                      <ServiceOrderStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="text-xs text-[#52524E] whitespace-nowrap">
                      {order.technician.name}
                    </TableCell>
                    <TableCell numeric>
                      {total > 0 ? (
                        formatCurrency(total)
                      ) : (
                        <span className="text-xs text-[#8A8A84] font-sans font-normal">
                          Sin cotizar
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#52524E] whitespace-nowrap tabular-nums">
                      {order.elapsedLabel}
                    </TableCell>
                    <TableCell numeric>
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Link href={`/taller/${order.id}`}>
                          <Button variant="secondary" size="sm">
                            Ver ficha
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Link href={`/taller/${order.id}?print=intake`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            title="Imprimir orden"
                          >
                            <Printer className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Modal Nueva Orden */}
      <NewOrderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={(payload) => {
          const created = createOrder(payload);
          router.push(`/taller/${created.id}`);
        }}
      />
    </div>
  );
}
