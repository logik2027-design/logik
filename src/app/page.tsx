"use client";

import Link from "next/link";
import {
  ShoppingCart,
  Wrench,
  Printer,
  Wallet,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import {
  EXCHANGE_RATE_VES,
  getSaleStatusVariant,
} from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export default function DashboardPage() {
  const { orders } = useWorkshop();
  const { products, sales } = useStore();

  const totalSalesToday = sales
    .filter((s) => s.status !== "Anulado")
    .reduce((sum, s) => sum + s.totalUsd, 0);
  const activeWorkshopOrders = orders.filter((o) => o.status !== "Entregado");
  const awaitingApproval = orders.filter(
    (o) => o.status === "Esperando Aprobación"
  ).length;
  const readyForPickup = orders.filter(
    (o) => o.status === "Listo para Entrega"
  ).length;
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1>Resumen Operativo · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Control unificado de Servicio Técnico, ventas de equipos certificados
            e inventario.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/print-center">
            <Button variant="secondary" shape="pill">
              <Printer className="h-4 w-4" />
              Print Center
            </Button>
          </Link>
          <Link href="/taller">
            <Button variant="dark" shape="pill">
              <Wrench className="h-4 w-4" />
              Ir al Taller
            </Button>
          </Link>
          <Link href="/pos">
            <Button variant="primary" shape="pill">
              <ShoppingCart className="h-4 w-4" />
              Abrir POS
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="md">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">Ventas del Día</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF2FF] text-[#0052FF]">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-amount mt-3">{formatCurrency(totalSalesToday)}</p>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-[#475569]">
              {formatCurrency(totalSalesToday * EXCHANGE_RATE_VES, "VES")}
            </span>
            <Badge variant="success" dot={false}>
              +14.2%
            </Badge>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">En Taller Activos</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F1F5F9] text-[#0A0A0A]">
              <Wrench className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-amount mt-3">{activeWorkshopOrders.length}</p>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#475569] inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#B45309]" />
              {awaitingApproval} por aprobar
            </span>
            <span className="font-mono text-[#0052FF] font-semibold">
              SLA 24h
            </span>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">Listos para Entrega</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#047857]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-amount mt-3">{readyForPickup}</p>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#475569]">
            <span>Equipos probados en lab</span>
            <Link
              href="/taller"
              className="font-semibold text-[#0052FF] hover:underline"
            >
              Ver taller
            </Link>
          </div>
        </Card>

        <Card padding="md">
          <div className="flex items-center justify-between gap-2">
            <span className="field-label">Alertas de Stock</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFFBEB] text-[#B45309]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="kpi-amount mt-3">{lowStockCount}</p>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            <span className="text-[#475569]">Requieren reposición</span>
            <Badge variant="warning">Revisar</Badge>
          </div>
        </Card>
      </div>

      {/* Main Grid: Active Workshop Orders + Recent Sales */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Live Workshop Queue (5 cols) */}
        <Card padding="lg" className="xl:col-span-5 flex flex-col justify-between">
          <div>
            <CardHeader className="px-0 pt-0">
              <div>
                <CardTitle>Servicio Técnico en Curso</CardTitle>
                <CardDescription>
                  Órdenes sincronizadas en tiempo real con el laboratorio.
                </CardDescription>
              </div>
              <Link href="/taller">
                <Button variant="ghost" size="sm">
                  Tablero
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </CardHeader>

            <CardContent className="space-y-2.5">
              {activeWorkshopOrders.slice(0, 4).map((order) => (
                <Link
                  key={order.id}
                  href={`/taller/${order.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-3 transition-colors hover:border-[#0052FF]/40 hover:bg-white"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#0052FF]">
                        {order.folio}
                      </span>
                      <span className="text-xs text-[#94A3B8]">
                        · {order.elapsedLabel}
                      </span>
                    </div>
                    <p className="truncate text-sm font-semibold text-[#0A0A0A] mt-0.5">
                      {order.device.brand} {order.device.model}
                    </p>
                    <p className="truncate text-xs text-[#475569]">
                      {order.customer.fullName}
                    </p>
                  </div>
                  <ServiceOrderStatusBadge status={order.status} />
                </Link>
              ))}
            </CardContent>
          </div>

          <div className="mt-5 pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
            <Link href="/seguimiento/LGK-ST-0148" target="_blank">
              <Button variant="ghost" size="sm">
                Demo Seguimiento Cliente
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/taller">
              <Button variant="secondary" size="sm" shape="pill">
                Abrir Taller
              </Button>
            </Link>
          </div>
        </Card>

        {/* Recent Sales (7 cols) */}
        <div className="space-y-3 xl:col-span-7 min-w-0">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2>Últimas Ventas y Caja</h2>
              <p className="text-xs text-[#475569]">
                Movimientos recientes de mostrador y pagos digitales.
              </p>
            </div>
            <Link href="/ventas">
              <Button variant="ghost" size="sm">
                Ver todas
              </Button>
            </Link>
          </div>

          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Factura</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead numeric>Total USD</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sales.slice(0, 5).map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>
                      <div className="font-mono text-xs font-semibold text-[#0A0A0A] tabular-nums">
                        {sale.invoice}
                      </div>
                      <div className="text-xs text-[#94A3B8]">{sale.date}</div>
                    </TableCell>
                    <TableCell className="font-medium max-w-[180px] truncate">
                      {sale.customer}
                    </TableCell>
                    <TableCell className="text-xs text-[#475569] whitespace-nowrap">
                      {sale.paymentMethod}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getSaleStatusVariant(sale.status)}>
                        {sale.status}
                      </Badge>
                    </TableCell>
                    <TableCell numeric>{formatCurrency(sale.totalUsd)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      </div>
    </div>
  );
}
