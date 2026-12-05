import * as React from "react";
import { Scissors } from "lucide-react";
import {
  PrintLayout,
  PrintDocumentHeader,
  type PaperSize,
} from "./PrintLayout";
import { cn } from "@/lib/utils";

export interface ServiceIntakeData {
  folio: string;
  issuedAt: string;
  customer: {
    fullName: string;
    idNumber: string;
    phone: string;
    email: string;
  };
  device: {
    type: string;
    brandModel: string;
    serial: string;
    passwordNote: string;
  };
  accessories: {
    originalCharger: boolean;
    powerCable: boolean;
    bagOrSleeve: boolean;
    batteryPresent: boolean;
    completeScrews: boolean;
  };
  aestheticNotes: string;
  reportedIssue: string;
  initialDiagnosis: string;
  diagnosticCost: string;
  estimatedBudget: string;
  estimatedResponseDate: string;
  technicianName: string;
}

export interface ServiceIntakePrintProps {
  paperSize: PaperSize;
  dualCopy?: boolean;
  data: ServiceIntakeData;
}

function CheckboxMark({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-2.5 w-2.5 items-center justify-center rounded-[2px] border font-mono text-[8px] leading-none",
        checked
          ? "border-[#0052FF] text-[#0052FF] font-bold"
          : "border-[#94A3B8] text-transparent"
      )}
    >
      ✓
    </span>
  );
}

