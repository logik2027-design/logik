import * as React from "react";
import { PrintLayout, type PaperSize } from "./PrintLayout";
import { cn, formatCurrency } from "@/lib/utils";
import type {
  DeliveryDetails,
  DeliveryMode,
  PaymentSplit,
  PriceModality,
} from "@/lib/mock-data";

export interface PrintableLineItem {
  sku?: string;
  description: string;
  qty: number;
  unitPrice: number;
  isGift?: boolean;
}

export interface DeliveryNotePrintData {
  docType: "NOTA DE ENTREGA" | "COTIZACIÓN";
  folio: string;
  issuedAt: string;
  customerName: string;
  customerDoc?: string;
  customerAddress?: string;
  customerPhone?: string;
  advisorName?: string;
  modality: PriceModality;
  exchangeRate: number;
  validityLabel?: string;
  deliveryMode?: DeliveryMode;
  deliveryDetails?: DeliveryDetails;
  paymentSummary?: string;
  paymentSplits?: PaymentSplit[];
  pendingBalanceUsd?: number;
  casheaOrderCode?: string;
  noChargerAuthorized?: boolean;
  noChargerReason?: string;
  items: PrintableLineItem[];
  totalUsd: number;
  note?: string;
}

export interface DeliveryNotePrintProps {
  paperSize: PaperSize;
  data: DeliveryNotePrintData;
}

