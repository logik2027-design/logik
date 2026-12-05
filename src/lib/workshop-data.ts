import type { ServiceOrderStatus } from "@/components/logik";

export type OrderPriority = "Urgente" | "Normal";

export interface DiagnosticEntry {
  id: string;
  timestamp: string;
  author: string;
  visibility: "public" | "internal";
  message: string;
  photos?: { label: string; url: string }[];
}

export interface QuoteLine {
  id: string;
  concept: string;
  qty: number;
  unitPrice: number;
}

export interface WorkshopOrder {
  id: string; // e.g. "LGK-ST-0148"
  folio: string; // e.g. "#LGK-ST-0148"
  status: ServiceOrderStatus;
  priority: OrderPriority;
  createdAt: string;
  elapsedLabel: string;
  technician: {
    name: string;
    initials: string;
  };
  customer: {
    fullName: string;
    idNumber: string;
    phone: string;
    email: string;
    previousOrdersCount: number;
  };
  device: {
    type: string;
    brand: string;
    model: string;
    serial: string;
    accessPassword: string;
    specs: {
      processor: string;
      ram: string;
      storage: string;
      batteryHealth: number;
    };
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
  diagnosticCost: number;
  estimatedResponseDate: string;
  quoteLines: QuoteLine[];
  quoteApproved: boolean;
  quoteApprovedAt?: string;
  timeline: DiagnosticEntry[];
}

export const KANBAN_COLUMNS: ServiceOrderStatus[] = [
  "Recibido",
  "En Diagnóstico",
  "Esperando Aprobación",
  "En Reparación",
  "Listo para Entrega",
];

export const INITIAL_WORKSHOP_ORDERS: WorkshopOrder[] = [
  {
    id: "LGK-ST-0148",
    folio: "#LGK-ST-0148",
    status: "Esperando Aprobación",
    priority: "Urgente",
    createdAt: "29/11/2026 · 08:30 AM",
    elapsedLabel: "hace 4h",
    technician: { name: "Marco Rojas", initials: "MR" },
    customer: {
      fullName: "Andrés Eduardo Villalobos",
      idNumber: "V-24.819.302",
      phone: "+58 412-555-0194",
      email: "a.villalobos@estudio-ar.com",
      previousOrdersCount: 3,
    },
    device: {
      type: "Laptop",
      brand: "Lenovo",
      model: "ThinkPad T14 Gen 2",
      serial: "PF3X92KL-8410",
      accessPassword: "Logik2026*",
      specs: {
        processor: "i5-1145G7",
        ram: "16GB DDR4",
        storage: "512GB NVMe",
        batteryHealth: 92,
      },
    },
    accessories: {
      originalCharger: true,
      powerCable: true,
      bagOrSleeve: false,
      batteryPresent: true,
      completeScrews: true,
    },
    aestheticNotes:
      "Leves marcas de uso en tapa superior y brillo mínimo en barra espaciadora. Pantalla y bisagras en excelente estado.",
    reportedIssue:
      "El equipo se calienta durante videollamadas prolongadas y el puerto USB-C principal presenta intermitencia al cargar.",
    diagnosticCost: 15,
    estimatedResponseDate: "01/12/2026",
    quoteLines: [
      {
        id: "q-1",
        concept: "Mantenimiento térmico profundo + pasta Arctic MX-4",
        qty: 1,
        unitPrice: 25,
      },
      {
        id: "q-2",
        concept: "Microsoldadura y reemplazo de puerto USB-C PD principal",
        qty: 1,
        unitPrice: 45,
      },
      {
        id: "q-3",
        concept: "Conector USB-C original ThinkPad T14 Gen 2",
        qty: 1,
        unitPrice: 18,
      },
    ],
    quoteApproved: false,
    timeline: [
      {
        id: "t-1",
        timestamp: "29/11/2026 · 08:35 AM",
        author: "Recepción LogiK",
        visibility: "public",
        message:
          "Equipo recibido en Taller LogiK con cargador original 65W. Se asignó a mesa de diagnóstico técnico.",
      },
      {
        id: "t-2",
        timestamp: "29/11/2026 · 10:12 AM",
        author: "Marco Rojas",
        visibility: "internal",
        message:
          "Se midió línea VBUS en puerto USB-C 1 con oscilación de 5V a 20V; pines internos con holgura mecánica. Slot RAM libre OK con módulo de laboratorio.",
      },
      {
        id: "t-3",
        timestamp: "29/11/2026 · 10:40 AM",
        author: "Marco Rojas",
        visibility: "public",
        message:
          "Se detectó pasta térmica seca y ventilador obstruido. Temperatura bajo estrés alcanzó 94°C y el conector USB-C principal presenta desgaste interno. Presupuesto listo para tu aprobación.",
      },
    ],
  },
  {
    id: "LGK-ST-0149",
    folio: "#LGK-ST-0149",
    status: "En Diagnóstico",
    priority: "Urgente",
    createdAt: "29/11/2026 · 09:45 AM",
    elapsedLabel: "hace 3h",
    technician: { name: "Camila Duarte", initials: "CD" },
    customer: {
      fullName: "Sofía Carolina Herrera",
      idNumber: "V-19.442.811",
      phone: "+58 414-555-0821",
      email: "sofia.herrera@grupoval.com",
      previousOrdersCount: 1,
    },
    device: {
      type: "Laptop",
      brand: "Dell",
      model: "Latitude 5420",
      serial: "8H4K2P3-902",
      accessPassword: "Sin clave",
      specs: {
        processor: "i7-1185G7",
        ram: "16GB DDR4",
        storage: "512GB NVMe",
        batteryHealth: 86,
      },
    },
    accessories: {
      originalCharger: true,
      powerCable: true,
      bagOrSleeve: true,
      batteryPresent: true,
      completeScrews: true,
    },
    aestheticNotes: "Sin golpes visibles. Chasis limpio, ligero desgaste en palmrest.",
    reportedIssue:
      "No enciende tras fluctuación eléctrica. LED de carga parpadea en ámbar 3 veces.",
    diagnosticCost: 15,
    estimatedResponseDate: "30/11/2026",
    quoteLines: [],
    quoteApproved: false,
    timeline: [
      {
        id: "t-4",
        timestamp: "29/11/2026 · 09:50 AM",
        author: "Recepción LogiK",
        visibility: "public",
        message:
          "Tu Dell Latitude 5420 ingresó al laboratorio para diagnóstico electrónico de placa base.",
      },
      {
        id: "t-5",
        timestamp: "29/11/2026 · 11:05 AM",
        author: "Camila Duarte",
        visibility: "internal",
        message:
          "Consumo en fuente de laboratorio: 0.04A fijo. Posible corto en MOSFET de entrada PQ201, revisando rail 19V.",
      },
    ],
  },
  {
    id: "LGK-ST-0147",
    folio: "#LGK-ST-0147",
    status: "En Reparación",
    priority: "Normal",
    createdAt: "28/11/2026 · 03:15 PM",
    elapsedLabel: "hace 21h",
    technician: { name: "Marco Rojas", initials: "MR" },
    customer: {
      fullName: "Inversiones Altamira C.A.",
      idNumber: "J-40192837-5",
      phone: "+58 424-555-3310",
      email: "soporte@altamira-ca.com",
      previousOrdersCount: 7,
    },
    device: {
      type: "Laptop",
      brand: "HP",
      model: "EliteBook 840 G8",
      serial: "5CG1429MNP",
      accessPassword: "Altamira#840",
      specs: {
        processor: "i5-1135G7",
        ram: "16GB DDR4",
        storage: "1TB NVMe",
        batteryHealth: 89,
      },
    },
    accessories: {
      originalCharger: true,
      powerCable: true,
      bagOrSleeve: false,
      batteryPresent: true,
      completeScrews: true,
    },
    aestheticNotes: "Carcasa de aluminio en muy buen estado, leve raya en base.",
    reportedIssue:
      "Upgrade de almacenamiento a SSD NVMe 1TB con clonación de sistema y ampliación de RAM a 16GB.",
    diagnosticCost: 0,
    estimatedResponseDate: "29/11/2026",
    quoteLines: [
      {
        id: "q-4",
        concept: "SSD NVMe PCIe Gen3 1TB Kingston NV2",
        qty: 1,
        unitPrice: 78,
      },
      {
        id: "q-5",
        concept: "Módulo RAM 8GB DDR4 3200MHz SODIMM",
        qty: 1,
        unitPrice: 28,
      },
      {
        id: "q-6",
        concept: "Instalación, clonación bit-a-bit y pruebas de rendimiento",
        qty: 1,
        unitPrice: 24,
      },
    ],
    quoteApproved: true,
    quoteApprovedAt: "28/11/2026 · 04:20 PM",
    timeline: [
      {
        id: "t-6",
        timestamp: "28/11/2026 · 03:20 PM",
        author: "Recepción LogiK",
        visibility: "public",
        message: "Equipo recibido para actualización de SSD NVMe 1TB y RAM.",
      },
      {
        id: "t-7",
        timestamp: "29/11/2026 · 09:15 AM",
        author: "Marco Rojas",
        visibility: "public",
        message:
          "Clonación completada al 100% sin errores de partición. Iniciando pruebas de lectura/escritura y verificación de drivers.",
      },
    ],
  },
  {
    id: "LGK-ST-0146",
    folio: "#LGK-ST-0146",
    status: "Listo para Entrega",
    priority: "Normal",
    createdAt: "27/11/2026 · 11:00 AM",
    elapsedLabel: "hace 2d",
    technician: { name: "Luis Mendoza", initials: "LM" },
    customer: {
      fullName: "Valentina Morales Peña",
      idNumber: "V-26.104.590",
      phone: "+58 412-555-7740",
      email: "valen.morales@designlab.io",
      previousOrdersCount: 2,
    },
    device: {
      type: "Laptop",
      brand: "Lenovo",
      model: "ThinkPad X1 Carbon Gen 9",
      serial: "PF2K81ZQ-1102",
      accessPassword: "Sin clave",
      specs: {
        processor: "i7-1185G7",
        ram: "16GB LPDDR4X",
        storage: "512GB NVMe",
        batteryHealth: 95,
      },
    },
    accessories: {
      originalCharger: true,
      powerCable: true,
      bagOrSleeve: true,
      batteryPresent: true,
      completeScrews: true,
    },
    aestheticNotes: "Chasis impecable. Pantalla anterior con líneas verticales por golpe.",
    reportedIssue:
      "Reemplazo de panel IPS 14\" FHD+ antirreflejo por daño físico en cristal líquido.",
    diagnosticCost: 0,
    estimatedResponseDate: "29/11/2026",
    quoteLines: [
      {
        id: "q-7",
        concept: 'Panel LCD 14.0" FHD+ IPS 400 nits original (X1 Carbon G9)',
        qty: 1,
        unitPrice: 135,
      },
      {
        id: "q-8",
        concept: "Instalación, calibración de bisagras y control de calidad",
        qty: 1,
        unitPrice: 35,
      },
    ],
    quoteApproved: true,
    quoteApprovedAt: "27/11/2026 · 02:10 PM",
    timeline: [
      {
        id: "t-8",
        timestamp: "27/11/2026 · 11:10 AM",
        author: "Recepción LogiK",
        visibility: "public",
        message: "Equipo recibido para reemplazo de pantalla IPS.",
      },
      {
        id: "t-9",
        timestamp: "28/11/2026 · 04:45 PM",
        author: "Luis Mendoza",
        visibility: "public",
        message:
          "Panel instalado y probado: 0 píxeles muertos, brillo uniforme al 100% y cámara/micrófono verificados. Tu equipo está listo para retiro.",
      },
    ],
  },
  {
    id: "LGK-ST-0150",
    folio: "#LGK-ST-0150",
    status: "Recibido",
    priority: "Normal",
    createdAt: "29/11/2026 · 11:20 AM",
    elapsedLabel: "hace 55m",
    technician: { name: "Camila Duarte", initials: "CD" },
    customer: {
      fullName: "Ricardo José Páez",
      idNumber: "V-17.903.412",
      phone: "+58 416-555-6209",
      email: "rpaez@ingenieria.net",
      previousOrdersCount: 4,
    },
    device: {
      type: "Laptop",
      brand: "Dell",
      model: "Precision 5560",
      serial: "9K2L8W3-5560",
      accessPassword: "Paez*5560",
      specs: {
        processor: "i7-11800H",
        ram: "32GB DDR4",
        storage: "1TB NVMe",
        batteryHealth: 84,
      },
    },
    accessories: {
      originalCharger: true,
      powerCable: true,
      bagOrSleeve: false,
      batteryPresent: true,
      completeScrews: true,
    },
    aestheticNotes: "Estética excelente, leve polvo acumulado en rejillas inferiores.",
    reportedIssue:
      "Mantenimiento preventivo anual, limpieza de ventiladores y cambio de pasta térmica de alto rendimiento.",
    diagnosticCost: 0,
    estimatedResponseDate: "30/11/2026",
    quoteLines: [
      {
        id: "q-9",
        concept: "Mantenimiento preventivo Workstation + pasta térmica PTM7950",
        qty: 1,
        unitPrice: 40,
      },
    ],
    quoteApproved: true,
    quoteApprovedAt: "29/11/2026 · 11:22 AM",
    timeline: [
      {
        id: "t-10",
        timestamp: "29/11/2026 · 11:22 AM",
        author: "Recepción LogiK",
        visibility: "public",
        message:
          "Orden registrada para mantenimiento preventivo. En cola de ingreso a laboratorio.",
      },
    ],
  },
];

export function getOrderQuoteTotal(order: WorkshopOrder): number {
  return order.quoteLines.reduce(
    (sum, line) => sum + line.qty * line.unitPrice,
    0
  );
}

export function getStepIndexForStatus(status: ServiceOrderStatus): number {
  switch (status) {
    case "Recibido":
      return 0;
    case "En Diagnóstico":
    case "Esperando Aprobación":
      return 1;
    case "En Reparación":
      return 2;
    case "Control de Calidad":
      return 3;
    case "Listo para Entrega":
    case "Entregado":
      return 4;
  }
}

export function getHumanStatusMessage(status: ServiceOrderStatus): string {
  switch (status) {
    case "Recibido":
      return "Recibimos tu equipo en Taller LogiK y está en cola de ingreso.";
    case "En Diagnóstico":
      return "Tu equipo está en mesa de diagnóstico técnico.";
    case "Esperando Aprobación":
      return "Diagnóstico listo. Revisa y aprueba tu presupuesto para comenzar.";
    case "En Reparación":
      return "Nuestro equipo técnico está trabajando activamente en tu laptop.";
    case "Control de Calidad":
      return "Reparación completada. Ejecutando pruebas finales de estabilidad.";
    case "Listo para Entrega":
      return "Tu equipo ya está listo para retiro en LogiK.";
    case "Entregado":
      return "Equipo entregado con respaldo y garantía LogiK.";
  }
}
