import type { RefurbishedGrade } from "@/components/logik";
import type { RefurbishedInspectionItem } from "@/components/print";

export type UseCaseTag =
  | "Oficina & Estudio"
  | "Desarrollo"
  | "Ejecutivo"
  | "Diseño / CAD";

export interface CertifiedLaptop {
  slug: string;
  sku: string;
  serial: string;
  brand: string;
  model: string;
  tagline: string;
  grade: RefurbishedGrade;
  printGrade: "GRADO A+" | "GRADO A" | "EMPRESARIAL";
  priceUsd: number;
  warrantyMonths: number;
  stockCount: number;
  useCase: UseCaseTag;
  specs: {
    processor: string;
    processorFull: string;
    ram: string;
    ramGb: 16 | 32;
    ramFull: string;
    storage: string;
    storageFull: string;
    display: string;
    graphics: string;
    batteryHealth: number;
    batteryCycles: number;
  };
  inspections: RefurbishedInspectionItem[];
}

function buildStandardInspections(
  maxTempC: number,
  ssdHealth: number,
  batteryHealth: number
): RefurbishedInspectionItem[] {
  return [
    {
      number: 1,
      label: "Diagnóstico electrónico de placa base",
      result: "APROBADO",
      note: "Voltajes VRM y puertos USB-C / carga verificados.",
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
      note: "Aplicación nueva de pasta térmica Arctic MX-4.",
    },
    {
      number: 4,
      label: "Prueba de estrés térmico de CPU",
      result: `${maxTempC}°C MÁX`,
      note: "45 min de carga sostenida sin thermal throttling.",
    },
    {
      number: 5,
      label: "Test de memoria RAM",
      result: "0 ERRORES",
      note: "Ciclo completo MemTest aprobado sin fallos.",
    },
    {
      number: 6,
      label: "Diagnóstico de salud SSD/NVMe",
      result: `${ssdHealth}% SMART`,
      note: "Sin sectores reasignados; lectura secuencial óptima.",
    },
    {
      number: 7,
      label: "Verificación de batería y prueba de carga",
      result: `${batteryHealth}% SALUD`,
      note: "Carga rápida estable y descarga lineal comprobada.",
    },
    {
      number: 8,
      label: "Revisión de pantalla y bisagras",
      result: "APROBADO",
      note: "0 píxeles muertos, brillo uniforme y bisagras firmes.",
    },
    {
      number: 9,
      label: "Teclado, touchpad, cámara, audio y Wi-Fi",
      result: "APROBADO",
      note: "Conectividad Wi-Fi 6, Bluetooth y periféricos OK.",
    },
    {
      number: 10,
      label: "Cargador verificado y SO limpio",
      result: "APROBADO",
      note: "Cargador original incluido y drivers actualizados.",
    },
  ];
}

