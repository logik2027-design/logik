export type EstadioPaymentMethod =
  | "Efectivo $"
  | "Zelle"
  | "Pago Móvil"
  | "Punto de Venta"
  | "Cashea";

export type EstadioTeamId = "refurbished" | "taller";

export interface EstadioTeamConfig {
  id: EstadioTeamId;
  name: string;
  shortTag: string;
  accentColor: string;
}

export interface EstadioAdvisor {
  id: string;
  name: string;
  shortName: string;
  initials: string;
  teamId: EstadioTeamId;
  totalUsd: number;
  dealsCount: number;
}

export interface EstadioSaleEvent {
  id: string;
  time: string;
  hourSlot: number; // 9..19 (9:00 AM a 7:00 PM)
  advisorId: string;
  advisorName: string;
  teamId: EstadioTeamId;
  itemLabel: string;
  amountUsd: number;
  paymentMethod: EstadioPaymentMethod;
}

export interface EstadioHourlyBucket {
  hour: number; // 9..19
  label: string;
  totalUsd: number;
}

export const LOGIK_ESTADIO_CONFIG = {
  dailyGoalUsd: 20000,
  autoSimulationIntervalMs: 5000,
  teams: {
    refurbished: {
      id: "refurbished",
      name: "Refurbished & Mostrador",
      shortTag: "Refurbished",
      accentColor: "#B6FF00",
    },
    taller: {
      id: "taller",
      name: "Taller & Upgrades",
      shortTag: "Taller",
      accentColor: "#06B6D4",
    },
  } satisfies Record<EstadioTeamId, EstadioTeamConfig>,
};

export const PAYMENT_METHOD_META: Record<
  EstadioPaymentMethod,
  { color: string; bgSoft: string; border: string }
> = {
  "Efectivo $": {
    color: "#10B981",
    bgSoft: "rgba(16, 185, 129, 0.16)",
    border: "rgba(16, 185, 129, 0.55)",
  },
  Zelle: {
    color: "#8B5CF6",
    bgSoft: "rgba(139, 92, 246, 0.16)",
    border: "rgba(139, 92, 246, 0.55)",
  },
  "Pago Móvil": {
    color: "#06B6D4",
    bgSoft: "rgba(6, 182, 212, 0.16)",
    border: "rgba(6, 182, 212, 0.55)",
  },
  "Punto de Venta": {
    color: "#B6FF00",
    bgSoft: "rgba(182, 255, 0, 0.18)",
    border: "rgba(182, 255, 0, 0.65)",
  },
  Cashea: {
    color: "#F59E0B",
    bgSoft: "rgba(245, 158, 11, 0.16)",
    border: "rgba(245, 158, 11, 0.55)",
  },
};

export const INITIAL_ESTADIO_ADVISORS: EstadioAdvisor[] = [
  {
    id: "adv-1",
    name: "Camila Rojas",
    shortName: "Camila R.",
    initials: "CR",
    teamId: "refurbished",
    totalUsd: 3120,
    dealsCount: 7,
  },
  {
    id: "adv-2",
    name: "Marco Rojas",
    shortName: "Marco R.",
    initials: "MR",
    teamId: "taller",
    totalUsd: 2680,
    dealsCount: 14,
  },
  {
    id: "adv-3",
    name: "Mateo Vargas",
    shortName: "Mateo V.",
    initials: "MV",
    teamId: "refurbished",
    totalUsd: 2490,
    dealsCount: 6,
  },
  {
    id: "adv-4",
    name: "Valentina Díaz",
    shortName: "Valentina D.",
    initials: "VD",
    teamId: "refurbished",
    totalUsd: 2150,
    dealsCount: 5,
  },
  {
    id: "adv-5",
    name: "Luis Mendoza",
    shortName: "Luis M.",
    initials: "LM",
    teamId: "taller",
    totalUsd: 1890,
    dealsCount: 11,
  },
  {
    id: "adv-6",
    name: "Sofía Herrera",
    shortName: "Sofía H.",
    initials: "SH",
    teamId: "taller",
    totalUsd: 1520,
    dealsCount: 9,
  },
  {
    id: "adv-7",
    name: "Diego Morales",
    shortName: "Diego M.",
    initials: "DM",
    teamId: "refurbished",
    totalUsd: 1000,
    dealsCount: 3,
  },
];