export function DeliveryNotePrint({
  paperSize,
  data,
}: DeliveryNotePrintProps) {
  const compact = paperSize === "HALF_LETTER";
  const isQuote = data.docType === "COTIZACIÓN";
  const totalVes = data.totalUsd * data.exchangeRate;

  return (
    <PrintLayout
      paperSize={paperSize}
      title={isQuote ? "Cotización Comercial" : "Nota de Entrega y Venta"}
      folio={data.folio}
      issuedAt={data.issuedAt}
      subtitle="LogiK · Laptops Empresariales Certificadas & Servicio Técnico"
      topAccentBand={isQuote}
    >
      <div className={cn("flex flex-col", compact ? "gap-2.5" : "gap-4")}>
        {/* 1. Cliente y Modalidad */}
        <section className="print-avoid-break grid grid-cols-2 rounded-lg border border-[#CBD5E1] divide-x divide-[#CBD5E1] overflow-hidden">
          <div className={cn(compact ? "p-2.5 space-y-0.5" : "p-3.5 space-y-1")}>
            <p className="font-display font-bold uppercase tracking-wider text-[#0047FF] text-[8.5px]">
              Datos del Cliente
            </p>
            <p className="font-semibold text-[#090D0B]">{data.customerName}</p>
            {data.customerDoc && (
              <p className="text-[#475569]">
                C.I. / RIF:{" "}
                <span className="font-mono text-[#090D0B]">{data.customerDoc}</span>
              </p>
            )}
            {data.customerAddress && (
              <p className="text-[#475569]">
                Dirección:{" "}
                <span className="text-[#090D0B]">{data.customerAddress}</span>
              </p>
            )}
            {data.customerPhone && (
              <p className="text-[#475569]">
                Teléfono:{" "}
                <span className="font-mono text-[#090D0B]">{data.customerPhone}</span>
              </p>
            )}
          </div>

          <div className={cn(compact ? "p-2.5 space-y-0.5" : "p-3.5 space-y-1")}>
            <p className="font-display font-bold uppercase tracking-wider text-[#0047FF] text-[8.5px]">
              Condiciones Comerciales
            </p>
            <p className="text-[#475569]">
              Modalidad:{" "}
              <strong className="font-mono text-[#090D0B]">{data.modality}</strong>
            </p>
            <p className="text-[#475569]">
              Tasa BCV:{" "}
              <span className="font-mono text-[#090D0B] tabular-nums">
                Bs. {data.exchangeRate.toFixed(2)}
              </span>
            </p>
            {data.advisorName && (
              <p className="text-[#475569]">
                Asesor: <span className="text-[#090D0B]">{data.advisorName}</span>
              </p>
            )}
            {data.validityLabel && (
              <p className="text-[#475569]">
                Vigencia:{" "}
                <strong className="text-[#0047FF]">{data.validityLabel}</strong>
              </p>
            )}
            {data.casheaOrderCode && (
              <p className="text-[#475569]">
                Orden Cashea:{" "}
                <strong className="font-mono text-[#090D0B]">
                  {data.casheaOrderCode}
                </strong>
              </p>
            )}
          </div>
        </section>

        {/* 2. Planilla de Entrega (si es Delivery o Envío Nacional) */}
        {!isQuote && data.deliveryMode && data.deliveryMode !== "TIENDA" && (
          <section className="print-avoid-break rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3 space-y-1">
            <p className="font-display font-bold uppercase tracking-wider text-[#0047FF] text-[8.5px]">
              {data.deliveryMode === "DELIVERY"
                ? "Planilla de Delivery Local"
                : "Planilla de Envío Nacional (Encomienda)"}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[#475569]">
              {data.deliveryDetails?.recipientName && (
                <p>
                  Recibe:{" "}
                  <strong className="text-[#090D0B]">
                    {data.deliveryDetails.recipientName}
                  </strong>
                </p>
              )}
              {data.deliveryDetails?.recipientPhone && (
                <p>
                  Teléfono:{" "}
                  <span className="font-mono text-[#090D0B]">
                    {data.deliveryDetails.recipientPhone}
                  </span>
                </p>
              )}
              {data.deliveryDetails?.carrier && (
                <p>
                  Agencia:{" "}
                  <strong className="text-[#090D0B]">
                    {data.deliveryDetails.carrier} ({data.deliveryDetails.shippingType ?? "Cobro en destino"})
                  </strong>
                </p>
              )}
              {data.deliveryDetails?.cityOrZone && (
                <p>
                  Zona / Ciudad:{" "}
                  <span className="text-[#090D0B]">
                    {data.deliveryDetails.cityOrZone}
                  </span>
                </p>
              )}
              {data.deliveryDetails?.address && (
                <p className="col-span-2">
                  Dirección / Oficina:{" "}
                  <span className="text-[#090D0B]">
                    {data.deliveryDetails.address}
                  </span>
                </p>
              )}
            </div>
          </section>
        )}

        {/* 3. Tabla de Ítems */}
        <section className="print-avoid-break rounded-lg border border-[#CBD5E1] overflow-hidden">
          <table className="w-full border-collapse text-left">
            <thead className="bg-[#F8FAFC] border-b border-[#CBD5E1] text-[8.5px] font-semibold uppercase tracking-wider text-[#475569]">
              <tr>
                <th className="px-3 py-1.5">Descripción / SKU</th>
                <th className="px-2 py-1.5 text-right">Cant.</th>
                <th className="px-2 py-1.5 text-right">Precio Unit.</th>
                <th className="px-3 py-1.5 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {data.items.map((item, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-2">
                    <p className="font-semibold text-[#090D0B]">
                      {item.description}{" "}
                      {item.isGift && (
                        <span className="ml-1 rounded border border-[#0047FF]/40 px-1 py-0.5 font-mono text-[8px] font-bold text-[#0047FF]">
                          OBSEQUIO
                        </span>
                      )}
                    </p>
                    {item.sku && (
                      <p className="font-mono text-[8.5px] text-[#475569]">
                        {item.sku}
                      </p>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right font-mono tabular-nums">
                    {item.qty}
                  </td>
                  <td className="px-2 py-2 text-right font-mono tabular-nums">
                    {item.isGift ? "$0.00" : formatCurrency(item.unitPrice)}
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums">
                    {item.isGift
                      ? "$0.00"
                      : formatCurrency(item.unitPrice * item.qty)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totales */}
          <div className="border-t border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2.5 flex items-center justify-between gap-4">
            <div className="space-y-0.5 text-[9px] text-[#475569]">
              {data.paymentSummary && (
                <p>
                  Pago:{" "}
                  <strong className="text-[#090D0B]">
                    {data.paymentSummary}
                  </strong>
                </p>
              )}
              {data.modality === "CASHEA" && (
                <p className="font-mono text-[#0047FF] font-semibold">
                  Cashea: Inicial 40% ({formatCurrency(data.totalUsd * 0.4)}) + 3
                  cuotas de {formatCurrency((data.totalUsd * 0.6) / 3)}
                </p>
              )}
              {data.pendingBalanceUsd && data.pendingBalanceUsd > 0 ? (
                <p className="font-mono font-semibold text-[#B45309]">
                  Cuenta por Cobrar: {formatCurrency(data.pendingBalanceUsd)}
                </p>
              ) : null}
            </div>

            <div className="text-right">
              <p className="text-[8px] font-semibold uppercase tracking-wider text-[#475569]">
                Total Operación
              </p>
              <p className="font-mono text-base font-extrabold tabular-nums text-[#090D0B]">
                {formatCurrency(data.totalUsd)}
              </p>
              <p className="font-mono text-[9px] tabular-nums text-[#475569]">
                Ref. {formatCurrency(totalVes, "VES")}
              </p>
            </div>
          </div>
        </section>

        {/* Desglose de pagos mixtos / parte de pago */}
        {data.paymentSplits && data.paymentSplits.length > 0 && (
          <section className="print-avoid-break rounded-lg border border-[#E2E8F0] px-3 py-2 text-[9px]">
            <p className="font-semibold uppercase tracking-wider text-[#475569] mb-1">
              Detalle de Pagos Recibidos
            </p>
            <div className="space-y-0.5 font-mono">
              {data.paymentSplits.map((sp, i) => (
                <p key={i} className="text-[#090D0B]">
                  • {sp.method}: <strong>{formatCurrency(sp.amountUsd)}</strong>
                  {sp.reference ? ` · Ref: ${sp.reference}` : ""}
                  {sp.tradeInModel
                    ? ` · Equipo: ${sp.tradeInModel} (S/N ${sp.tradeInSerial ?? "N/A"})`
                    : ""}
                </p>
              ))}
            </div>
          </section>
        )}

        {/* Observaciones / Sin Cargador */}
        {(data.note || data.noChargerAuthorized) && (
          <section className="print-avoid-break rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-[9px] text-[#475569] space-y-1">
            {data.noChargerAuthorized && (
              <p className="font-semibold text-[#090D0B]">
                Autorización sin cargador:{" "}
                <span className="font-normal">
                  {data.noChargerReason || "Cliente retiró equipo sin cargador."}
                </span>
              </p>
            )}
            {data.note && (
              <p>
                <strong className="text-[#090D0B]">Observaciones: </strong>
                {data.note}
              </p>
            )}
          </section>
        )}

        {/* Condiciones de Garantía (en Nota de Entrega) */}
        {!isQuote && (
          <section
            className={cn(
              "print-avoid-break rounded-lg border border-[#CBD5E1] bg-[#F8FAFC]",
              compact ? "px-2.5 py-2 space-y-1" : "px-3.5 py-2.5 space-y-1.5"
            )}
          >
            <p className="font-display font-bold uppercase tracking-wider text-[#0047FF] text-[8.5px]">
              Condiciones y Términos de Garantía · LogiK
            </p>
            <ol
              className={cn(
                "list-decimal pl-3.5 text-[#334155] leading-snug space-y-0.5",
                compact ? "text-[7.5px]" : "text-[8.5px]"
              )}
            >
              <li>
                <strong>Cobertura:</strong> Los equipos reacondicionados
                certificados LogiK cuentan con garantía de{" "}
                <strong>180 días</strong> por defectos de hardware (placa base,
                procesador, memoria RAM y almacenamiento). Cargadores, baterías
                y accesorios poseen <strong>30 días</strong> de garantía.
              </li>
              <li>
                <strong>Requisitos indispensables:</strong> Presentar esta Nota
                de Entrega original, el equipo con su{" "}
                <strong>sello de seguridad intacto</strong> y el número de serie
                (S/N) coincidente con el registro de venta.
              </li>
              <li>
                <strong>Exclusiones:</strong> No cubre daños físicos (golpes,
                caídas, pantalla fracturada o bisagras forzadas), derrame de
                líquidos/humedad, fallas eléctricas sin regulador/protector,
                intervención por terceros no autorizados ni fallas de software,
                virus o bloqueos de cuentas/BIOS.
              </li>
              <li>
                <strong>Diagnóstico y conformidad:</strong> Toda garantía pasa
                por evaluación en nuestro Laboratorio Técnico (24–72h hábiles).
                Al firmar <em>&ldquo;Recibí Conforme&rdquo;</em>, el cliente
                declara haber revisado el equipo y aceptado estas condiciones.
              </li>
            </ol>
          </section>
        )}

        {/* Firmas (solo en Nota de Entrega) */}
        {!isQuote && (
          <section
            className={cn(
              "print-avoid-break grid grid-cols-2 gap-8",
              compact ? "pt-6" : "pt-10"
            )}
          >
            <div className="text-center border-t border-[#090D0B] pt-1.5">
              <p className="font-semibold text-[#090D0B]">Recibí Conforme</p>
              <p className="text-[8.5px] text-[#475569]">
                Firma del Cliente · C.I. {data.customerDoc || "_____________"}
              </p>
            </div>
            <div className="text-center border-t border-[#090D0B] pt-1.5">
              <p className="font-semibold text-[#090D0B]">Despachado por LogiK</p>
              <p className="text-[8.5px] text-[#475569]">
                {data.advisorName || "Asesor LogiK"}
              </p>
            </div>
          </section>
        )}
      </div>
    </PrintLayout>
  );
}
