"use client";

import * as React from "react";
import {
  Printer,
  Wrench,
  ShieldCheck,
  Copy,
  FileText,
  Receipt,
  Truck,
  Tag,
  PenSquare,
  Plus,
  Trash2,
  RotateCcw,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui";
import {
  DeliveryNotePrint,
  DispatchOrderPrint,
  ServiceIntakePrint,
  WarrantyCertificatePrint,
  type DeliveryNotePrintData,
  type DispatchOrderData,
  type PaperSize,
  type PrintableLineItem,
  type ServiceIntakeData,
  type WarrantyCertificateData,
} from "@/components/print";
import { useStore } from "@/components/store/StoreProvider";
import { cn, formatCurrency } from "@/lib/utils";
import type { PriceModality } from "@/lib/mock-data";

type DocumentTab =
  | "invoice_quote"
  | "delivery_note"
  | "dispatch"
  | "intake"
  | "warranty";

const SAMPLE_INTAKE_DATA: ServiceIntakeData = {
  folio: "#LGK-ST-0148",
  issuedAt: "29/11/2026 · 10:42 AM",
  customer: {
    fullName: "Andrés Eduardo Villalobos",
    idNumber: "V-24.819.302",
    phone: "+58 412-555-0194",
    email: "a.villalobos@estudio-ar.com",
  },
  device: {
    type: "Laptop",
    brandModel: "Lenovo ThinkPad T14 Gen 2",
    serial: "PF3X92KL-8410",
    passwordNote: "Sin clave / Cliente no autoriza",
  },
  accessories: {
    originalCharger: true,
    powerCable: true,
    bagOrSleeve: false,
    batteryPresent: true,
    completeScrews: true,
  },
  aestheticNotes:
    "Leves marcas de uso en tapa superior y brillo mínimo en barra espaciadora. Pantalla y bisagras en buen estado.",
  reportedIssue:
    "El equipo se calienta durante videollamadas prolongadas y el puerto USB-C principal presenta intermitencia al cargar.",
  initialDiagnosis:
    "Ingreso para diagnóstico de circuito de carga USB-C, limpieza de sistema térmico y reemplazo de pasta térmica.",
  diagnosticCost: "$15.00 USD",
  estimatedBudget: "Por confirmar",
  estimatedResponseDate: "01/12/2026",
  technicianName: "Marco Rojas",
};

const INITIAL_WARRANTY_DATA: WarrantyCertificateData = {
  folio: "#LGK-GR-0482",
  issuedAt: new Date().toLocaleString("es-VE"),
  customerName: "Andrés Eduardo Villalobos",
  customerId: "V-24.819.302",
  coveredItem:
    "Lenovo ThinkPad T14 Gen 2 · Intel Core i5-1145G7 · 16GB RAM · 512GB NVMe (Refurbished Grado A+)",
  serial: "PF3X92KL-8410",
  invoiceNumber: "FAC-004892",
  issueDate: new Date().toLocaleDateString("es-VE"),
  durationLabel: "6 Meses (180 Días)",
  expirationDate: new Date(
    Date.now() + 180 * 24 * 60 * 60 * 1000
  ).toLocaleDateString("es-VE"),
  authorizedBy: "Dirección Técnica LogiK",
  supportChannel: "wa.me/584125550100 · @logik.tech",
};

const INITIAL_DISPATCH_DATA: DispatchOrderData = {
  dispatchNumber: "DSP-LGK-0284",
  issuedAt: new Date().toLocaleString("es-VE"),
  originBranch: "Sede Principal (Caracas)",
  destination: "Valencia, Edo. Carabobo · Agencia MRW Av. Bolívar",
  recipientName: "Inversiones TecnoSur C.A. (Atte. Carlos Méndez)",
  recipientPhone: "+58 414-555-8291",
  courierName: "MRW Express Nacional",
  trackingGuide: "MRW-884920145",
  securitySealCode: "SEAL-LGK-7741",
  shippingCondition: "Prepagado",
  packages: [
    {
      bundleNumber: "B-01",
      sku: "SKU-LNV-T14G2-I5",
      serial: "PF3X92KL-8410",
      description: "Lenovo ThinkPad T14 Gen 2 (Grado A+) + Cargador 65W",
      qty: 1,
      weightKg: "2.3 kg",
    },
    {
      bundleNumber: "B-02",
      sku: "SKU-DEL-L5420-I5",
      serial: "DL5420-901A",
      description: "Dell Latitude 5420 (Grado A+) + Funda Neopreno",
      qty: 1,
      weightKg: "2.4 kg",
    },
  ],
  warehouseClerk: "José Gregorio Méndez",
  notes:
    "Equipo embalado en caja doble pared con protección antiestática y precinto de seguridad LogiK.",
};

interface EditableCommercialDoc {
  folio: string;
  customerName: string;
  customerDoc: string;
  customerAddress: string;
  customerPhone: string;
  advisorName: string;
  modality: PriceModality;
  validityLabel: string;
  paymentSummary: string;
  note: string;
  items: PrintableLineItem[];
}

const INITIAL_DELIVERY_DOC: EditableCommercialDoc = {
  folio: "NE-LGK-0001",
  customerName: "TEKIO ELECTRONICS 2024 CA",
  customerDoc: "J-50637518-4",
  customerAddress: "CC FREEMARKET",
  customerPhone: "",
  advisorName: "Administración LogiK",
  modality: "DIVISAS",
  validityLabel: "",
  paymentSummary: "Contado / Divisas",
  note: "Entrega de 23 unidades de Memoria RAM 8GB verificadas y conformes.",
  items: [
    {
      sku: "SKU-RAM-8GB",
      description: "MEMORIA RAM 8GB",
      qty: 23,
      unitPrice: 40,
    },
  ],
};

const INITIAL_QUOTE_DOC: EditableCommercialDoc = {
  folio: "PRE-LGK-0194",
  customerName: "Estudio Arquitectura AR C.A.",
  customerDoc: "J-40192837-5",
  customerAddress: "Caracas",
  customerPhone: "+58 412-555-0194",
  advisorName: "Camila Rojas",
  modality: "REGULAR",
  validityLabel: "48 horas · Incluye IVA 16%",
  paymentSummary: "Pago Mixto (Zelle + Pago Móvil + Parte de Pago Trade-in)",
  note: "Base Imponible + IVA 16% · RIF Emisor: J-50482910-3.",
  items: [
    {
      sku: "SKU-LNV-T14G2-I5 · S/N PF3X92KL-8410",
      description:
        "Lenovo ThinkPad T14 Gen 2 · Core i5 · 16GB · 512GB NVMe (Grado A+)",
      qty: 1,
      unitPrice: 465,
    },
    {
      sku: "SKU-CHG-USBC-65W",
      description: "Cargador Original USB-C 65W Certificado",
      qty: 1,
      unitPrice: 40,
    },
  ],
};

const TABS: {
  id: DocumentTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "invoice_quote", label: "1. Factura / Presupuesto", icon: Receipt },
  { id: "delivery_note", label: "2. Nota de Entrega", icon: FileText },
  { id: "dispatch", label: "3. Orden de Despacho", icon: Truck },
  { id: "intake", label: "4. Orden Servicio Técnico", icon: Wrench },
  { id: "warranty", label: "5. Certificado Garantía", icon: ShieldCheck },
];

