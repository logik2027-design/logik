"use client";

import * as React from "react";
import {
  Printer,
  Wrench,
  ClipboardCheck,
  ShieldCheck,
  Copy,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui";
import {
  DeliveryNotePrint,
  ServiceIntakePrint,
  RefurbishedCertPrint,
  WarrantyCertificatePrint,
  type DeliveryNotePrintData,
  type PaperSize,
  type ServiceIntakeData,
  type RefurbishedCertData,
  type WarrantyCertificateData,
} from "@/components/print";
import { useStore } from "@/components/store/StoreProvider";
import { cn } from "@/lib/utils";

type DocumentTab = "delivery_note" | "intake" | "refurbished" | "warranty";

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

const SAMPLE_REFURBISHED_DATA: RefurbishedCertData = {
  folio: "#LGK-CR-0319",
  issuedAt: "29/11/2026 · 11:15 AM",
  model: "Lenovo ThinkPad T14 Gen 2 (Empresarial)",
  serial: "PF3X92KL-8410",
  sku: "SKU-LNV-T14G2-I5",
  grade: "GRADO A+",
  specs: {
    processor: "Intel Core i5-1145G7 (4C/8T · 4.4GHz)",
    ram: "16GB DDR4 3200MHz (Dual Channel)",
    storage: "512GB NVMe PCIe Gen3 (Salud 98%)",
    display: '14.0" FHD IPS (1920×1080) Antirreflejo',
    graphics: "Intel Iris Xe Graphics",
    battery: "92% Capacidad Real · 118 ciclos",
  },
  inspections: [
    {
      number: 1,
      label: "Diagnóstico electrónico de placa base",
      result: "APROBADO",
      note: "Voltajes VRM y puertos USB-C / Thunderbolt estables.",
    },
    {
      number: 2,
      label: "Limpieza interna profunda de chasis y ventilación",
      result: "APROBADO",
      note: "Disipador y turbina libres de polvo y obstrucciones.",
    },
    {
      number: 3,
      label: "Cambio de pasta térmica de alto rendimiento",
      result: "APROBADO",
      note: "Aplicación nueva de compuesto térmico Arctic MX-4.",
    },
    {
      number: 4,
      label: "Prueba de estrés térmico de CPU",
      result: "74°C MÁX",
      note: "45 min de carga sostenida sin thermal throttling.",
    },
    {
      number: 5,
      label: "Test de memoria RAM",
      result: "0 ERRORES",
      note: "Ciclo completo MemTest verificado en 16GB.",
    },
    {
      number: 6,
      label: "Diagnóstico de salud SSD/NVMe",
      result: "98% SMART",
      note: "Sin sectores reasignados; lectura secuencial óptima.",
    },
    {
      number: 7,
      label: "Verificación de batería y prueba de carga",
      result: "92% SALUD",
      note: "Carga rápida 65W estable y descarga lineal.",
    },
    {
      number: 8,
      label: "Revisión de pantalla y bisagras",
      result: "APROBADO",
      note: "0 píxeles muertos, sin manchas; bisagras firmes.",
    },
    {
      number: 9,
      label: "Teclado, touchpad, cámara, audio y Wi-Fi",
      result: "APROBADO",
      note: "Retroiluminación, Wi-Fi 6 y Bluetooth probados.",
    },
    {
      number: 10,
      label: "Cargador verificado y SO limpio",
      result: "APROBADO",
      note: "Cargador USB-C 65W original y drivers actualizados.",
    },
  ],
  certifierName: "Ing. Marco Rojas",
  certificationDate: "29/11/2026",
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

const TABS: {
  id: DocumentTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "delivery_note", label: "Nota de Entrega (Garantía)", icon: FileText },
  { id: "intake", label: "Orden de Servicio", icon: Wrench },
  { id: "refurbished", label: "Checklist Refurbished", icon: ClipboardCheck },
  { id: "warranty", label: "Certificado de Garantía", icon: ShieldCheck },
];

export default function PrintCenterPage() {
  const { exchangeRate } = useStore();
  const [activeTab, setActiveTab] =
    React.useState<DocumentTab>("delivery_note");
  const [paperSize, setPaperSize] = React.useState<PaperSize>("A4");
  const [dualCopy, setDualCopy] = React.useState<boolean>(false);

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
    note: "Equipo entregado con cargador original USB-C 65W verificado en mostrador.",
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Control Toolbar (Oculta al imprimir) */}
      <div className="print:hidden rounded-2xl border border-[#DCE1DD] bg-white p-4 sm:p-5 shadow-[0_1px_3px_rgba(10,10,10,0.04)] space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1>Centro de Impresión LogiK</h1>
            <p className="mt-0.5 text-sm text-[#4B5550]">
              Formatos oficiales optimizados para impresión láser B/N o color en
              A4 y Media Carta.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Selector de tamaño de papel */}
            <div
              className="inline-flex rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-1"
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
                    : "text-[#4B5550] hover:text-[#090D0B]"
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
                    : "text-[#4B5550] hover:text-[#090D0B]"
                )}
              >
                Media Carta (140×216mm)
              </button>
            </div>

            <Button variant="primary" shape="pill" onClick={handlePrint}>
              <Printer className="h-4 w-4" />
              Imprimir / Guardar PDF
            </Button>
          </div>
        </div>

        {/* Pestañas de documentos + Toggle Doble Copia */}
        <div className="flex flex-col gap-3 border-t border-[#ECEFED] pt-4 sm:flex-row sm:items-center sm:justify-between">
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
                      ? "border-[#B6FF00] bg-[#F2FFD6] text-[#2D5A00]"
                      : "border-[#DCE1DD] bg-white text-[#4B5550] hover:bg-[#F7F8F7] hover:text-[#090D0B]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "intake" && paperSize === "A4" && (
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3 py-2 text-xs font-semibold text-[#090D0B] select-none">
              <input
                type="checkbox"
                checked={dualCopy}
                onChange={(e) => setDualCopy(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#B6FF00]"
              />
              <Copy className="h-3.5 w-3.5 text-[#2D5A00]" />
              <span>Modo Doble Copia (Original Taller / Copia Cliente)</span>
            </label>
          )}
        </div>
      </div>

      {/* Área de Simulación Visual de Hoja (Fondo #ECEFED en pantalla, puro #FFFFFF al imprimir) */}
      <div className="rounded-2xl border border-[#DCE1DD] bg-[#ECEFED] p-4 sm:p-8 overflow-x-auto print:rounded-none print:border-0 print:bg-white print:p-0 print:overflow-visible">
        <div className="mx-auto w-fit print:w-auto">
          {activeTab === "delivery_note" && (
            <DeliveryNotePrint
              paperSize={paperSize}
              data={sampleDeliveryNoteData}
            />
          )}

          {activeTab === "intake" && (
            <ServiceIntakePrint
              paperSize={paperSize}
              dualCopy={dualCopy}
              data={SAMPLE_INTAKE_DATA}
            />
          )}

          {activeTab === "refurbished" && (
            <RefurbishedCertPrint
              paperSize={paperSize}
              data={SAMPLE_REFURBISHED_DATA}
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
