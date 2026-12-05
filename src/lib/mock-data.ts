export interface Product {
  id: string;
  sku: string;
  serial?: string;
  catalogSlug?: string;
  grade?: "Grado A+" | "Grado A" | "Empresarial";
  name: string;
  category: "Laptops" | "Almacenamiento" | "Memoria RAM" | "Energía" | "Servicios";
  priceUsd: number;
  stock: number;
  minStock: number;
}

export type SaleStatus = "Pagado" | "Pendiente" | "Cashea" | "Anulado" | "En Taller";
export type PaymentMethod =
  | "Efectivo USD"
  | "Zelle"
  | "Pago Móvil"
  | "Punto de Venta"
  | "Cashea"
  | "Transferencia"
  | "Parte de Pago";

export type PriceModality = "DIVISAS" | "REGULAR" | "CASHEA";
export type DeliveryMode = "TIENDA" | "DELIVERY" | "ENVIO";
export type QuoteStatus = "VIGENTE" | "CONVERTIDA" | "VENCIDA" | "ANULADA";

export interface DeliveryDetails {
  recipientName?: string;
  recipientDoc?: string;
  recipientPhone?: string;
  cityOrZone?: string;
  address?: string;
  referencePoint?: string;
  schedule?: string;
  carrier?: string;
  shippingType?: "Cobro en destino" | "Prepagado";
}

export interface PaymentSplit {
  method: PaymentMethod;
  amountUsd: number;
  reference?: string;
  tradeInModel?: string;
  tradeInSerial?: string;
}

export type SaleChannel = "Pasillo" | "Lead";

export interface SaleRecord {
  id: string;
  invoice: string;
  date: string;
  customer: string;
  itemsCount: number;
  paymentMethod: PaymentMethod | "Pago Mixto";
  paymentSplits?: PaymentSplit[];
  saleChannel?: SaleChannel;
  priceModality?: PriceModality;
  deliveryMode?: DeliveryMode;
  deliveryDetails?: DeliveryDetails;
  pendingBalanceUsd?: number;
  casheaOrderCode?: string;
  casheaFinancedUsd?: number;
  casheaFeePct?: number;
  casheaDeductibleUsd?: number;
  casheaNetReceivableUsd?: number;
  quoteNumber?: string;
  note?: string;
  status: SaleStatus;
  totalUsd: number;
}

export interface QuoteLineItem {
  id: string;
  productId?: string;
  sku?: string;
  description: string;
  qty: number;
  unitPrice: number;
  isGift?: boolean;
}

export interface QuoteRecord {
  id: string;
  quoteNumber: string;
  createdAt: string;
  customerName: string;
  customerDoc: string;
  customerPhone: string;
  advisorName: string;
  modality: PriceModality;
  validityHours: number;
  status: QuoteStatus;
  items: QuoteLineItem[];
  totalUsd: number;
  note: string;
}

export interface CashClosingRecord {
  id: string;
  closingDate: string; // YYYY-MM-DD
  branch: string;
  openingUsd: number;
  salesUsd: number;
  expensesUsd: number;
  netUsd: number;
  exchangeRate: number;
  closedBy: string;
  notes: string;
}

export interface CashMovement {
  id: string;
  time: string;
  type: "Ingreso" | "Egreso";
  concept: string;
  method: PaymentMethod;
  amountUsd: number;
  author: string;
}