function ServiceIntakeBody({
  data,
  compact,
  ultraCompact = false,
}: {
  data: ServiceIntakeData;
  compact: boolean;
  ultraCompact?: boolean;
}) {
  const accessoryRows = [
    { label: "Cargador original", value: data.accessories.originalCharger },
    { label: "Cable de corriente", value: data.accessories.powerCable },
    { label: "Funda / Bolso", value: data.accessories.bagOrSleeve },
    { label: "Batería presente", value: data.accessories.batteryPresent },
    { label: "Tornillos completos", value: data.accessories.completeScrews },
  ];

  return (
    <div
      className={cn(
        "flex flex-col",
        ultraCompact ? "gap-1.5 text-[8.5px] leading-[1.25]" : compact ? "gap-2.5 text-[9.5px]" : "gap-4 text-[11px]"
      )}
    >
      {/* 1. Datos del Cliente y Equipo */}
      <section className="print-avoid-break grid grid-cols-2 rounded-lg border border-[#CBD5E1] divide-x divide-[#CBD5E1] overflow-hidden">
        <div className={cn(ultraCompact ? "p-2 space-y-0.5" : compact ? "p-2.5 space-y-1" : "p-3.5 space-y-1.5")}>
          <p className="font-display font-bold uppercase tracking-wider text-[#0052FF] text-[8.5px]">
            Datos del Cliente
          </p>
          <div className="space-y-0.5">
            <p className="font-semibold text-[#0A0A0A]">{data.customer.fullName}</p>
            <p className="text-[#475569]">
              C.I. / RIF:{" "}
              <span className="font-mono text-[#0A0A0A] tabular-nums">
                {data.customer.idNumber}
              </span>
            </p>
            <p className="text-[#475569]">
              WhatsApp:{" "}
              <span className="font-mono text-[#0A0A0A] tabular-nums">
                {data.customer.phone}
              </span>
            </p>
            {!ultraCompact && (
              <p className="text-[#475569] truncate">
                Correo: <span className="text-[#0A0A0A]">{data.customer.email}</span>
              </p>
            )}
          </div>
        </div>

        <div className={cn(ultraCompact ? "p-2 space-y-0.5" : compact ? "p-2.5 space-y-1" : "p-3.5 space-y-1.5")}>
          <p className="font-display font-bold uppercase tracking-wider text-[#0052FF] text-[8.5px]">
            Datos del Equipo
          </p>
          <div className="space-y-0.5">
            <p className="font-semibold text-[#0A0A0A]">
              {data.device.type} · {data.device.brandModel}
            </p>
            <p className="text-[#475569]">
              Serial (S/N):{" "}
              <span className="font-mono font-semibold text-[#0A0A0A] tabular-nums">
                {data.device.serial}
              </span>
            </p>
            <p className="text-[#475569]">
              Clave de acceso:{" "}
              <span className="font-mono text-[#0A0A0A]">
                {data.device.passwordNote}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Estado Físico y Accesorios al Ingreso */}
      <section className="print-avoid-break rounded-lg border border-[#CBD5E1] overflow-hidden">
        <div
          className={cn(
            "bg-[#F8FAFC] border-b border-[#CBD5E1] font-display font-bold uppercase tracking-wider text-[#0A0A0A] text-[8.5px]",
            ultraCompact ? "px-2 py-1" : "px-3 py-1.5"
          )}
        >
          Estado Físico y Accesorios al Ingreso
        </div>
        <div
          className={cn(
            "grid grid-cols-5 border-b border-[#E2E8F0] divide-x divide-[#E2E8F0]",
            ultraCompact ? "text-[8px]" : "text-[9.5px]"
          )}
        >
          {accessoryRows.map((item) => (
            <div
              key={item.label}
              className={cn(
                "flex flex-col justify-between gap-1",
                ultraCompact ? "p-1.5" : "p-2"
              )}
            >
              <span className="font-medium text-[#0A0A0A] leading-tight">
                {item.label}
              </span>
              <div className="flex items-center gap-2 text-[#475569]">
                <span className="inline-flex items-center gap-1">
                  <CheckboxMark checked={item.value} /> Sí
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckboxMark checked={!item.value} /> No
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className={cn(ultraCompact ? "px-2 py-1" : "px-3 py-2")}>
          <span className="font-semibold text-[#475569]">
            Observaciones estéticas (rayones, golpes, teclado, pantalla):{" "}
          </span>
          <span className="text-[#0A0A0A]">{data.aestheticNotes}</span>
        </div>
      </section>

      {/* 3. Falla Reportada y Diagnóstico Inicial */}
      <section className="print-avoid-break rounded-lg border border-[#CBD5E1] overflow-hidden">
        <div
          className={cn(
            "bg-[#F8FAFC] border-b border-[#CBD5E1] font-display font-bold uppercase tracking-wider text-[#0A0A0A] text-[8.5px]",
            ultraCompact ? "px-2 py-1" : "px-3 py-1.5"
          )}
        >
          Falla Reportada y Diagnóstico Inicial
        </div>
        <div className={cn(ultraCompact ? "p-2 space-y-1.5" : "p-3 space-y-2.5")}>
          <div className="border-b border-dashed border-[#CBD5E1] pb-1.5">
            <span className="font-semibold text-[#475569]">Falla descrita por el cliente: </span>
            <span className="text-[#0A0A0A]">{data.reportedIssue}</span>
          </div>
          <div className={cn("border-b border-dashed border-[#CBD5E1]", ultraCompact ? "pb-1" : "pb-2")}>
            <span className="font-semibold text-[#475569]">Notas preliminares del técnico: </span>
            <span className="text-[#0A0A0A]">{data.initialDiagnosis}</span>
          </div>

          {/* Bloque de Estimación */}
          <div className="grid grid-cols-3 gap-2 pt-0.5">
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Costo Diagnóstico
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#0A0A0A]">
                {data.diagnosticCost}
              </p>
            </div>
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Presupuesto Estimado
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#0052FF]">
                {data.estimatedBudget}
              </p>
            </div>
            <div className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Fecha Est. Respuesta
              </p>
              <p className="font-mono font-semibold tabular-nums text-[#0A0A0A]">
                {data.estimatedResponseDate}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Condiciones de Taller */}
      <section
        className={cn(
          "print-avoid-break rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]",
          ultraCompact
            ? "px-2 py-1.5 text-[7.5px] leading-[1.25]"
            : "px-3 py-2 text-[8.5px] leading-[1.35]"
        )}
      >
        <p className="font-semibold uppercase tracking-wider text-[#0A0A0A] mb-0.5">
          Condiciones de Servicio en Taller LogiK
        </p>
        <ol className="list-decimal pl-3.5 space-y-0.5">
          <li>
            El respaldo de información personal es responsabilidad exclusiva del cliente; LogiK no se hace responsable por pérdida de datos.
          </li>
          <li>
            La garantía aplica únicamente sobre la reparación realizada o repuesto instalado según informe final.
          </li>
          <li>
            Equipos no retirados pasados 30 días continuos desde la notificación de entrega generarán cargo por almacenaje.
          </li>
          <li>
            Es obligatorio presentar esta orden de ingreso (física o digital) y documento de identidad para el retiro del equipo.
          </li>
        </ol>
      </section>

      {/* 5. Zona de Doble Firma */}
      <section
        className={cn(
          "print-avoid-break grid grid-cols-2 gap-8",
          ultraCompact ? "pt-4" : compact ? "pt-6" : "pt-10"
        )}
      >
        <div className="text-center">
          <div className="border-t border-[#0A0A0A] pt-1.5">
            <p className="font-semibold text-[#0A0A0A]">Firma del Cliente</p>
            <p className="text-[8.5px] text-[#475569]">
              Conforme con el estado físico y condiciones de ingreso
            </p>
          </div>
        </div>
        <div className="text-center">
          <div className="border-t border-[#0A0A0A] pt-1.5">
            <p className="font-semibold text-[#0A0A0A]">
              Recibido por · {data.technicianName}
            </p>
            <p className="text-[8.5px] text-[#475569]">Técnico Taller LogiK</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ServiceIntakePrint({
  paperSize,
  dualCopy = false,
  data,
}: ServiceIntakePrintProps) {
  const isDualA4 = paperSize === "A4" && dualCopy;

  if (isDualA4) {
    return (
      <PrintLayout
        paperSize="A4"
        title="Orden de Ingreso a Servicio Técnico"
        folio={data.folio}
        issuedAt={data.issuedAt}
        hideStandardHeader
      >
        <div className="flex flex-1 flex-col justify-between">
          {/* Copia Superior: Original Taller */}
          <div>
            <PrintDocumentHeader
              title="Orden de Ingreso · Servicio Técnico"
              folio={data.folio}
              issuedAt={data.issuedAt}
              compact
              copyLabel="ORIGINAL · TALLER"
            />
            <ServiceIntakeBody data={data} compact ultraCompact />
          </div>

          {/* Línea punteada de corte */}
          <div className="my-2.5 flex items-center gap-2 text-[#94A3B8]">
            <Scissors className="h-3.5 w-3.5 shrink-0" />
            <div className="flex-1 border-t border-dashed border-[#94A3B8]" />
            <span className="font-mono text-[8px] uppercase tracking-widest">
              Línea de corte
            </span>
            <div className="flex-1 border-t border-dashed border-[#94A3B8]" />
          </div>

          {/* Copia Inferior: Copia Cliente */}
          <div>
            <PrintDocumentHeader
              title="Orden de Ingreso · Servicio Técnico"
              folio={data.folio}
              issuedAt={data.issuedAt}
              compact
              copyLabel="COPIA · CLIENTE"
            />
            <ServiceIntakeBody data={data} compact ultraCompact />
          </div>
        </div>
      </PrintLayout>
    );
  }

  return (
    <PrintLayout
      paperSize={paperSize}
      title="Orden de Ingreso a Servicio Técnico"
      folio={data.folio}
      issuedAt={data.issuedAt}
    >
      <ServiceIntakeBody data={data} compact={paperSize === "HALF_LETTER"} />
    </PrintLayout>
  );
}