export const CERTIFIED_LAPTOPS: CertifiedLaptop[] = [
  {
    slug: "lenovo-thinkpad-t14-gen-2-i5",
    sku: "SKU-LNV-T14G2-I5",
    serial: "PF3X92KL-8410",
    brand: "Lenovo",
    model: "ThinkPad T14 Gen 2",
    tagline:
      "El estándar corporativo por durabilidad, teclado de precisión y facilidad de expansión.",
    grade: "Grado A+",
    printGrade: "GRADO A+",
    priceUsd: 465,
    warrantyMonths: 6,
    stockCount: 4,
    useCase: "Desarrollo",
    specs: {
      processor: "i5-1145G7",
      processorFull: "Intel Core i5-1145G7 (4C/8T · 4.4GHz vPro)",
      ram: "16GB DDR4",
      ramGb: 16,
      ramFull: "16GB DDR4 3200MHz (Dual Channel, expandible)",
      storage: "512GB NVMe",
      storageFull: "512GB NVMe PCIe Gen3 (Salud 98%)",
      display: '14.0" FHD IPS (1920×1080) Antirreflejo',
      graphics: "Intel Iris Xe Graphics",
      batteryHealth: 92,
      batteryCycles: 118,
    },
    inspections: buildStandardInspections(74, 98, 92),
  },
  {
    slug: "lenovo-thinkpad-x1-carbon-gen-9",
    sku: "SKU-LNV-X1CG9-I7",
    serial: "PF2K81ZQ-1102",
    brand: "Lenovo",
    model: "ThinkPad X1 Carbon Gen 9",
    tagline:
      "Ultrabook ejecutiva de fibra de carbono (1.13 kg) con pantalla 16:10 de 400 nits.",
    grade: "Grado A+",
    printGrade: "GRADO A+",
    priceUsd: 690,
    warrantyMonths: 6,
    stockCount: 2,
    useCase: "Ejecutivo",
    specs: {
      processor: "i7-1185G7",
      processorFull: "Intel Core i7-1185G7 (4C/8T · 4.8GHz vPro)",
      ram: "16GB LPDDR4X",
      ramGb: 16,
      ramFull: "16GB LPDDR4X 4266MHz",
      storage: "512GB NVMe",
      storageFull: "512GB NVMe PCIe Gen4 (Salud 99%)",
      display: '14.0" FHD+ (1920×1200) 16:10 · 400 nits',
      graphics: "Intel Iris Xe Graphics",
      batteryHealth: 95,
      batteryCycles: 84,
    },
    inspections: buildStandardInspections(76, 99, 95),
  },
  {
    slug: "dell-latitude-5420-i5",
    sku: "SKU-DEL-L5420-I5",
    serial: "8H4K2P3-0542",
    brand: "Dell",
    model: "Latitude 5420",
    tagline:
      "Equilibrio sobresaliente entre potencia, puertos completos (Thunderbolt 4 + HDMI + RJ45) y precio.",
    grade: "Grado A",
    printGrade: "GRADO A",
    priceUsd: 395,
    warrantyMonths: 6,
    stockCount: 5,
    useCase: "Oficina & Estudio",
    specs: {
      processor: "i5-1135G7",
      processorFull: "Intel Core i5-1135G7 (4C/8T · 4.2GHz)",
      ram: "16GB DDR4",
      ramGb: 16,
      ramFull: "16GB DDR4 3200MHz (2 slots SODIMM)",
      storage: "512GB NVMe",
      storageFull: "512GB NVMe PCIe Gen3 (Salud 96%)",
      display: '14.0" FHD IPS (1920×1080) Antirreflejo',
      graphics: "Intel Iris Xe Graphics",
      batteryHealth: 89,
      batteryCycles: 142,
    },
    inspections: buildStandardInspections(73, 96, 89),
  },
  {
    slug: "hp-elitebook-840-g8-i7",
    sku: "SKU-HPE-840G8-I7",
    serial: "5CG1429MNP",
    brand: "HP",
    model: "EliteBook 840 G8",
    tagline:
      "Chasis de aluminio CNC silencioso con audio Bang & Olufsen y 1TB NVMe para grandes volúmenes.",
    grade: "Grado A+",
    printGrade: "GRADO A+",
    priceUsd: 540,
    warrantyMonths: 6,
    stockCount: 3,
    useCase: "Ejecutivo",
    specs: {
      processor: "i7-1165G7",
      processorFull: "Intel Core i7-1165G7 (4C/8T · 4.7GHz)",
      ram: "16GB DDR4",
      ramGb: 16,
      ramFull: "16GB DDR4 3200MHz (expandible hasta 64GB)",
      storage: "1TB NVMe",
      storageFull: "1TB NVMe PCIe Gen3 (Salud 99%)",
      display: '14.0" FHD IPS (1920×1080) 400 nits',
      graphics: "Intel Iris Xe Graphics",
      batteryHealth: 91,
      batteryCycles: 109,
    },
    inspections: buildStandardInspections(75, 99, 91),
  },
  {
    slug: "dell-precision-5560-workstation",
    sku: "SKU-DEL-P5560-WKS",
    serial: "9K2L8W3-5560",
    brand: "Dell",
    model: "Precision 5560 Workstation",
    tagline:
      "Estación de trabajo móvil con 32GB RAM y gráficos dedicados NVIDIA RTX A2000 para CAD y edición.",
    grade: "Empresarial",
    printGrade: "EMPRESARIAL",
    priceUsd: 890,
    warrantyMonths: 6,
    stockCount: 2,
    useCase: "Diseño / CAD",
    specs: {
      processor: "i7-11800H",
      processorFull: "Intel Core i7-11800H (8C/16T · 4.6GHz)",
      ram: "32GB DDR4",
      ramGb: 32,
      ramFull: "32GB DDR4 3200MHz (Dual Channel)",
      storage: "1TB NVMe",
      storageFull: "1TB NVMe PCIe Gen4 (Salud 97%)",
      display: '15.6" FHD+ (1920×1200) InfinityEdge 100% sRGB',
      graphics: "NVIDIA RTX A2000 4GB GDDR6",
      batteryHealth: 87,
      batteryCycles: 164,
    },
    inspections: buildStandardInspections(81, 97, 87),
  },
  {
    slug: "lenovo-thinkpad-l14-gen-2-ryzen5",
    sku: "SKU-LNV-L14G2-R5",
    serial: "PF3M77RT-2041",
    brand: "Lenovo",
    model: "ThinkPad L14 Gen 2",
    tagline:
      "6 núcleos Ryzen Pro para multitarea fluida, hojas de cálculo pesadas y autonomía de jornada completa.",
    grade: "Grado A",
    printGrade: "GRADO A",
    priceUsd: 360,
    warrantyMonths: 6,
    stockCount: 6,
    useCase: "Oficina & Estudio",
    specs: {
      processor: "Ryzen 5 Pro 5650U",
      processorFull: "AMD Ryzen 5 Pro 5650U (6C/12T · 4.2GHz)",
      ram: "16GB DDR4",
      ramGb: 16,
      ramFull: "16GB DDR4 3200MHz",
      storage: "256GB NVMe",
      storageFull: "256GB NVMe PCIe Gen3 (Salud 95%)",
      display: '14.0" FHD IPS (1920×1080) Antirreflejo',
      graphics: "AMD Radeon Vega Graphics",
      batteryHealth: 90,
      batteryCycles: 132,
    },
    inspections: buildStandardInspections(71, 95, 90),
  },
];

export function getLaptopBySlug(slug: string): CertifiedLaptop | undefined {
  return CERTIFIED_LAPTOPS.find((item) => item.slug === slug);
}