export const EXCHANGE_RATE_VES = 48.65;

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "p-1",
    sku: "SKU-LNV-T14G2-I5",
    serial: "PF3X92KL-8410",
    catalogSlug: "lenovo-thinkpad-t14-gen-2-i5",
    grade: "Grado A+",
    name: "Lenovo ThinkPad T14 Gen 2 (i5 · 16GB · 512GB)",
    category: "Laptops",
    priceUsd: 465.0,
    stock: 4,
    minStock: 2,
  },
  {
    id: "p-2",
    sku: "SKU-LNV-X1CG9-I7",
    serial: "PF2K81ZQ-1102",
    catalogSlug: "lenovo-thinkpad-x1-carbon-gen-9",
    grade: "Grado A+",
    name: "Lenovo ThinkPad X1 Carbon Gen 9 (i7 · 16GB · 512GB)",
    category: "Laptops",
    priceUsd: 690.0,
    stock: 2,
    minStock: 2,
  },
  {
    id: "p-3",
    sku: "SKU-DEL-L5420-I5",
    serial: "8H4K2P3-0542",
    catalogSlug: "dell-latitude-5420-i5",
    grade: "Grado A",
    name: "Dell Latitude 5420 (i5 · 16GB · 512GB)",
    category: "Laptops",
    priceUsd: 395.0,
    stock: 5,
    minStock: 2,
  },
  {
    id: "p-4",
    sku: "SKU-HPE-840G8-I7",
    serial: "5CG1429MNP",
    catalogSlug: "hp-elitebook-840-g8-i7",
    grade: "Grado A+",
    name: "HP EliteBook 840 G8 (i7 · 16GB · 1TB NVMe)",
    category: "Laptops",
    priceUsd: 540.0,
    stock: 3,
    minStock: 2,
  },
  {
    id: "p-5",
    sku: "SKU-DEL-P5560-WKS",
    serial: "9K2L8W3-5560",
    catalogSlug: "dell-precision-5560-workstation",
    grade: "Empresarial",
    name: "Dell Precision 5560 (i7-H · 32GB · RTX A2000)",
    category: "Laptops",
    priceUsd: 890.0,
    stock: 2,
    minStock: 1,
  },
  {
    id: "p-6",
    sku: "SKU-SSD-NVME-1TB",
    name: "SSD NVMe PCIe Gen3 1TB Kingston NV2",
    category: "Almacenamiento",
    priceUsd: 78.0,
    stock: 9,
    minStock: 4,
  },
  {
    id: "p-7",
    sku: "SKU-RAM-16G-3200",
    name: "Memoria RAM 16GB DDR4 3200MHz SODIMM",
    category: "Memoria RAM",
    priceUsd: 46.0,
    stock: 3,
    minStock: 5,
  },
  {
    id: "p-8",
    sku: "SKU-CHG-USBC-65W",
    name: "Cargador Original USB-C 65W Lenovo / Dell",
    category: "Energía",
    priceUsd: 35.0,
    stock: 0,
    minStock: 4,
  },
  {
    id: "p-9",
    sku: "SRV-MNT-THERMAL",
    name: "Mantenimiento Térmico Profundo + Arctic MX-4",
    category: "Servicios",
    priceUsd: 25.0,
    stock: 99,
    minStock: 5,
  },
];

export const MOCK_SALES: SaleRecord[] = [
  {
    id: "s-1",
    invoice: "FAC-004892",
    date: "Hoy, 11:14",
    customer: "Andrés Eduardo Villalobos",
    itemsCount: 1,
    paymentMethod: "Punto de Venta",
    status: "Pagado",
    totalUsd: 465.0,
  },
  {
    id: "s-2",
    invoice: "FAC-004891",
    date: "Hoy, 10:52",
    customer: "Carlos Eduardo Méndez",
    itemsCount: 1,
    paymentMethod: "Cashea",
    status: "Cashea",
    totalUsd: 690.0,
  },
  {
    id: "s-3",
    invoice: "FAC-004890",
    date: "Hoy, 10:18",
    customer: "Inversiones Altamira C.A.",
    itemsCount: 3,
    paymentMethod: "Transferencia",
    status: "Pendiente",
    totalUsd: 130.0,
  },
  {
    id: "s-4",
    invoice: "FAC-004889",
    date: "Hoy, 09:45",
    customer: "Valentina Morales Peña",
    itemsCount: 1,
    paymentMethod: "Efectivo USD",
    status: "En Taller",
    totalUsd: 170.0,
  },
  {
    id: "s-5",
    invoice: "FAC-004888",
    date: "Hoy, 09:12",
    customer: "Andrea Valentina Pérez",
    itemsCount: 1,
    paymentMethod: "Pago Móvil",
    status: "Anulado",
    totalUsd: 78.0,
  },
  {
    id: "s-6",
    invoice: "FAC-004887",
    date: "Ayer, 17:40",
    customer: "Luis Alberto Gómez",
    itemsCount: 2,
    paymentMethod: "Efectivo USD",
    status: "Pagado",
    totalUsd: 430.0,
  },
];

export function getStockBadgeInfo(stock: number, minStock: number) {
  if (stock === 0) {
    return { label: "Sin Stock", variant: "danger" as const };
  }
  if (stock <= minStock) {
    return { label: "Stock Bajo", variant: "warning" as const };
  }
  return { label: "Stock OK", variant: "success" as const };
}

export function getSaleStatusVariant(status: SaleStatus) {
  switch (status) {
    case "Pagado":
      return "success" as const;
    case "Pendiente":
    case "En Taller":
      return "warning" as const;
    case "Cashea":
      return "info" as const;
    case "Anulado":
      return "danger" as const;
  }
}