export const INITIAL_HOURLY_SALES: EstadioHourlyBucket[] = [
  { hour: 9, label: "9a", totalUsd: 1120 },
  { hour: 10, label: "10a", totalUsd: 2180 },
  { hour: 11, label: "11a", totalUsd: 2840 },
  { hour: 12, label: "12p", totalUsd: 1790 },
  { hour: 13, label: "1p", totalUsd: 1420 },
  { hour: 14, label: "2p", totalUsd: 2310 },
  { hour: 15, label: "3p", totalUsd: 1960 },
  { hour: 16, label: "4p", totalUsd: 1230 },
  { hour: 17, label: "5p", totalUsd: 0 },
  { hour: 18, label: "6p", totalUsd: 0 },
  { hour: 19, label: "7p", totalUsd: 0 },
];

export const INITIAL_ESTADIO_FEED: EstadioSaleEvent[] = [
  {
    id: "ev-1",
    time: "10:42",
    hourSlot: 10,
    advisorId: "adv-1",
    advisorName: "Camila R.",
    teamId: "refurbished",
    itemLabel: "ThinkPad T14 Gen 2 (A+)",
    amountUsd: 465,
    paymentMethod: "Zelle",
  },
  {
    id: "ev-2",
    time: "10:38",
    hourSlot: 10,
    advisorId: "adv-2",
    advisorName: "Marco R.",
    teamId: "taller",
    itemLabel: "Mantenimiento + SSD 512GB",
    amountUsd: 95,
    paymentMethod: "Pago Móvil",
  },
  {
    id: "ev-3",
    time: "10:25",
    hourSlot: 10,
    advisorId: "adv-3",
    advisorName: "Mateo V.",
    teamId: "refurbished",
    itemLabel: "Dell Latitude 5420 (Grado A)",
    amountUsd: 395,
    paymentMethod: "Cashea",
  },
  {
    id: "ev-4",
    time: "10:14",
    hourSlot: 10,
    advisorId: "adv-5",
    advisorName: "Luis M.",
    teamId: "taller",
    itemLabel: "Reemplazo Pantalla IPS FHD+",
    amountUsd: 170,
    paymentMethod: "Punto de Venta",
  },
  {
    id: "ev-5",
    time: "09:58",
    hourSlot: 9,
    advisorId: "adv-4",
    advisorName: "Valentina D.",
    teamId: "refurbished",
    itemLabel: "HP EliteBook 840 G8 (A+)",
    amountUsd: 540,
    paymentMethod: "Efectivo $",
  },
];

export const SIMULATED_CATALOG_ITEMS: Record<
  EstadioTeamId,
  { label: string; priceUsd: number }[]
> = {
  refurbished: [
    { label: "ThinkPad T14 Gen 2 (A+)", priceUsd: 465 },
    { label: "ThinkPad X1 Carbon Gen 9 (A+)", priceUsd: 690 },
    { label: "Dell Latitude 5420 (Grado A)", priceUsd: 395 },
    { label: "HP EliteBook 840 G8 (A+)", priceUsd: 540 },
    { label: "Dell Precision 5560 RTX", priceUsd: 890 },
    { label: "ThinkPad L14 Gen 2 Ryzen 5", priceUsd: 360 },
  ],
  taller: [
    { label: "Mantenimiento + Pasta MX-4", priceUsd: 45 },
    { label: "Upgrade SSD NVMe 1TB + Clonación", priceUsd: 110 },
    { label: "Cambio Pasta Térmica + RAM 16GB", priceUsd: 85 },
    { label: "Reemplazo Pantalla IPS FHD+", priceUsd: 170 },
    { label: "Reparación Puerto USB-C PD", priceUsd: 75 },
    { label: "Diagnóstico Placa + Batería Nueva", priceUsd: 135 },
  ],
};

export const ALL_PAYMENT_METHODS: EstadioPaymentMethod[] = [
  "Efectivo $",
  "Zelle",
  "Pago Móvil",
  "Punto de Venta",
  "Cashea",
];
