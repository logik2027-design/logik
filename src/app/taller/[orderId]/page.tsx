"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ChevronRight,
  Printer,
  Link2,
  MessageCircle,
  Copy,
  Check,
  Eye,
  EyeOff,
  ShieldCheck,
  ExternalLink,
  X,
} from "lucide-react";
import { Button, Card } from "@/components/ui";
import {
  HardwareSpecBar,
  ServiceOrderStatusBadge,
  ServiceProgressStepper,
  type ServiceOrderStatus,
  type ServiceStep,
} from "@/components/logik";
import {
  ServiceIntakePrint,
  WarrantyCertificatePrint,
} from "@/components/print";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import { DiagnosticTimeline } from "@/components/taller/DiagnosticTimeline";
import { RepairQuoteCard } from "@/components/taller/RepairQuoteCard";
import {
  getOrderQuoteTotal,
  getStepIndexForStatus,
} from "@/lib/workshop-data";
import { cn, formatCurrency } from "@/lib/utils";

const ALL_STATUSES: ServiceOrderStatus[] = [
  "Recibido",
  "En Diagnóstico",
  "Esperando Aprobación",
  "En Reparación",
  "Control de Calidad",
  "Listo para Entrega",
  "Entregado",
];

const WORKSHOP_STEPS: ServiceStep[] = [
  { code: "01", title: "Recibido", detail: "Ingreso registrado" },
  { code: "02", title: "Diagnóstico", detail: "Evaluación y presupuesto" },
  { code: "03", title: "Reparación", detail: "Trabajo en laboratorio" },
  { code: "04", title: "Control de Calidad", detail: "Pruebas de estabilidad" },
  { code: "05", title: "Listo", detail: "Disponible para entrega" },
];

