"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  MessageCircle,
  Wrench,
  ShoppingBag,
  Laptop,
  ExternalLink,
  Download,
} from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui";
import { ServiceOrderStatusBadge } from "@/components/logik";
import { downloadCsv, useStore } from "@/components/store/StoreProvider";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import { cn, formatCurrency } from "@/lib/utils";

interface UnifiedCustomer {
  key: string;
  name: string;
  idNumber: string;
  phone: string;
  email: string;
  totalSpentUsd: number;
  purchases: { invoice: string; date: string; totalUsd: number; method: string }[];
  tradeIns: {
    invoice: string;
    date: string;
    model: string;
    serial: string;
    amountUsd: number;
  }[];
  devices: { model: string; serial: string; orderId: string }[];
  workshopOrders: {
    id: string;
    folio: string;
    model: string;
    status: ReturnType<typeof useWorkshop>["orders"][number]["status"];
  }[];
}

export default function ClientesPage() {
  const { sales } = useStore();
  const { orders } = useWorkshop();
  const [query, setQuery] = React.useState("");
  const [selectedKey, setSelectedKey] = React.useState<string | null>(null);

  const customers = React.useMemo<UnifiedCustomer[]>(() => {
    const map = new Map<string, UnifiedCustomer>();

    const getOrCreate = (name: string) => {
      const key = name.trim().toLowerCase();
      let entry = map.get(key);
      if (!entry) {
        entry = {
          key,
          name: name.trim(),
          idNumber: "Por registrar",
          phone: "+58 412-555-0100",
          email: "cliente@logik.tech",
          totalSpentUsd: 0,
          purchases: [],
          tradeIns: [],
          devices: [],
          workshopOrders: [],
        };
        map.set(key, entry);
      }
      return entry;
    };

    orders.forEach((ord) => {
      const c = getOrCreate(ord.customer.fullName);
      c.idNumber = ord.customer.idNumber;
      c.phone = ord.customer.phone;
      c.email = ord.customer.email;
      c.devices.push({
        model: `${ord.device.brand} ${ord.device.model}`,
        serial: ord.device.serial,
        orderId: ord.id,
      });
      c.workshopOrders.push({
        id: ord.id,
        folio: ord.folio,
        model: `${ord.device.brand} ${ord.device.model}`,
        status: ord.status,
      });
    });

    sales.forEach((sale) => {
      const c = getOrCreate(sale.customer);
      if (sale.status !== "Anulado") {
        c.totalSpentUsd += sale.totalUsd;
      }
      c.purchases.push({
        invoice: sale.invoice,
        date: sale.date,
        totalUsd: sale.totalUsd,
        method: sale.paymentMethod,
      });
      if (sale.paymentSplits) {
        sale.paymentSplits
          .filter((sp) => sp.method === "Parte de Pago")
          .forEach((sp) => {
            c.tradeIns.push({
              invoice: sale.invoice,
              date: sale.date,
              model: sp.tradeInModel || "Equipo recibido en parte de pago",
              serial: sp.tradeInSerial || "S/N por verificar",
              amountUsd: sp.amountUsd,
            });
          });
      }
    });

    return Array.from(map.values()).sort(
      (a, b) =>
        b.totalSpentUsd +
        b.workshopOrders.length * 100 -
        (a.totalSpentUsd + a.workshopOrders.length * 100)
    );
  }, [sales, orders]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.idNumber.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.devices.some((d) => d.serial.toLowerCase().includes(q))
    );
  }, [customers, query]);

  const activeCustomer =
    filtered.find((c) => c.key === selectedKey) ?? filtered[0] ?? null;

  const handleExportCsv = () => {
    downloadCsv(
      "clientes-logik.csv",
      [
        "Cliente",
        "C.I. / RIF",
        "Teléfono",
        "Email",
        "Compras",
        "Órdenes Taller",
        "Seriales Registrados",
        "Total Gastado USD",
      ],
      filtered.map((c) => [
        c.name,
        c.idNumber,
        c.phone,
        c.email,
        c.purchases.length,
        c.workshopOrders.length,
        c.devices.map((d) => d.serial).join(" | "),
        c.totalSpentUsd.toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Clientes · LogiK</h1>
          <p className="mt-1 text-sm text-[#4B5550]">
            Directorio consolidado de compras, equipos registrados por S/N y
            órdenes de servicio técnico.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="brand" dot={false}>
            {customers.length} clientes registrados
          </Badge>
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Exportar CSV/Excel
          </Button>
        </div>
      </div>

      {/* Search */}
      <Card padding="md">
        <div className="max-w-md">
          <Input
            inputSize="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, C.I./RIF, teléfono o serial S/N..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </Card>

      {/* Split Master-Detail */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left List (5 cols) */}
        <div className="space-y-2.5 lg:col-span-5">
          {filtered.map((customer) => {
            const isSelected = activeCustomer?.key === customer.key;
            return (
              <button
                key={customer.key}
                type="button"
                onClick={() => setSelectedKey(customer.key)}
                className={cn(
                  "w-full text-left rounded-2xl border p-4 transition-all",
                  isSelected
                    ? "border-[#B6FF00] bg-white shadow-[0_2px_12px_rgba(182, 255, 0,0.08)]"
                    : "border-[#DCE1DD] bg-white hover:border-[#B6FF00]/40"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-display text-sm font-bold text-[#090D0B] truncate">
                      {customer.name}
                    </p>
                    <p className="font-mono text-[11px] text-[#4B5550] mt-0.5">
                      {customer.idNumber} · {customer.phone}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#090D0B] shrink-0">
                    {formatCurrency(customer.totalSpentUsd)}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#4B5550]">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#ECEFED] px-2 py-0.5 font-mono">
                    <ShoppingBag className="h-3 w-3 text-[#2D5A00]" />
                    {customer.purchases.length} compras
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#ECEFED] px-2 py-0.5 font-mono">
                    <Wrench className="h-3 w-3 text-[#090D0B]" />
                    {customer.workshopOrders.length} taller
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel (7 cols) */}
        <div className="lg:col-span-7">
          {activeCustomer ? (
            <Card padding="lg" className="space-y-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-[#ECEFED] pb-4">
                <div>
                  <h2 className="text-xl">{activeCustomer.name}</h2>
                  <p className="font-mono text-xs text-[#4B5550] mt-1">
                    {activeCustomer.idNumber} · {activeCustomer.email}
                  </p>
                </div>
                <a
                  href={`https://wa.me/${activeCustomer.phone.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="primary" size="sm" shape="pill">
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp ({activeCustomer.phone})
                  </Button>
                </a>
              </div>

              {/* Equipos S/N */}
              <div className="space-y-2.5">
                <span className="field-label block">
                  Equipos Registrados por Serial (S/N)
                </span>
                {activeCustomer.devices.length === 0 ? (
                  <p className="text-xs text-[#828D87]">
                    Sin equipos vinculados en taller todavía.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {activeCustomer.devices.map((dev) => (
                      <div
                        key={dev.serial}
                        className="flex items-center justify-between rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#090D0B] truncate">
                            {dev.model}
                          </p>
                          <p className="font-mono text-[11px] text-[#2D5A00]">
                            S/N {dev.serial}
                          </p>
                        </div>
                        <Laptop className="h-4 w-4 text-[#4B5550] shrink-0" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Órdenes de Taller */}
              <div className="space-y-2.5">
                <span className="field-label block">
                  Historial de Servicio Técnico
                </span>
                {activeCustomer.workshopOrders.length === 0 ? (
                  <p className="text-xs text-[#828D87]">
                    No registra órdenes de taller.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {activeCustomer.workshopOrders.map((ord) => (
                      <Link
                        key={ord.id}
                        href={`/taller/${ord.id}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE1DD] p-3 hover:border-[#B6FF00]/40 transition-colors"
                      >
                        <div>
                          <span className="font-mono text-xs font-semibold text-[#2D5A00]">
                            {ord.folio}
                          </span>
                          <p className="text-xs font-semibold text-[#090D0B]">
                            {ord.model}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <ServiceOrderStatusBadge status={ord.status} />
                          <ExternalLink className="h-3.5 w-3.5 text-[#828D87]" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Equipos entregados como Parte de Pago (Trade-in) */}
              {activeCustomer.tradeIns.length > 0 && (
                <div className="space-y-2.5 border-t border-[#ECEFED] pt-4">
                  <div className="flex items-center justify-between">
                    <span className="field-label">
                      Equipos Recibidos en Parte de Pago (Trade-in)
                    </span>
                    <Badge variant="brand" dot={false}>
                      {activeCustomer.tradeIns.length} equipo(s)
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    {activeCustomer.tradeIns.map((ti, idx) => (
                      <div
                        key={`${ti.invoice}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#B6FF00]/20 bg-[#F2FFD6]/40 px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#090D0B]">
                            {ti.model}
                          </p>
                          <p className="font-mono text-[10.5px] text-[#4B5550]">
                            S/N {ti.serial} · Aplicado en {ti.invoice} ({ti.date})
                          </p>
                        </div>
                        <span className="font-mono font-bold tabular-nums text-[#2D5A00]">
                          -{formatCurrency(ti.amountUsd)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Compras */}
              <div className="space-y-2.5 border-t border-[#ECEFED] pt-4">
                <div className="flex items-center justify-between">
                  <span className="field-label">Historial de Compras</span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#090D0B]">
                    Total: {formatCurrency(activeCustomer.totalSpentUsd)}
                  </span>
                </div>
                {activeCustomer.purchases.length === 0 ? (
                  <p className="text-xs text-[#828D87]">
                    Sin compras facturadas aún.
                  </p>
                ) : (
                  <div className="divide-y divide-[#ECEFED] rounded-xl border border-[#DCE1DD] overflow-hidden">
                    {activeCustomer.purchases.map((p) => (
                      <div
                        key={p.invoice}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs bg-white"
                      >
                        <div>
                          <span className="font-mono font-semibold text-[#090D0B]">
                            {p.invoice}
                          </span>
                          <span className="text-[#828D87] ml-2">
                            {p.date} · {p.method}
                          </span>
                        </div>
                        <span className="font-mono font-semibold tabular-nums text-[#090D0B]">
                          {formatCurrency(p.totalUsd)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
