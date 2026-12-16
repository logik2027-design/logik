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
  type ServiceIntakeData,
  type WarrantyCertificateData,
} from "@/components/print";
import { useStore } from "@/components/store/StoreProvider";
import { cn } from "@/lib/utils";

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

const SAMPLE_WARRANTY_DATA: WarrantyCertificateData = {
  folio: "#LGK-GR-0482",
  issuedAt: "29/11/2026 · 11:30 AM",
  customerName: "Andrés Eduardo Villalobos",
  customerId: "V-24.819.302",
  coveredItem:
    "Lenovo ThinkPad T14 Gen 2 · Intel Core i5-1145G7 · 16GB RAM · 512GB NVMe (Refurbished Grado A+)",
  serial: "PF3X92KL-8410",
  invoiceNumber: "FAC-004892",
  issueDate: "29/11/2026",
  durationLabel: "6 Meses (180 Días)",
  expirationDate: "28/05/2027",
  authorizedBy: "Dirección Técnica LogiK",
  supportChannel: "wa.me/584125550100 · @logik.tech",
};

const SAMPLE_DISPATCH_DATA: DispatchOrderData = {
  dispatchNumber: "DSP-LGK-0284",
  issuedAt: "16/12/2026 · 10:15 AM",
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
  notes: "Equipo embalado en caja doble pared con protección antiestática y precinto de seguridad LogiK.",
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

export default function PrintCenterPage() {
  const { exchangeRate } = useStore();
  const [activeTab, setActiveTab] =
    React.useState<DocumentTab>("invoice_quote");
  const [paperSize, setPaperSize] = React.useState<PaperSize>("A4");
  const [dualCopy, setDualCopy] = React.useState<boolean>(false);

  const sampleInvoiceQuoteData: DeliveryNotePrintData = {
    docType: "COTIZACIÓN",
    folio: "PRE-LGK-0194",
    issuedAt: new Date().toLocaleString("es-VE"),
    customerName: "Estudio Arquitectura AR C.A.",
    customerDoc: "J-40192837-5",
    customerPhone: "+58 412-555-0194",
    advisorName: "Camila Rojas",
    modality: "REGULAR",
    exchangeRate,
    validityLabel: "48 horas · Incluye IVA 16%",
    paymentSummary: "Pago Mixto (Zelle + Pago Móvil + Parte de Pago Trade-in)",
    paymentSplits: [
      { method: "Zelle", amountUsd: 240, reference: "ZLL-994012" },
      { method: "Pago Móvil", amountUsd: 115, reference: "PM-849201" },
      {
        method: "Parte de Pago",
        amountUsd: 150,
        tradeInModel: "HP ProBook 440 G7",
        tradeInSerial: "5CG0192AB",
      },
    ],
    items: [
      {
        sku: "SKU-LNV-T14G2-I5 · S/N PF3X92KL-8410",
        description: "Lenovo ThinkPad T14 Gen 2 · Core i5 · 16GB · 512GB NVMe (Grado A+)",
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
    totalUsd: 505,
    note: "Base Imponible: $435.34 · IVA 16%: $69.66 · RIF Emisor: J-50482910-3.",
  };

  const sampleDeliveryNoteData: DeliveryNotePrintData = {
    docType: "NOTA DE ENTREGA",
    folio: "FAC-004895",
    issuedAt: new Date().toLocaleString("es-VE"),
    customerName: "Andrés Eduardo Villalobos",
    customerDoc: "V-24.819.302",
    customerPhone: "+58 412-555-0194",
    advisorName: "Camila Rojas",
    modality: "DIVISAS",
    exchangeRate,
    deliveryMode: "TIENDA",
    paymentSummary: "Pago Mixto (Efectivo USD + Pago Móvil)",
    paymentSplits: [
      { method: "Efectivo USD", amountUsd: 250 },
      { method: "Pago Móvil", amountUsd: 130, reference: "REF-849201" },
    ],
    items: [
      {
        sku: "SKU-LNV-T14G2-I5 · S/N PF3X92KL-8410",
        description: "Lenovo ThinkPad T14 Gen 2 · Core i5 · 16GB RAM · 512GB NVMe (Grado A+)",
        qty: 1,
        unitPrice: 380,
      },
      {
        sku: "ACC-BOLSO-14",
        description: "Funda Protectora Neopreno 14\"",
        qty: 1,
        unitPrice: 0,
        isGift: true,
      },
    ],
    totalUsd: 380,
    note: "Checklist conformidad verificado: cargador original 65W, batería 92%, bisagras y pantalla OK.",
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Control Toolbar (Oculta al imprimir) */}
      <div className="print:hidden rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(10,10,10,0.04)] space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1>Centro de Impresión LogiK</h1>
            <p className="mt-0.5 text-sm text-[#475569]">
              Formatos oficiales optimizados para impresión láser B/N o color en
              A4 y Media Carta.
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

      {/* Área de Simulación Visual de Hoja (Fondo #F1F5F9 en pantalla, puro #FFFFFF al imprimir) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 sm:p-8 overflow-x-auto print:rounded-none print:border-0 print:bg-white print:p-0 print:overflow-visible">
        <div className="mx-auto w-fit print:w-auto">
          {activeTab === "invoice_quote" && (
            <DeliveryNotePrint
              paperSize={paperSize}
              data={sampleInvoiceQuoteData}
            />
          )}

          {activeTab === "delivery_note" && (
            <DeliveryNotePrint
              paperSize={paperSize}
              data={sampleDeliveryNoteData}
            />
          )}

          {activeTab === "dispatch" && (
            <DispatchOrderPrint
              paperSize={paperSize}
              data={SAMPLE_DISPATCH_DATA}
            />
          )}

          {activeTab === "intake" && (
            <ServiceIntakePrint
              paperSize={paperSize}
              dualCopy={dualCopy}
              data={SAMPLE_INTAKE_DATA}
            />
          )}

          {activeTab === "warranty" && (
            <WarrantyCertificatePrint
              paperSize={paperSize}
              data={SAMPLE_WARRANTY_DATA}
            />
          )}
        </div>
      </div>
    </div>
  );
}