export default function TallerOrderDetailPage() {
  const params = useParams<{ orderId: string }>();
  const {
    getOrderById,
    updateOrderStatus,
    addDiagnosticEntry,
    addQuoteLine,
    removeQuoteLine,
  } = useWorkshop();
  const order = getOrderById(params.orderId);

  const [statusMenuOpen, setStatusMenuOpen] = React.useState(false);
  const [copiedToast, setCopiedToast] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);
  const [printModal, setPrintModal] = React.useState<
    null | "intake" | "warranty"
  >(null);

  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const mode = sp.get("print");
    if (mode === "intake" || mode === "warranty") {
      setPrintModal(mode);
    }
  }, []);

  const triggerToast = (msg: string) => {
    setCopiedToast(msg);
    window.setTimeout(() => {
      setCopiedToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  if (!order) {
    return (
      <Card padding="lg" className="max-w-lg mx-auto text-center space-y-4">
        <h1>Orden no encontrada</h1>
        <p className="text-sm text-[#4B5550]">
          No encontramos la orden{" "}
          <span className="font-mono font-semibold text-[#090D0B]">
            {params.orderId}
          </span>{" "}
          en el tablero activo.
        </p>
        <Link href="/taller" className="inline-block">
          <Button variant="primary" shape="pill">
            Volver al Taller
          </Button>
        </Link>
      </Card>
    );
  }

  const trackingUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/seguimiento/${order.id}`
      : `/seguimiento/${order.id}`;

  const handleCopyClientLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
    } catch {
      // ignore clipboard errors
    }
    triggerToast("Link de seguimiento copiado al portapapeles");
  };

  const handleCopySerial = async () => {
    try {
      await navigator.clipboard.writeText(order.device.serial);
    } catch {
      // ignore
    }
    triggerToast(`Serial ${order.device.serial} copiado`);
  };

  const whatsappDigits = order.customer.phone.replace(/\D/g, "");
  const whatsappMessage = encodeURIComponent(
    `Hola ${order.customer.fullName}, te escribimos de LogiK sobre tu ${order.device.brand} ${order.device.model} (${order.folio}). Puedes consultar el estado en tiempo real aquí: ${trackingUrl}`
  );
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${whatsappMessage}`;

  const accessoriesChips = [
    { label: "Cargador original", present: order.accessories.originalCharger },
    { label: "Cable de corriente", present: order.accessories.powerCable },
    { label: "Bolso / Funda", present: order.accessories.bagOrSleeve },
    { label: "Batería", present: order.accessories.batteryPresent },
    { label: "Tornillos completos", present: order.accessories.completeScrews },
  ];

  const canEmitWarranty =
    order.status === "Listo para Entrega" || order.status === "Entregado";

  const quoteTotal = getOrderQuoteTotal(order);

  // Vista dedicada de impresión (cuando el usuario hace clic en Imprimir Orden o Emitir Certificado de Garantía)
  if (printModal) {
    return (
      <div className="space-y-4 print:space-y-0">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE1DD] bg-white px-5 py-3.5 shadow-[0_1px_3px_rgba(10,10,10,0.04)]">
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPrintModal(null)}
            >
              <X className="h-4 w-4" />
              Volver a la ficha
            </Button>
            <span className="font-mono text-xs font-semibold text-[#090D0B]">
              {printModal === "intake"
                ? `Orden de Ingreso · ${order.folio}`
                : `Certificado de Garantía · ${order.folio}`}
            </span>
          </div>

          <Button
            variant="primary"
            shape="pill"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </Button>
        </div>

        <div className="rounded-2xl border border-[#DCE1DD] bg-[#ECEFED] p-4 sm:p-8 overflow-x-auto print:border-0 print:bg-white print:p-0 print:overflow-visible">
          <div className="mx-auto w-fit print:w-auto">
            {printModal === "intake" ? (
              <ServiceIntakePrint
                paperSize="A4"
                data={{
                  folio: order.folio,
                  issuedAt: order.createdAt,
                  customer: {
                    fullName: order.customer.fullName,
                    idNumber: order.customer.idNumber,
                    phone: order.customer.phone,
                    email: order.customer.email,
                  },
                  device: {
                    type: order.device.type,
                    brandModel: `${order.device.brand} ${order.device.model}`,
                    serial: order.device.serial,
                    passwordNote: "Confidencial (ver ficha interna)",
                  },
                  accessories: order.accessories,
                  aestheticNotes: order.aestheticNotes,
                  reportedIssue: order.reportedIssue,
                  initialDiagnosis:
                    order.timeline.find((t) => t.visibility === "public")
                      ?.message ?? "En evaluación técnica.",
                  diagnosticCost: formatCurrency(order.diagnosticCost),
                  estimatedBudget:
                    quoteTotal > 0
                      ? formatCurrency(quoteTotal)
                      : "Por confirmar",
                  estimatedResponseDate: order.estimatedResponseDate,
                  technicianName: order.technician.name,
                }}
              />
            ) : (
              <WarrantyCertificatePrint
                paperSize="A4"
                data={{
                  folio: order.folio.replace("ST", "GR"),
                  issuedAt: order.createdAt,
                  customerName: order.customer.fullName,
                  customerId: order.customer.idNumber,
                  coveredItem: `${order.device.brand} ${order.device.model} — Servicio Técnico Realizado (${order.folio})`,
                  serial: order.device.serial,
                  invoiceNumber: order.folio,
                  issueDate: "29/11/2026",
                  durationLabel: "90 Días",
                  expirationDate: "27/02/2027",
                  authorizedBy: order.technician.name,
                  supportChannel: "wa.me/584125550100 · @logik.tech",
                }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast flotante */}
      {copiedToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-[#090D0B] px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          <Check className="h-3.5 w-3.5 text-[#2D5A00]" />
          {copiedToast}
        </div>
      )}

      {/* Header Superior de la Orden */}
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-2">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs font-medium text-[#4B5550]"
            >
              <Link
                href="/taller"
                className="hover:text-[#2D5A00] transition-colors"
              >
                Taller
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#828D87]" />
              <span className="font-mono font-semibold text-[#090D0B]">
                {order.folio}
              </span>
            </nav>

            <div className="flex flex-wrap items-center gap-3">
              <h1>
                {order.device.brand} {order.device.model}
              </h1>

              {/* Dropdown interactivo de Estado */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setStatusMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1 rounded-full focus:outline-none focus:ring-2 focus:ring-[#B6FF00]/20"
                  title="Cambiar estado de la orden"
                >
                  <ServiceOrderStatusBadge status={order.status} />
                </button>

                {statusMenuOpen && (
                  <div className="absolute left-0 top-full z-30 mt-2 w-56 rounded-xl border border-[#DCE1DD] bg-white p-1.5 shadow-xl">
                    <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#828D87]">
                      Cambiar estado
                    </p>
                    {ALL_STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          updateOrderStatus(order.id, st);
                          setStatusMenuOpen(false);
                          triggerToast(`Estado actualizado a "${st}"`);
                        }}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors",
                          order.status === st
                            ? "bg-[#F2FFD6] text-[#2D5A00] font-semibold"
                            : "text-[#090D0B] hover:bg-[#F7F8F7]"
                        )}
                      >
                        <span>{st}</span>
                        {order.status === st && <Check className="h-3.5 w-3.5" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPrintModal("intake")}
            >
              <Printer className="h-3.5 w-3.5" />
              Imprimir Orden
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopyClientLink}
            >
              <Link2 className="h-3.5 w-3.5" />
              Copiar Link Cliente
            </Button>
            <Link href={`/seguimiento/${order.id}`} target="_blank">
              <Button variant="ghost" size="sm">
                <ExternalLink className="h-3.5 w-3.5" />
                Vista Cliente
              </Button>
            </Link>
            <a href={whatsappHref} target="_blank" rel="noreferrer">
              <Button variant="primary" size="sm" shape="pill">
                <MessageCircle className="h-3.5 w-3.5" />
                Enviar por WhatsApp
              </Button>
            </a>
          </div>
        </div>

        {/* Stepper horizontal a todo lo ancho */}
        <div className="border-t border-[#ECEFED] pt-5">
          <ServiceProgressStepper
            steps={WORKSHOP_STEPS}
            currentStepIndex={getStepIndexForStatus(order.status)}
            className="md:grid-cols-5"
          />
        </div>
      </Card>

      {/* Layout Asimétrico 8 / 4 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Columna Izquierda (8 cols — Operación Técnica) */}
        <div className="space-y-6 lg:col-span-8 min-w-0">
          {/* 1. Tarjeta de Falla Reportada y Recepción */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2>Falla Reportada y Recepción</h2>
              <span className="font-mono text-xs text-[#828D87] tabular-nums">
                {order.createdAt}
              </span>
            </div>

            <div className="rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-4">
              <p className="text-sm leading-relaxed text-[#090D0B]">
                &ldquo;{order.reportedIssue}&rdquo;
              </p>
            </div>

            <div className="space-y-2">
              <span className="field-label block">Accesorios Recibidos</span>
              <div className="flex flex-wrap gap-2">
                {accessoriesChips.map((chip) => (
                  <span
                    key={chip.label}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                      chip.present
                        ? "border-[#DCE1DD] bg-white text-[#090D0B]"
                        : "border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-[#828D87]"
                    )}
                  >
                    <span
                      className={cn(
                        "font-mono font-bold",
                        chip.present ? "text-[#2D5A00]" : "text-[#828D87]"
                      )}
                    >
                      {chip.present ? "✓" : "✗"}
                    </span>
                    {chip.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="border-t border-[#ECEFED] pt-3">
              <span className="field-label block mb-1">
                Notas Estéticas de Ingreso
              </span>
              <p className="text-xs leading-relaxed text-[#4B5550]">
                {order.aestheticNotes}
              </p>
            </div>
          </Card>

          {/* 2. Historial de Diagnóstico y Bitácora */}
          <DiagnosticTimeline
            entries={order.timeline}
            technicianName={order.technician.name}
            onAddEntry={(entry) => {
              addDiagnosticEntry(order.id, entry);
              triggerToast(
                entry.visibility === "public"
                  ? "Avance público registrado"
                  : "Nota interna guardada"
              );
            }}
          />

          {/* 3. Presupuesto y Repuestos */}
          <RepairQuoteCard
            lines={order.quoteLines}
            approved={order.quoteApproved}
            approvedAt={order.quoteApprovedAt}
            onAddLine={(line) => {
              addQuoteLine(order.id, line);
              triggerToast("Ítem agregado al presupuesto");
            }}
            onRemoveLine={(lineId) => {
              removeQuoteLine(order.id, lineId);
              triggerToast("Ítem eliminado del presupuesto");
            }}
          />
        </div>

        {/* Columna Derecha (4 cols — Ficha Fija) */}
        <div className="space-y-6 lg:col-span-4 min-w-0">
          {/* Datos del Equipo */}
          <Card padding="lg" className="space-y-4">
            <h2>Datos del Equipo</h2>

            <div className="space-y-3 text-sm">
              <div>
                <span className="field-label block">Equipo</span>
                <p className="font-semibold text-[#090D0B] mt-0.5">
                  {order.device.brand} {order.device.model}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3 py-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4B5550] block">
                    Serial (S/N)
                  </span>
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#090D0B]">
                    {order.device.serial}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopySerial}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE1DD] bg-white text-[#4B5550] hover:border-[#B6FF00]/40 hover:text-[#2D5A00]"
                  title="Copiar serial"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3 py-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4B5550] block">
                    Clave de Acceso
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#090D0B]">
                    {showPassword ? order.device.accessPassword : "••••••••••"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE1DD] bg-white text-[#4B5550] hover:border-[#B6FF00]/40 hover:text-[#090D0B]"
                  title={showPassword ? "Ocultar clave" : "Mostrar clave"}
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="pt-1">
                <span className="field-label block mb-2">Specs Rápidas</span>
                <HardwareSpecBar
                  processor={order.device.specs.processor}
                  ram={order.device.specs.ram}
                  storage={order.device.specs.storage}
                  batteryHealth={order.device.specs.batteryHealth}
                />
              </div>
            </div>
          </Card>

          {/* Tarjeta Cliente */}
          <Card padding="lg" className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2>Cliente</h2>
              <span className="rounded-full bg-[#ECEFED] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#4B5550]">
                {order.customer.previousOrdersCount} órdenes en LogiK
              </span>
            </div>

            <div className="space-y-2 text-sm">
              <p className="font-semibold text-[#090D0B]">
                {order.customer.fullName}
              </p>
              <p className="text-xs text-[#4B5550]">
                C.I. / RIF:{" "}
                <span className="font-mono text-[#090D0B]">
                  {order.customer.idNumber}
                </span>
              </p>
              <p className="text-xs text-[#4B5550] truncate">
                {order.customer.email}
              </p>
            </div>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3.5 py-2.5 text-xs font-semibold text-[#090D0B] hover:border-[#B6FF00]/40 hover:text-[#2D5A00] transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-mono">
                <MessageCircle className="h-4 w-4 text-[#2D5A00]" />
                {order.customer.phone}
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Card>

          {/* Tarjeta Garantía / Cierre */}
          <Card
            padding="lg"
            className={cn(
              "space-y-3",
              canEmitWarranty
                ? "border-[#B6FF00]/40 bg-white"
                : "bg-[#F8FAFC] border-dashed"
            )}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className={cn(
                  "h-5 w-5",
                  canEmitWarranty ? "text-[#2D5A00]" : "text-[#828D87]"
                )}
              />
              <h2>Garantía y Cierre</h2>
            </div>

            {canEmitWarranty ? (
              <>
                <p className="text-xs leading-relaxed text-[#4B5550]">
                  La orden está lista para cierre. Emite el Certificado de
                  Garantía oficial de LogiK con los datos verificados del
                  equipo.
                </p>
                <Button
                  variant="primary"
                  shape="pill"
                  fullWidth
                  onClick={() => setPrintModal("warranty")}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Emitir Certificado de Garantía
                </Button>
              </>
            ) : (
              <p className="text-xs leading-relaxed text-[#828D87]">
                El botón de{" "}
                <strong className="text-[#4B5550]">
                  Emitir Certificado de Garantía
                </strong>{" "}
                se habilitará automáticamente cuando la orden pase a{" "}
                <span className="font-semibold text-[#090D0B]">
                  Listo para Entrega
                </span>{" "}
                o{" "}
                <span className="font-semibold text-[#090D0B]">Entregado</span>.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
