import * as React from "react";
import { PrintLayout, type PaperSize } from "./PrintLayout";
import { cn } from "@/lib/utils";

export interface DispatchPackageItem {
  bundleNumber: string;
  sku: string;
  serial: string;
  description: string;
  qty: number;
  weightKg?: string;
}

export interface DispatchOrderData {
  dispatchNumber: string;
  issuedAt: string;
  originBranch: string;
  destination: string;
  recipientName: string;
  recipientPhone: string;
  courierName: string;
  trackingGuide: string;
  securitySealCode: string;
  shippingCondition: "Prepagado" | "Cobro en Destino" | "Delivery Propio";
  packages: DispatchPackageItem[];
  warehouseClerk: string;
  notes?: string;
}

export interface DispatchOrderPrintProps {
  paperSize: PaperSize;
  data: DispatchOrderData;
}

export function DispatchOrderPrint({
  paperSize,
  data,
}: DispatchOrderPrintProps) {
  const compact = paperSize === "HALF_LETTER";

  return (
    <PrintLayout
      paperSize={paperSize}
      title="Orden de Despacho Logístico"
      folio={data.dispatchNumber}
      issuedAt={data.issuedAt}
      subtitle="LogiK · Control de Salida de Almacén, Precinto y Trazabilidad S/N"
    >
      <div className={cn("flex flex-col", compact ? "gap-2.5" : "gap-4")}>
        {/* 1. Datos de Envío, Courier y Precinto */}
        <section className="print-avoid-break grid grid-cols-2 rounded-lg border border-[#CBD5E1] divide-x divide-[#CBD5E1] overflow-hidden">
          <div className={cn(compact ? "p-2.5 space-y-0.5" : "p-3.5 space-y-1")}>
            <p className="font-display font-bold uppercase tracking-wider text-[#0047FF] text-[8.5px]">
              Destino y Receptor
            </p>
            <p className="font-semibold text-[#090D0B]">{data.recipientName}</p>
            <p className="text-[#475569]">
              Teléfono:{" "}
              <span className="font-mono text-[#090D0B]">
                {data.recipientPhone}
              </span>
            </p>
            <p className="text-[#475569]">
              Destino: <span className="text-[#090D0B]">{data.destination}</span>
            </p>
            <p className="text-[#475569]">
              Origen:{" "}
              <span className="font-mono text-[#090D0B]">
                {data.originBranch}
              </span>
            </p>
          </div>

          <div className={cn(compact ? "p-2.5 space-y-0.5" : "p-3.5 space-y-1")}>
            <p className="font-display font-bold uppercase tracking-wider text-[#0047FF] text-[8.5px]">
              Transporte y Seguridad
            </p>
            <p className="text-[#475569]">
              Courier / Motorizado:{" "}
              <strong className="text-[#090D0B]">{data.courierName}</strong>
            </p>
            <p className="text-[#475569]">
              N° Guía:{" "}
              <strong className="font-mono text-[#0047FF]">
                {data.trackingGuide}
              </strong>
            </p>
            <p className="text-[#475569]">
              Precinto Seguridad:{" "}
              <strong className="font-mono text-[#090D0B]">
                {data.securitySealCode}
              </strong>
            </p>
            <p className="text-[#475569]">
              Flete:{" "}
              <span className="font-semibold text-[#090D0B]">
                {data.shippingCondition}
              </span>
            </p>
          </div>
        </section>

        {/* 2. Tabla de Bultos y Seriales S/N */}
        <section className="print-avoid-break rounded-lg border border-[#CBD5E1] overflow-hidden">
          <table className="w-full border-collapse text-left">
            <thead className="bg-[#F6F8FB] border-b border-[#CBD5E1] text-[8.5px] font-semibold uppercase tracking-wider text-[#475569]">
              <tr>
                <th className="px-2.5 py-1.5">Bulto</th>
                <th className="px-2.5 py-1.5">SKU / Serial (S/N)</th>
                <th className="px-2.5 py-1.5">Descripción</th>
                <th className="px-2.5 py-1.5 text-right">Cant.</th>
                <th className="px-2.5 py-1.5 text-right">Peso</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {data.packages.map((pkg, idx) => (
                <tr key={idx}>
                  <td className="px-2.5 py-2 font-mono font-bold text-[#0047FF]">
                    {pkg.bundleNumber}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-[9px]">
                    <p className="font-bold text-[#090D0B]">S/N {pkg.serial}</p>
                    <p className="text-[#475569]">{pkg.sku}</p>
                  </td>
                  <td className="px-2.5 py-2 font-semibold text-[#090D0B]">
                    {pkg.description}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono tabular-nums">
                    {pkg.qty}
                  </td>
                  <td className="px-2.5 py-2 text-right font-mono tabular-nums text-[#475569]">
                    {pkg.weightKg || "2.4 kg"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {data.notes && (
          <section className="print-avoid-break rounded-lg border border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2 text-[9px] text-[#475569]">
            <strong className="text-[#090D0B]">Instrucciones: </strong>
            {data.notes}
          </section>
        )}

        {/* 3. Firmas de Almacén y Transporte */}
        <section
          className={cn(
            "print-avoid-break grid grid-cols-2 gap-8",
            compact ? "pt-6" : "pt-10"
          )}
        >
          <div className="text-center border-t border-[#090D0B] pt-1.5">
            <p className="font-semibold text-[#090D0B]">
              Despachado por Almacén LogiK
            </p>
            <p className="text-[8.5px] text-[#475569]">
              {data.warehouseClerk} · Sello Precinto {data.securitySealCode}
            </p>
          </div>
          <div className="text-center border-t border-[#090D0B] pt-1.5">
            <p className="font-semibold text-[#090D0B]">
              Recibido por Transporte / Courier
            </p>
            <p className="text-[8.5px] text-[#475569]">
              Nombre, C.I. y Firma · {data.courierName}
            </p>
          </div>
        </section>
      </div>
    </PrintLayout>
  );
}
