"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  MessageCircle,
  Clock,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { LogikLogo } from "@/components/brand/LogikLogo";
import { Button, Card } from "@/components/ui";
import {
  ServiceOrderStatusBadge,
  ServiceProgressStepper,
  type ServiceStep,
} from "@/components/logik";
import { useWorkshop } from "@/components/taller/WorkshopProvider";
import {
  getHumanStatusMessage,
  getOrderQuoteTotal,
  getStepIndexForStatus,
} from "@/lib/workshop-data";
import { formatCurrency } from "@/lib/utils";

const PUBLIC_STEPS: ServiceStep[] = [
  { code: "01", title: "Recibido", detail: "Equipo ingresado" },
  { code: "02", title: "Diagnóstico", detail: "Evaluación técnica" },
  { code: "03", title: "Reparación", detail: "En laboratorio" },
  { code: "04", title: "Control de Calidad", detail: "Pruebas finales" },
  { code: "05", title: "Listo", detail: "Disponible para retiro" },
];

export default function ClientTrackingPage() {
  const params = useParams<{ code: string }>();
  const { getOrderById, approveOrderQuote } = useWorkshop();
  const order = getOrderById(params.code);
  const [justApproved, setJustApproved] = React.useState(false);

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex flex-col items-center justify-center p-6">
        <Card padding="lg" className="w-full max-w-md text-center space-y-5">
          <div className="flex justify-center">
            <LogikLogo theme="light" size="md" showAccentRule />
          </div>
          <div className="space-y-2">
            <h1>Orden no encontrada</h1>
            <p className="text-sm text-[#475569]">
              No encontramos el código{" "}
              <span className="font-mono font-semibold text-[#0A0A0A]">
                {params.code}
              </span>
              . Verifica tu comprobante o escríbenos por WhatsApp.
            </p>
          </div>
          <Link href="/taller" className="inline-block">
            <Button variant="secondary" shape="pill">
              Ir al tablero de demostración
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const publicUpdates = order.timeline.filter(
    (entry) => entry.visibility === "public"
  );
  const quoteTotal = getOrderQuoteTotal(order);
  const whatsappText = encodeURIComponent(
    `Hola equipo LogiK, tengo una consulta sobre mi orden ${order.folio} (${order.device.brand} ${order.device.model}).`
  );
  const whatsappHref = `https://wa.me/584125550100?text=${whatsappText}`;

  const handleApprove = () => {
    approveOrderQuote(order.id);
    setJustApproved(true);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      {/* Bloque Superior Negro Mate (#0A0A0A) compacto y elegante */}
      <header className="bg-[#0A0A0A] text-white border-b border-[#1E293B]">
        <div className="mx-auto max-w-2xl px-5 py-7 sm:px-6 sm:py-8 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <LogikLogo theme="dark" size="sm" />
            <span className="inline-flex items-center rounded-full border border-[#0052FF]/40 bg-[#0052FF]/15 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#EBF2FF]">
              {order.folio}
            </span>
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-widest text-slate-400">
              Seguimiento en tiempo real · S/N {order.device.serial}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {order.device.brand} {order.device.model}
            </h1>
          </div>

          <div className="rounded-xl border border-[#1E293B] bg-[#14161A] p-4 space-y-2">
            <ServiceOrderStatusBadge status={order.status} />
            <p className="text-sm sm:text-base font-medium leading-snug text-white">
              {getHumanStatusMessage(order.status)}
            </p>
          </div>
        </div>
      </header>

      {/* Contenido Principal Mobile-First */}
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-6 sm:px-6 space-y-6">
        {/* Confirmación tras aprobar presupuesto */}
        {justApproved && (
          <div className="flex items-start gap-3 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-[#047857]">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-sm font-bold">
                ¡Presupuesto aprobado con éxito!
              </p>
              <p className="text-xs">
                Tu orden pasó automáticamente a{" "}
                <strong>En Reparación</strong>. Te avisaremos apenas finalicen
                las pruebas de calidad.
              </p>
            </div>
          </div>
        )}

        {/* Línea de Progreso */}
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2>Avance de tu Equipo</h2>
            <span className="font-mono text-xs text-[#475569] tabular-nums">
              Paso 0{getStepIndexForStatus(order.status) + 1} / 05
            </span>
          </div>
          <ServiceProgressStepper
            steps={PUBLIC_STEPS}
            currentStepIndex={getStepIndexForStatus(order.status)}
            className="md:grid-cols-5"
          />
        </Card>

        {/* Tarjeta de Presupuesto y Aprobación (visible cuando Esperando Aprobación) */}
        {order.status === "Esperando Aprobación" && order.quoteLines.length > 0 && (
          <Card
            padding="lg"
            className="border-[#0052FF]/40 space-y-5"
          >
            <div className="space-y-1">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#0052FF]">
                Acción Requerida
              </span>
              <h2 className="text-lg">Presupuesto Transparente</h2>
              <p className="text-xs text-[#475569]">
                Revisa el detalle del diagnóstico y los repuestos antes de
                autorizar la reparación.
              </p>
            </div>

            <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0] overflow-hidden">
              {order.quoteLines.map((line) => (
                <div
                  key={line.id}
                  className="flex items-center justify-between gap-3 bg-white px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#0A0A0A]">{line.concept}</p>
                    <p className="font-mono text-[11px] text-[#94A3B8]">
                      Cant. {line.qty} × {formatCurrency(line.unitPrice)}
                    </p>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-[#0A0A0A] shrink-0">
                    {formatCurrency(line.qty * line.unitPrice)}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-[#F6F8FB] px-4 py-3.5">
                <span className="field-label">Total a Aprobar</span>
                <span className="font-mono text-xl font-semibold tabular-nums text-[#0A0A0A]">
                  {formatCurrency(quoteTotal)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Button
                variant="primary"
                size="lg"
                shape="pill"
                fullWidth
                onClick={handleApprove}
              >
                <CheckCircle2 className="h-4 w-4" />
                Aprobar Presupuesto
              </Button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                className="w-full"
              >
                <Button variant="secondary" size="lg" shape="pill" fullWidth>
                  <MessageCircle className="h-4 w-4" />
                  Consultar por WhatsApp
                </Button>
              </a>
            </div>
          </Card>
        )}

        {/* Actualizaciones del Taller (ÚNICAMENTE notas públicas) */}
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2>Actualizaciones del Taller</h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Bitácora verificada por tu técnico asignado (
                {order.technician.name}).
              </p>
            </div>
            <ShieldCheck className="h-5 w-5 text-[#0052FF] shrink-0" />
          </div>

          <div className="space-y-3">
            {publicUpdates.map((entry) => (
              <div
                key={entry.id}
                className="rounded-xl border border-[#E2E8F0] border-l-[3px] border-l-[#0052FF] bg-white p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0A0A0A]">
                    {entry.author}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#94A3B8]">
                    {entry.timestamp}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#475569]">
                  {entry.message}
                </p>

                {entry.photos && entry.photos.length > 0 && (
                  <div className="pt-1 flex flex-wrap gap-2">
                    {entry.photos.map((photo, idx) => (
                      <div
                        key={`${photo.label}-${idx}`}
                        className="overflow-hidden rounded-lg border border-[#E2E8F0]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.url}
                          alt={photo.label}
                          className="h-24 w-40 object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      </main>

      {/* Pie fijo limpio */}
      <footer className="mt-8 border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-2xl flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1 text-xs text-[#475569]">
            <p className="inline-flex items-center gap-1.5 font-medium text-[#0A0A0A]">
              <Clock className="h-3.5 w-3.5 text-[#0052FF]" />
              Lun–Vie 9:00 AM – 6:00 PM · Sáb 9:30 AM – 2:00 PM
            </p>
            <p className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#475569]" />
              Laboratorio LogiK · Centro Empresarial, Nivel PB
            </p>
          </div>

          <a href={whatsappHref} target="_blank" rel="noreferrer">
            <Button variant="dark" size="sm" shape="pill">
              <MessageCircle className="h-3.5 w-3.5" />
              Soporte WhatsApp
            </Button>
          </a>
        </div>
      </footer>
    </div>
  );
}
