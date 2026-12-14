"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, AlertTriangle, Wrench, Wallet, CheckCircle2 } from "lucide-react";
import { useStore } from "@/components/store/StoreProvider";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import { cn } from "@/lib/utils";

interface AlertItem {
  id: string;
  title: string;
  detail: string;
  href: string;
  tone: "danger" | "warning" | "info";
}

export function NotificationBell() {
  const { products, sales, activeBranch } = useStore();
  const { orders } = useWorkshop();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const alerts = React.useMemo<AlertItem[]>(() => {
    const list: AlertItem[] = [];

    const outOfStock = products.filter(
      (p) => p.stock === 0 && p.category !== "Servicios"
    );
    if (outOfStock.length > 0) {
      list.push({
        id: "stock-out",
        title: `${outOfStock.length} SKU sin stock (Reposición urgente)`,
        detail: outOfStock.map((p) => p.name).slice(0, 2).join(", "),
        href: "/inventario/cobertura",
        tone: "danger",
      });
    }

    const lowStock = products.filter(
      (p) => p.stock > 0 && p.stock <= p.minStock && p.category !== "Servicios"
    );
    if (lowStock.length > 0) {
      list.push({
        id: "stock-low",
        title: `${lowStock.length} productos en stock bajo`,
        detail: `Revisar cobertura fiscal y reorden Miami (${activeBranch === "Consolidada" ? "Todas las Sedes" : activeBranch}).`,
        href: "/inventario/cobertura",
        tone: "warning",
      });
    }

    const cxcSales = sales.filter(
      (s) => s.status !== "Anulado" && (s.pendingBalanceUsd ?? 0) > 0.01
    );
    if (cxcSales.length > 0) {
      const totalCxc = cxcSales.reduce(
        (sum, s) => sum + (s.pendingBalanceUsd ?? 0),
        0
      );
      list.push({
        id: "cxc-pending",
        title: `${cxcSales.length} Cuenta(s) por Cobrar (CxC) activas`,
        detail: `Saldo pendiente total: $${totalCxc.toFixed(2)} USD.`,
        href: "/reportes",
        tone: "warning",
      });
    }

    const casheaPending = sales.filter(
      (s) =>
        s.status !== "Anulado" &&
        (s.status === "Cashea" || (s.casheaFinancedUsd ?? 0) > 0)
    );
    if (casheaPending.length > 0) {
      list.push({
        id: "cashea-pending",
        title: `${casheaPending.length} liquidación(es) Cashea en seguimiento`,
        detail: "Verificar deducibles y neto por liquidar en CxC & Cashea.",
        href: "/reportes",
        tone: "info",
      });
    }

    const waitingApproval = orders.filter(
      (o) => o.status === "Esperando Aprobación"
    );
    waitingApproval.forEach((o) => {
      list.push({
        id: `taller-${o.id}`,
        title: `${o.folio} esperando aprobación`,
        detail: `${o.device.brand} ${o.device.model} · ${o.customer.fullName}`,
        href: `/taller/${o.id}`,
        tone: "warning",
      });
    });

    const readyOrders = orders.filter((o) => o.status === "Listo para Entrega");
    if (readyOrders.length > 0) {
      list.push({
        id: "taller-ready",
        title: `${readyOrders.length} equipo(s) listos para entrega`,
        detail: "Disponibles en mostrador para retiro y emisión de garantía.",
        href: "/taller",
        tone: "info",
      });
    }

    return list;
  }, [products, sales, orders, activeBranch]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notificaciones y alertas operativas"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#DCE1DD] bg-white text-[#090D0B] hover:border-[#B6FF00]/40 hover:text-[#2D5A00] transition-colors"
      >
        <Bell className="h-4 w-4" />
        {alerts.length > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#B6FF00] px-1 font-mono text-[10px] font-bold text-[#090D0B] font-bold">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 sm:w-96 rounded-2xl border border-[#DCE1DD] bg-white shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#ECEFED] px-4 py-3">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-[#090D0B]">
              Alertas Operativas · LogiK
            </span>
            <span className="font-mono text-[11px] font-semibold text-[#2D5A00]">
              {alerts.length} activas
            </span>
          </div>

          <div className="max-h-80 divide-y divide-[#ECEFED] overflow-y-auto">
            {alerts.length === 0 ? (
              <div className="p-6 text-center space-y-1.5">
                <CheckCircle2 className="mx-auto h-5 w-5 text-[#047857]" />
                <p className="text-xs font-semibold text-[#090D0B]">
                  Operación al día
                </p>
                <p className="text-[11px] text-[#4B5550]">
                  No hay alertas críticas pendientes.
                </p>
              </div>
            ) : (
              alerts.map((al) => (
                <Link
                  key={al.id}
                  href={al.href}
                  onClick={() => setOpen(false)}
                  className="flex items-start gap-3 px-4 py-3 hover:bg-[#F7F8F7] transition-colors"
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                      al.tone === "danger" && "bg-[#FFF1F2] text-[#BE123C]",
                      al.tone === "warning" && "bg-[#FFFBEB] text-[#B45309]",
                      al.tone === "info" && "bg-[#F2FFD6] text-[#2D5A00]"
                    )}
                  >
                    {al.id.startsWith("taller") ? (
                      <Wrench className="h-3.5 w-3.5" />
                    ) : al.id.startsWith("stock") ? (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    ) : (
                      <Wallet className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#090D0B]">
                      {al.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#4B5550] line-clamp-2">
                      {al.detail}
                    </p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