const INPUT_CLASS =
  "w-full rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2 text-xs text-[#090D0B] focus:border-[#0047FF] focus:bg-white focus:outline-none transition-colors";

export default function PrintCenterPage() {
  const { exchangeRate } = useStore();
  const [activeTab, setActiveTab] =
    React.useState<DocumentTab>("delivery_note");
  const [paperSize, setPaperSize] = React.useState<PaperSize>("A4");
  const [dualCopy, setDualCopy] = React.useState<boolean>(false);
  const [editorOpen, setEditorOpen] = React.useState<boolean>(false);

  const [deliveryDoc, setDeliveryDoc] =
    React.useState<EditableCommercialDoc>(INITIAL_DELIVERY_DOC);
  const [quoteDoc, setQuoteDoc] =
    React.useState<EditableCommercialDoc>(INITIAL_QUOTE_DOC);
  const [dispatchData, setDispatchData] =
    React.useState<DispatchOrderData>(INITIAL_DISPATCH_DATA);
  const [warrantyData, setWarrantyData] =
    React.useState<WarrantyCertificateData>(INITIAL_WARRANTY_DATA);

  const isCommercialTab =
    activeTab === "delivery_note" || activeTab === "invoice_quote";
  const currentCommercial =
    activeTab === "delivery_note" ? deliveryDoc : quoteDoc;
  const setCurrentCommercial =
    activeTab === "delivery_note" ? setDeliveryDoc : setQuoteDoc;

  const calcTotal = (items: PrintableLineItem[]) =>
    items.reduce(
      (sum, item) => sum + (item.isGift ? 0 : Number(item.qty) * Number(item.unitPrice)),
      0
    );

  const deliveryTotalUsd = calcTotal(deliveryDoc.items);
  const quoteTotalUsd = calcTotal(quoteDoc.items);

  const liveInvoiceQuoteData: DeliveryNotePrintData = {
    docType: "COTIZACIÓN",
    folio: quoteDoc.folio,
    issuedAt: new Date().toLocaleString("es-VE"),
    customerName: quoteDoc.customerName || "Cliente",
    customerDoc: quoteDoc.customerDoc || undefined,
    customerAddress: quoteDoc.customerAddress || undefined,
    customerPhone: quoteDoc.customerPhone || undefined,
    advisorName: quoteDoc.advisorName || undefined,
    modality: quoteDoc.modality,
    exchangeRate,
    validityLabel: quoteDoc.validityLabel || undefined,
    paymentSummary: quoteDoc.paymentSummary || undefined,
    items: quoteDoc.items,
    totalUsd: quoteTotalUsd,
    note: quoteDoc.note || undefined,
  };

  const liveDeliveryNoteData: DeliveryNotePrintData = {
    docType: "NOTA DE ENTREGA",
    folio: deliveryDoc.folio,
    issuedAt: new Date().toLocaleString("es-VE"),
    customerName: deliveryDoc.customerName || "Cliente",
    customerDoc: deliveryDoc.customerDoc || undefined,
    customerAddress: deliveryDoc.customerAddress || undefined,
    customerPhone: deliveryDoc.customerPhone || undefined,
    advisorName: deliveryDoc.advisorName || undefined,
    modality: deliveryDoc.modality,
    exchangeRate,
    deliveryMode: "TIENDA",
    paymentSummary:
      deliveryDoc.paymentSummary ||
      `Contado / Divisas (${formatCurrency(deliveryTotalUsd)})`,
    items: deliveryDoc.items,
    totalUsd: deliveryTotalUsd,
    note: deliveryDoc.note || undefined,
  };

  const handleUpdateCommercialItem = (
    idx: number,
    patch: Partial<PrintableLineItem>
  ) => {
    setCurrentCommercial((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleAddCommercialItem = () => {
    setCurrentCommercial((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { sku: "", description: "", qty: 1, unitPrice: 0 },
      ],
    }));
  };

  const handleRemoveCommercialItem = (idx: number) => {
    setCurrentCommercial((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((_, i) => i !== idx)
          : prev.items,
    }));
  };

  const handleResetBlankCommercial = () => {
    const nextNum = String(Math.floor(1000 + Math.random() * 9000));
    const prefix = activeTab === "delivery_note" ? "NE-LGK-" : "PRE-LGK-";
    setCurrentCommercial({
      folio: `${prefix}${nextNum}`,
      customerName: "",
      customerDoc: "",
      customerAddress: "",
      customerPhone: "",
      advisorName: "Administración LogiK",
      modality: "DIVISAS",
      validityLabel:
        activeTab === "invoice_quote" ? "48 horas · Sujeto a disponibilidad" : "",
      paymentSummary: "Contado / Divisas",
      note: "",
      items: [{ sku: "", description: "", qty: 1, unitPrice: 0 }],
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Control Toolbar (Oculta al imprimir) */}
      <div className="print:hidden rounded-2xl border border-[#E2E8F0] bg-white/95 p-4 sm:p-5 shadow-[0_1px_3px_rgba(10,10,10,0.04)] space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1>Centro de Impresión LogiK</h1>
            <p className="mt-0.5 text-sm text-[#475569]">
              Crea, edita e imprime tus 5 formatos corporativos en A4 y Media Carta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Selector de tamaño de papel */}
            <div
              className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-1"
              role="group"
              aria-label="Tamaño de papel"
            >
              <button
                type="button"
                onClick={() => setPaperSize("A4")}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all",
                  paperSize === "A4"
                    ? "bg-[#090D0B] text-white"
                    : "text-[#475569] hover:text-[#090D0B]"
                )}
              >
                A4 (210×297mm)
              </button>
              <button
                type="button"
                onClick={() => setPaperSize("HALF_LETTER")}
                className={cn(
                  "rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-all",
                  paperSize === "HALF_LETTER"
                    ? "bg-[#090D0B] text-white"
                    : "text-[#475569] hover:text-[#090D0B]"
                )}
              >
                Media Carta (140×216mm)
              </button>
            </div>

            {activeTab !== "intake" && (
              <Button
                variant={editorOpen ? "primary" : "secondary"}
                size="sm"
                shape="pill"
                onClick={() => setEditorOpen((v) => !v)}
              >
                <PenSquare className="h-3.5 w-3.5" />
                {editorOpen ? "Ocultar Editor" : "Editar / Crear Documento"}
                {editorOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </Button>
            )}

            <Link href="/print-center/etiquetas">
              <Button variant="secondary" size="sm" shape="pill">
                <Tag className="h-3.5 w-3.5" />
                Etiquetas S/N
              </Button>
            </Link>
            <Button variant="primary" shape="pill" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
              Imprimir / Guardar PDF
            </Button>
          </div>
        </div>

        {/* Pestañas de documentos + Toggle Doble Copia */}
        <div className="flex flex-col gap-3 border-t border-[#F1F5F9] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all",
                    isSelected
                      ? "border-[#0047FF] bg-[#EBF1FF] text-[#0047FF]"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F6F8FB] hover:text-[#090D0B]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "intake" && paperSize === "A4" && (
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] px-3 py-2 text-xs font-semibold text-[#090D0B] select-none">
              <input
                type="checkbox"
                checked={dualCopy}
                onChange={(e) => setDualCopy(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0047FF]"
              />
              <Copy className="h-3.5 w-3.5 text-[#0047FF]" />
              <span>Modo Doble Copia (Original Taller / Copia Cliente)</span>
            </label>
          )}
        </div>
      </div>

      {/* Editor Rápido Interactivo (oculto al imprimir) */}
      {editorOpen && activeTab !== "intake" && (
        <div className="print:hidden rounded-2xl border border-[#0047FF]/30 bg-white/95 p-5 shadow-[0_4px_20px_rgba(0,71,255,0.06)] space-y-5">
          {isCommercialTab && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                <div>
                  <h2 className="text-sm font-bold text-[#090D0B]">
                    Editor Rápido ·{" "}
                    {activeTab === "delivery_note"
                      ? "Nota de Entrega"
                      : "Factura / Presupuesto"}
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Los cambios se reflejan en tiempo real en la hoja inferior antes de imprimir o guardar en PDF.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#EBF1FF] px-3 py-1.5 font-mono text-xs font-bold tabular-nums text-[#0047FF]">
                    Total: {formatCurrency(calcTotal(currentCommercial.items))} · Bs.{" "}
                    {(calcTotal(currentCommercial.items) * exchangeRate).toLocaleString(
                      "es-VE",
                      { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                    )}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    shape="pill"
                    onClick={handleResetBlankCommercial}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Nueva en Blanco
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Folio / N° Documento
                  </label>
                  <input
                    type="text"
                    value={currentCommercial.folio}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        folio: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono font-semibold")}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Nombre / Razón Social del Cliente
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. TEKIO ELECTRONICS 2024 CA"
                    value={currentCommercial.customerName}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        customerName: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    C.I. / RIF
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. J-50637518-4"
                    value={currentCommercial.customerDoc}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        customerDoc: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Dirección Fiscal / Entrega
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. CC FREEMARKET"
                    value={currentCommercial.customerAddress}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        customerAddress: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Teléfono (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="+58 412-..."
                    value={currentCommercial.customerPhone}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        customerPhone: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Modalidad de Precio
                  </label>
                  <select
                    value={currentCommercial.modality}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        modality: e.target.value as PriceModality,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="DIVISAS">DIVISAS (Promo)</option>
                    <option value="REGULAR">REGULAR (Bs / BCV)</option>
                    <option value="CASHEA">CASHEA</option>
                    <option value="MIXTO">MIXTO</option>
                  </select>
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Resumen de Pago
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Contado / Divisas"
                    value={currentCommercial.paymentSummary}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        paymentSummary: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Observaciones / Nota
                  </label>
                  <input
                    type="text"
                    placeholder="Notas adicionales para la impresión..."
                    value={currentCommercial.note}
                    onChange={(e) =>
                      setCurrentCommercial((prev) => ({
                        ...prev,
                        note: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              {/* Ítems dinámicos */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#090D0B]">
                    Ítems del Documento
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    shape="pill"
                    onClick={handleAddCommercialItem}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Agregar Ítem
                  </Button>
                </div>

                <div className="space-y-2">
                  {currentCommercial.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 sm:grid-cols-12 items-center"
                    >
                      <input
                        type="text"
                        placeholder="SKU / Serial"
                        value={item.sku ?? ""}
                        onChange={(e) =>
                          handleUpdateCommercialItem(idx, {
                            sku: e.target.value,
                          })
                        }
                        className={cn(INPUT_CLASS, "sm:col-span-2 font-mono bg-white")}
                      />
                      <input
                        type="text"
                        placeholder="Descripción del equipo o repuesto"
                        value={item.description}
                        onChange={(e) =>
                          handleUpdateCommercialItem(idx, {
                            description: e.target.value,
                          })
                        }
                        className={cn(INPUT_CLASS, "sm:col-span-5 bg-white")}
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder="Cant."
                        value={item.qty}
                        onChange={(e) =>
                          handleUpdateCommercialItem(idx, {
                            qty: Math.max(1, Number(e.target.value) || 1),
                          })
                        }
                        className={cn(
                          INPUT_CLASS,
                          "sm:col-span-1 font-mono text-center bg-white"
                        )}
                      />
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="Precio $"
                        value={item.unitPrice}
                        onChange={(e) =>
                          handleUpdateCommercialItem(idx, {
                            unitPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={cn(
                          INPUT_CLASS,
                          "sm:col-span-2 font-mono text-right bg-white"
                        )}
                      />
                      <div className="sm:col-span-1 text-right font-mono text-xs font-bold tabular-nums text-[#090D0B]">
                        {formatCurrency(item.qty * item.unitPrice)}
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveCommercialItem(idx)}
                          disabled={currentCommercial.items.length === 1}
                          className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#FFF1F2] hover:text-[#BE123C] disabled:opacity-30"
                          title="Eliminar ítem"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "dispatch" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-[#090D0B] border-b border-[#E2E8F0] pb-2">
                Editor Rápido · Orden de Despacho
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    N° Despacho
                  </label>
                  <input
                    type="text"
                    value={dispatchData.dispatchNumber}
                    onChange={(e) =>
                      setDispatchData((p) => ({
                        ...p,
                        dispatchNumber: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono font-semibold")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Courier / Transporte
                  </label>
                  <input
                    type="text"
                    value={dispatchData.courierName}
                    onChange={(e) =>
                      setDispatchData((p) => ({
                        ...p,
                        courierName: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    N° Guía
                  </label>
                  <input
                    type="text"
                    value={dispatchData.trackingGuide}
                    onChange={(e) =>
                      setDispatchData((p) => ({
                        ...p,
                        trackingGuide: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Precinto de Seguridad
                  </label>
                  <input
                    type="text"
                    value={dispatchData.securitySealCode}
                    onChange={(e) =>
                      setDispatchData((p) => ({
                        ...p,
                        securitySealCode: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Destinatario
                  </label>
                  <input
                    type="text"
                    value={dispatchData.recipientName}
                    onChange={(e) =>
                      setDispatchData((p) => ({
                        ...p,
                        recipientName: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Destino / Agencia
                  </label>
                  <input
                    type="text"
                    value={dispatchData.destination}
                    onChange={(e) =>
                      setDispatchData((p) => ({
                        ...p,
                        destination: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "warranty" && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-[#090D0B] border-b border-[#E2E8F0] pb-2">
                Editor Rápido · Certificado de Garantía (180 Días)
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Folio
                  </label>
                  <input
                    type="text"
                    value={warrantyData.folio}
                    onChange={(e) =>
                      setWarrantyData((p) => ({ ...p, folio: e.target.value }))
                    }
                    className={cn(INPUT_CLASS, "font-mono font-semibold")}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Titular / Cliente
                  </label>
                  <input
                    type="text"
                    value={warrantyData.customerName}
                    onChange={(e) =>
                      setWarrantyData((p) => ({
                        ...p,
                        customerName: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Cédula / RIF
                  </label>
                  <input
                    type="text"
                    value={warrantyData.customerId}
                    onChange={(e) =>
                      setWarrantyData((p) => ({
                        ...p,
                        customerId: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Equipo Cubierto
                  </label>
                  <input
                    type="text"
                    value={warrantyData.coveredItem}
                    onChange={(e) =>
                      setWarrantyData((p) => ({
                        ...p,
                        coveredItem: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Serial (S/N)
                  </label>
                  <input
                    type="text"
                    value={warrantyData.serial}
                    onChange={(e) =>
                      setWarrantyData((p) => ({ ...p, serial: e.target.value }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                    Factura / Nota Asociada
                  </label>
                  <input
                    type="text"
                    value={warrantyData.invoiceNumber}
                    onChange={(e) =>
                      setWarrantyData((p) => ({
                        ...p,
                        invoiceNumber: e.target.value,
                      }))
                    }
                    className={cn(INPUT_CLASS, "font-mono")}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Área de Simulación Visual de Hoja (Fondo #F1F5F9 en pantalla, puro #FFFFFF al imprimir) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9]/85 p-4 sm:p-8 overflow-x-auto print:rounded-none print:border-0 print:bg-white print:p-0 print:overflow-visible">
        <div className="mx-auto w-fit print:w-auto">
          {activeTab === "invoice_quote" && (
            <DeliveryNotePrint
              paperSize={paperSize}
              data={liveInvoiceQuoteData}
            />
          )}

          {activeTab === "delivery_note" && (
            <DeliveryNotePrint
              paperSize={paperSize}
              data={liveDeliveryNoteData}
            />
          )}

          {activeTab === "dispatch" && (
            <DispatchOrderPrint paperSize={paperSize} data={dispatchData} />
          )}

          {activeTab === "intake" && (
            <ServiceIntakePrint
              paperSize={paperSize}
              dualCopy={dualCopy && paperSize === "A4"}
              data={SAMPLE_INTAKE_DATA}
            />
          )}

          {activeTab === "warranty" && (
            <WarrantyCertificatePrint
              paperSize={paperSize}
              data={warrantyData}
            />
          )}
        </div>
      </div>
    </div>
  );
}
