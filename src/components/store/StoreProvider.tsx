"use client";

import * as React from "react";
import {
  EXCHANGE_RATE_VES,
  MOCK_PRODUCTS,
  MOCK_SALES,
  type CashClosingRecord,
  type CashMovement,
  type DeliveryDetails,
  type DeliveryMode,
  type PaymentMethod,
  type PaymentSplit,
  type PriceModality,
  type Product,
  type QuoteLineItem,
  type QuoteRecord,
  type QuoteStatus,
  type SaleChannel,
  type SaleRecord,
  type SaleStatus,
} from "@/lib/mock-data";
import { supabase } from "@/lib/supabase";

const PRODUCTS_KEY = "logik_products_v1";
const SALES_KEY = "logik_sales_v1";
const CASH_KEY = "logik_cash_movements_v1";
const BRANCH_KEY = "logik_active_branch_v1";

export const LOGIK_BRANCHES = [
  "Consolidada",
  "Sede Principal",
  "Sede Valencia",
  "Depósito Taller Lab",
] as const;

const INITIAL_CASH_MOVEMENTS: CashMovement[] = [
  {
    id: "cm-1",
    time: "08:30",
    type: "Ingreso",
    concept: "Fondo inicial de apertura Caja #01",
    method: "Efectivo USD",
    amountUsd: 150.0,
    author: "Gerencia LogiK",
  },
  {
    id: "cm-2",
    time: "10:05",
    type: "Egreso",
    concept: "Compra insumos laboratorio (alcohol isopropílico + paños)",
    method: "Pago Móvil",
    amountUsd: 18.5,
    author: "Marco Rojas",
  },
];

export interface RecordSaleInput {
  customer: string;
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
  items: { productId?: string; quantity: number }[];
  totalUsd: number;
}

export interface CreateQuoteInput {
  customerName: string;
  customerDoc: string;
  customerPhone: string;
  advisorName: string;
  modality: PriceModality;
  validityHours: number;
  items: QuoteLineItem[];
  note: string;
}

export interface AddProductInput {
  sku: string;
  serial?: string;
  grade?: "Grado A+" | "Grado A" | "Empresarial";
  name: string;
  category: Product["category"];
  priceUsd: number;
  stock: number;
  minStock: number;
}

interface StoreContextValue {
  products: Product[];
  sales: SaleRecord[];
  quotes: QuoteRecord[];
  cashMovements: CashMovement[];
  cashClosings: CashClosingRecord[];
  activeBranch: string;
  setActiveBranch: (branch: string) => void;
  exchangeRate: number;
  usdtRate: number;
  regularSurchargePct: number;
  autoRegularFromSpread: boolean;
  regularExtraMarginPct: number;
  casheaSurchargePct: number;
  casheaFeePct: number;
  bcvEffectiveDate: string;
  bcvRuleLabel: string;
  bcvSource: string;
  usdtSource: string;
  ratesUpdatedAt: string | null;
  isSyncingRates: boolean;
  setExchangeRate: (rate: number) => void;
  updateRateSettings: (patch: {
    exchangeRate?: number;
    usdtRate?: number;
    regularSurchargePct?: number;
    autoRegularFromSpread?: boolean;
    regularExtraMarginPct?: number;
    casheaSurchargePct?: number;
    casheaFeePct?: number;
  }) => void;
  refreshRates: () => Promise<void>;
  isRemoteConnected: boolean;
  recordSale: (input: RecordSaleInput) => SaleRecord;
  voidSale: (saleId: string, reason: string) => void;
  createQuote: (input: CreateQuoteInput) => QuoteRecord;
  updateQuoteStatus: (quoteId: string, status: QuoteStatus) => void;
  addProduct: (input: AddProductInput) => Product;
  adjustStock: (productId: string, delta: number) => void;
  addCashMovement: (
    movement: Omit<CashMovement, "id" | "time">
  ) => CashMovement;
  registerDailyClosing: (input: {
    closingDate: string;
    branch: string;
    openingUsd: number;
    salesUsd: number;
    expensesUsd: number;
    closedBy: string;
    notes: string;
  }) => Promise<{ ok: boolean; error?: string; record?: CashClosingRecord }>;
}

const StoreContext = React.createContext<StoreContextValue | null>(null);

function formatShortNow() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `Hoy, ${hh}:${mm}`;
}

function formatHHMM() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = React.useState<Product[]>(
    supabase ? [] : MOCK_PRODUCTS
  );
  const [sales, setSales] = React.useState<SaleRecord[]>(
    supabase ? [] : MOCK_SALES
  );
  const [quotes, setQuotes] = React.useState<QuoteRecord[]>([]);
  const [cashMovements, setCashMovements] = React.useState<CashMovement[]>(
    supabase ? [] : INITIAL_CASH_MOVEMENTS
  );
  const [cashClosings, setCashClosings] = React.useState<CashClosingRecord[]>(
    []
  );
  const [activeBranch, setActiveBranchState] =
    React.useState<string>("Consolidada");

  const setActiveBranch = React.useCallback((branch: string) => {
    setActiveBranchState(branch);
    try {
      window.localStorage.setItem(BRANCH_KEY, branch);
    } catch {
      // ignore
    }
  }, []);

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BRANCH_KEY);
      if (saved) setActiveBranchState(saved);
    } catch {
      // ignore
    }
  }, []);
  const [exchangeRate, setExchangeRateState] = React.useState<number>(
    EXCHANGE_RATE_VES
  );
  const [usdtRate, setUsdtRateState] = React.useState<number>(0);
  const [regularSurchargePct, setRegularSurchargePctState] =
    React.useState<number>(8);
  const [autoRegularFromSpread, setAutoRegularFromSpreadState] =
    React.useState<boolean>(true);
  const [regularExtraMarginPct, setRegularExtraMarginPctState] =
    React.useState<number>(14);
  const [casheaSurchargePct, setCasheaSurchargePctState] =
    React.useState<number>(0);
  const [casheaFeePct, setCasheaFeePctState] = React.useState<number>(10);
  const [bcvEffectiveDate, setBcvEffectiveDate] = React.useState<string>("");
  const [bcvRuleLabel, setBcvRuleLabel] = React.useState<string>(
    "Día hábil (L–V · tasa del día)"
  );
  const [bcvSource, setBcvSource] = React.useState<string>("BCV Automático");
  const [usdtSource, setUsdtSource] = React.useState<string>("USDT Automático");
  const [ratesUpdatedAt, setRatesUpdatedAt] = React.useState<string | null>(
    null
  );
  const [isSyncingRates, setIsSyncingRates] = React.useState<boolean>(false);
  const [hydrated, setHydrated] = React.useState(false);

  const autoSpreadRef = React.useRef(autoRegularFromSpread);
  const extraMarginRef = React.useRef(regularExtraMarginPct);
  const exchangeRateRef = React.useRef(exchangeRate);
  const usdtRateRef = React.useRef(usdtRate);

  React.useEffect(() => {
    autoSpreadRef.current = autoRegularFromSpread;
  }, [autoRegularFromSpread]);

  React.useEffect(() => {
    extraMarginRef.current = regularExtraMarginPct;
  }, [regularExtraMarginPct]);

  React.useEffect(() => {
    exchangeRateRef.current = exchangeRate;
  }, [exchangeRate]);

  React.useEffect(() => {
    usdtRateRef.current = usdtRate;
  }, [usdtRate]);

  const computeSpreadPct = (bcv: number, usdt: number, extraMargin: number) => {
    if (bcv <= 0 || usdt <= 0) return null;
    const raw = ((usdt - bcv) / bcv) * 100 + extraMargin;
    // Regla LogiK: piso mínimo 30%, tolerancia +2 pts antes de saltar en escalones de 5 en 5 (30 → 35 → 40 → 45...)
    if (raw <= 32) return 30;
    const stepsAbove30 = Math.ceil((raw - 32) / 5);
    return 30 + stepsAbove30 * 5;
  };

  const persistRateSettings = React.useCallback(
    (payload: {
      exchange_rate?: number;
      usdt_rate?: number;
      regular_surcharge_pct?: number;
      auto_regular_from_spread?: boolean;
      regular_extra_margin_pct?: number;
      cashea_surcharge_pct?: number;
      cashea_fee_pct?: number;
      bcv_effective_date?: string;
      bcv_rule_label?: string;
      rates_updated_at?: string;
    }) => {
      if (!supabase) return;
      void supabase
        .from("app_settings")
        .upsert({ id: "default", ...payload });
    },
    []
  );

  const setExchangeRate = React.useCallback(
    (rate: number) => {
      setExchangeRateState(rate);
      persistRateSettings({ exchange_rate: rate });
    },
    [persistRateSettings]
  );

  const updateRateSettings = React.useCallback(
    (patch: {
      exchangeRate?: number;
      usdtRate?: number;
      regularSurchargePct?: number;
      autoRegularFromSpread?: boolean;
      regularExtraMarginPct?: number;
      casheaSurchargePct?: number;
      casheaFeePct?: number;
    }) => {
      const dbPatch: {
        exchange_rate?: number;
        usdt_rate?: number;
        regular_surcharge_pct?: number;
        auto_regular_from_spread?: boolean;
        regular_extra_margin_pct?: number;
        cashea_surcharge_pct?: number;
        cashea_fee_pct?: number;
        rates_updated_at?: string;
      } = { rates_updated_at: new Date().toISOString() };

      const nextBcv =
        typeof patch.exchangeRate === "number" &&
        Number.isFinite(patch.exchangeRate) &&
        patch.exchangeRate > 0
          ? patch.exchangeRate
          : exchangeRateRef.current;

      const nextUsdt =
        typeof patch.usdtRate === "number" &&
        Number.isFinite(patch.usdtRate) &&
        patch.usdtRate >= 0
          ? patch.usdtRate
          : usdtRateRef.current;

      const nextAuto =
        typeof patch.autoRegularFromSpread === "boolean"
          ? patch.autoRegularFromSpread
          : autoSpreadRef.current;

      const nextExtra =
        typeof patch.regularExtraMarginPct === "number" &&
        Number.isFinite(patch.regularExtraMarginPct)
          ? patch.regularExtraMarginPct
          : extraMarginRef.current;

      if (typeof patch.exchangeRate === "number" && patch.exchangeRate > 0) {
        setExchangeRateState(nextBcv);
        dbPatch.exchange_rate = nextBcv;
      }
      if (typeof patch.usdtRate === "number" && patch.usdtRate >= 0) {
        setUsdtRateState(nextUsdt);
        dbPatch.usdt_rate = nextUsdt;
      }
      if (typeof patch.autoRegularFromSpread === "boolean") {
        setAutoRegularFromSpreadState(nextAuto);
        autoSpreadRef.current = nextAuto;
        dbPatch.auto_regular_from_spread = nextAuto;
      }
      if (
        typeof patch.regularExtraMarginPct === "number" &&
        Number.isFinite(patch.regularExtraMarginPct)
      ) {
        setRegularExtraMarginPctState(nextExtra);
        extraMarginRef.current = nextExtra;
        dbPatch.regular_extra_margin_pct = nextExtra;
      }
      if (
        typeof patch.casheaSurchargePct === "number" &&
        Number.isFinite(patch.casheaSurchargePct) &&
        patch.casheaSurchargePct >= 0
      ) {
        setCasheaSurchargePctState(patch.casheaSurchargePct);
        dbPatch.cashea_surcharge_pct = patch.casheaSurchargePct;
      }
      if (
        typeof patch.casheaFeePct === "number" &&
        Number.isFinite(patch.casheaFeePct) &&
        patch.casheaFeePct >= 0
      ) {
        setCasheaFeePctState(patch.casheaFeePct);
        dbPatch.cashea_fee_pct = patch.casheaFeePct;
      }

      if (nextAuto) {
        const computed = computeSpreadPct(nextBcv, nextUsdt, nextExtra);
        if (computed !== null) {
          setRegularSurchargePctState(computed);
          dbPatch.regular_surcharge_pct = computed;
        }
      } else if (
        typeof patch.regularSurchargePct === "number" &&
        Number.isFinite(patch.regularSurchargePct) &&
        patch.regularSurchargePct >= 0
      ) {
        setRegularSurchargePctState(patch.regularSurchargePct);
        dbPatch.regular_surcharge_pct = patch.regularSurchargePct;
      }

      setRatesUpdatedAt(dbPatch.rates_updated_at ?? null);
      persistRateSettings(dbPatch);
    },
    [persistRateSettings]
  );

  const refreshRates = React.useCallback(async () => {
    setIsSyncingRates(true);
    try {
      const res = await fetch("/api/rates", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        bcv: number | null;
        usdt: number | null;
        bcvSource?: string;
        usdtSource?: string;
        bcvEffectiveDate?: string;
        bcvRuleLabel?: string;
        fetchedAt?: string;
      };

      const dbPatch: {
        exchange_rate?: number;
        usdt_rate?: number;
        regular_surcharge_pct?: number;
        bcv_effective_date?: string;
        bcv_rule_label?: string;
        rates_updated_at?: string;
      } = {};

      const finalBcv =
        typeof data.bcv === "number" && data.bcv > 0
          ? data.bcv
          : exchangeRateRef.current;
      const finalUsdt =
        typeof data.usdt === "number" && data.usdt > 0
          ? data.usdt
          : usdtRateRef.current;

      if (typeof data.bcv === "number" && data.bcv > 0) {
        setExchangeRateState(data.bcv);
        dbPatch.exchange_rate = data.bcv;
      }
      if (typeof data.usdt === "number" && data.usdt > 0) {
        setUsdtRateState(data.usdt);
        dbPatch.usdt_rate = data.usdt;
      }

      if (autoSpreadRef.current) {
        const computed = computeSpreadPct(
          finalBcv,
          finalUsdt,
          extraMarginRef.current
        );
        if (computed !== null) {
          setRegularSurchargePctState(computed);
          dbPatch.regular_surcharge_pct = computed;
        }
      }

      if (data.bcvSource) setBcvSource(data.bcvSource);
      if (data.usdtSource) setUsdtSource(data.usdtSource);
      if (data.bcvEffectiveDate) {
        setBcvEffectiveDate(data.bcvEffectiveDate);
        dbPatch.bcv_effective_date = data.bcvEffectiveDate;
      }
      if (data.bcvRuleLabel) {
        setBcvRuleLabel(data.bcvRuleLabel);
        dbPatch.bcv_rule_label = data.bcvRuleLabel;
      }
      const nowIso = data.fetchedAt ?? new Date().toISOString();
      setRatesUpdatedAt(nowIso);
      dbPatch.rates_updated_at = nowIso;

      if (Object.keys(dbPatch).length > 0) {
        persistRateSettings(dbPatch);
      }
    } catch {
      // mantener tasas actuales en caso de fallo de red
    } finally {
      setIsSyncingRates(false);
    }
  }, [persistRateSettings]);

  // Sincronización automática de tasas BCV (L–V / siguiente día hábil) + USDT al iniciar y cada 15 min
  React.useEffect(() => {
    void refreshRates();
    const interval = window.setInterval(() => {
      void refreshRates();
    }, 15 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [refreshRates]);

  React.useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const rawCash = window.localStorage.getItem(CASH_KEY);
        if (rawCash) {
          const parsedCash = JSON.parse(rawCash) as CashMovement[];
          if (Array.isArray(parsedCash) && parsedCash.length > 0) {
            setCashMovements(parsedCash);
          }
        }
      } catch {
        // ignore
      }

      if (supabase) {
        try {
          const [prodRes, salesRes, cashRes, settingsRes, closingsRes, quotesRes] = await Promise.all([
            supabase
              .from("products")
              .select("*")
              .order("created_at", { ascending: false }),
            supabase
              .from("sales")
              .select("*")
              .order("created_at", { ascending: false }),
            supabase
              .from("cash_movements")
              .select("*")
              .order("created_at", { ascending: false }),
            supabase
              .from("app_settings")
              .select("*")
              .eq("id", "default")
              .maybeSingle(),
            supabase
              .from("cash_closings")
              .select("*")
              .order("closing_date", { ascending: false }),
            supabase
              .from("quotes")
              .select("*")
              .order("created_at", { ascending: false }),
          ]);

          if (active && !prodRes.error && prodRes.data) {
            setProducts(
              prodRes.data.map((row) => ({
                id: row.id,
                sku: row.sku,
                serial: row.serial ?? undefined,
                catalogSlug: row.catalog_slug ?? undefined,
                grade: row.grade ?? undefined,
                name: row.name,
                category: row.category,
                priceUsd: Number(row.price_usd),
                stock: Number(row.stock),
                minStock: Number(row.min_stock),
              }))
            );
          }

          if (active && !salesRes.error && salesRes.data) {
            setSales(
              salesRes.data.map((row) => ({
                id: row.id,
                invoice: row.invoice,
                date: new Date(row.created_at).toLocaleTimeString("es-VE", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
                customer: row.customer,
                itemsCount: Number(row.items_count),
                paymentMethod: row.payment_method as PaymentMethod | "Pago Mixto",
                paymentSplits: Array.isArray(row.payment_splits)
                  ? (row.payment_splits as PaymentSplit[])
                  : undefined,
                saleChannel: (row.sale_channel as SaleChannel) ?? undefined,
                priceModality:
                  (row.price_modality as PriceModality) ?? undefined,
                pendingBalanceUsd: Number(row.pending_balance_usd ?? 0),
                casheaOrderCode: row.cashea_order_code ?? undefined,
                casheaFinancedUsd: Number(row.cashea_financed_usd ?? 0),
                casheaFeePct: Number(row.cashea_fee_pct ?? 0),
                casheaDeductibleUsd: Number(row.cashea_deductible_usd ?? 0),
                casheaNetReceivableUsd: Number(
                  row.cashea_net_receivable_usd ?? 0
                ),
                status: row.status as SaleStatus,
                totalUsd: Number(row.total_usd),
              }))
            );
          }

          if (active && !cashRes.error && cashRes.data) {
            setCashMovements(
              cashRes.data.map((row) => ({
                id: row.id,
                time: row.time,
                type: row.type as "Ingreso" | "Egreso",
                concept: row.concept,
                method: row.method as PaymentMethod,
                amountUsd: Number(row.amount_usd),
                author: row.author,
              }))
            );
          }

          if (active && settingsRes.data) {
            if (settingsRes.data.exchange_rate) {
              setExchangeRateState(Number(settingsRes.data.exchange_rate));
            }
            if (settingsRes.data.usdt_rate) {
              setUsdtRateState(Number(settingsRes.data.usdt_rate));
            }
            if (
              settingsRes.data.regular_surcharge_pct !== null &&
              settingsRes.data.regular_surcharge_pct !== undefined
            ) {
              setRegularSurchargePctState(
                Number(settingsRes.data.regular_surcharge_pct)
              );
            }
            if (typeof settingsRes.data.auto_regular_from_spread === "boolean") {
              setAutoRegularFromSpreadState(
                settingsRes.data.auto_regular_from_spread
              );
              autoSpreadRef.current = settingsRes.data.auto_regular_from_spread;
            }
            if (
              settingsRes.data.regular_extra_margin_pct !== null &&
              settingsRes.data.regular_extra_margin_pct !== undefined
            ) {
              const extra = Number(settingsRes.data.regular_extra_margin_pct);
              setRegularExtraMarginPctState(extra);
              extraMarginRef.current = extra;
            }
            if (
              settingsRes.data.cashea_surcharge_pct !== null &&
              settingsRes.data.cashea_surcharge_pct !== undefined
            ) {
              setCasheaSurchargePctState(
                Number(settingsRes.data.cashea_surcharge_pct)
              );
            }
            if (
              settingsRes.data.cashea_fee_pct !== null &&
              settingsRes.data.cashea_fee_pct !== undefined
            ) {
              setCasheaFeePctState(Number(settingsRes.data.cashea_fee_pct));
            }
            if (settingsRes.data.bcv_effective_date) {
              setBcvEffectiveDate(String(settingsRes.data.bcv_effective_date));
            }
            if (settingsRes.data.bcv_rule_label) {
              setBcvRuleLabel(String(settingsRes.data.bcv_rule_label));
            }
            if (settingsRes.data.rates_updated_at) {
              setRatesUpdatedAt(String(settingsRes.data.rates_updated_at));
            }
          }

          if (active && closingsRes.data) {
            setCashClosings(
              closingsRes.data.map((r) => ({
                id: r.id,
                closingDate: r.closing_date,
                branch: r.branch,
                openingUsd: Number(r.opening_usd),
                salesUsd: Number(r.sales_usd),
                expensesUsd: Number(r.expenses_usd),
                netUsd: Number(r.net_usd),
                exchangeRate: Number(r.exchange_rate),
                closedBy: r.closed_by,
                notes: r.notes ?? "",
              }))
            );
          }

          if (active && quotesRes.data) {
            setQuotes(
              quotesRes.data.map((q) => ({
                id: q.id,
                quoteNumber: q.quote_number,
                createdAt: new Date(q.created_at).toLocaleString("es-VE"),
                customerName: q.customer_name,
                customerDoc: q.customer_doc ?? "",
                customerPhone: q.customer_phone ?? "",
                advisorName: q.advisor_name ?? "Camila Rojas",
                modality: q.modality as PriceModality,
                validityHours: Number(q.validity_hours) || 48,
                status: q.status as QuoteStatus,
                items: Array.isArray(q.items) ? (q.items as QuoteLineItem[]) : [],
                totalUsd: Number(q.total_usd),
                note: q.note ?? "",
              }))
            );
          }

          if (active) setHydrated(true);
          return;
        } catch {
          // fallback below
        }
      }

      try {
        const rawProducts = window.localStorage.getItem(PRODUCTS_KEY);
        if (rawProducts) {
          const parsed = JSON.parse(rawProducts) as Product[];
          if (Array.isArray(parsed) && parsed.length > 0) setProducts(parsed);
        }
        const rawSales = window.localStorage.getItem(SALES_KEY);
        if (rawSales) {
          const parsed = JSON.parse(rawSales) as SaleRecord[];
          if (Array.isArray(parsed) && parsed.length > 0) setSales(parsed);
        }
      } catch {
        // ignore
      } finally {
        if (active) setHydrated(true);
      }
    }

    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CASH_KEY, JSON.stringify(cashMovements));
      if (!supabase) {
        window.localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
        window.localStorage.setItem(SALES_KEY, JSON.stringify(sales));
      }
    } catch {
      // ignore
    }
  }, [products, sales, cashMovements, hydrated]);

  const recordSale = React.useCallback(
    (input: RecordSaleInput): SaleRecord => {
      const nextNum = 4893 + sales.length;
      const invoice = `FAC-00${nextNum}`;
      const hasCashea =
        input.paymentMethod === "Cashea" ||
        input.paymentSplits?.some((s) => s.method === "Cashea");
      const hasPendingBalance = (input.pendingBalanceUsd ?? 0) > 0.01;
      const status: SaleStatus = hasPendingBalance
        ? "Pendiente"
        : hasCashea
        ? "Cashea"
        : input.paymentMethod === "Transferencia"
        ? "Pendiente"
        : "Pagado";

      const totalItems = input.items.reduce((acc, i) => acc + i.quantity, 0);

      const newSale: SaleRecord = {
        id: `s-${Date.now()}`,
        invoice,
        date: formatShortNow(),
        customer: input.customer.trim() || "Cliente de Mostrador",
        itemsCount: totalItems,
        paymentMethod: input.paymentMethod,
        paymentSplits: input.paymentSplits,
        saleChannel: input.saleChannel ?? "Pasillo",
        priceModality: input.priceModality ?? "DIVISAS",
        deliveryMode: input.deliveryMode ?? "TIENDA",
        deliveryDetails: input.deliveryDetails,
        pendingBalanceUsd: input.pendingBalanceUsd ?? 0,
        casheaOrderCode: input.casheaOrderCode,
        casheaFinancedUsd: input.casheaFinancedUsd ?? 0,
        casheaFeePct: input.casheaFeePct ?? 0,
        casheaDeductibleUsd: input.casheaDeductibleUsd ?? 0,
        casheaNetReceivableUsd: input.casheaNetReceivableUsd ?? 0,
        quoteNumber: input.quoteNumber,
        note: input.note,
        status,
        totalUsd: Number(input.totalUsd.toFixed(2)),
      };

      const stockUpdates: { id: string; nextStock: number }[] = [];

      setProducts((prev) =>
        prev.map((prod) => {
          const sold = input.items.find((i) => i.productId === prod.id);
          if (!sold || prod.category === "Servicios") return prod;
          const nextStock = Math.max(0, prod.stock - sold.quantity);
          stockUpdates.push({ id: prod.id, nextStock });
          return { ...prod, stock: nextStock };
        })
      );

      setSales((prev) => [newSale, ...prev]);

      // Si proviene de una cotización, marcarla como CONVERTIDA
      if (input.quoteNumber) {
        setQuotes((prev) =>
          prev.map((q) =>
            q.quoteNumber === input.quoteNumber
              ? { ...q, status: "CONVERTIDA" }
              : q
          )
        );
        if (supabase) {
          void supabase
            .from("quotes")
            .update({ status: "CONVERTIDA" })
            .eq("quote_number", input.quoteNumber);
        }
      }

      if (supabase) {
        const client = supabase;
        void client.from("sales").insert({
          id: newSale.id,
          invoice: newSale.invoice,
          customer: newSale.customer,
          items_count: newSale.itemsCount,
          payment_method: newSale.paymentMethod,
          payment_splits: newSale.paymentSplits ?? null,
          sale_channel: newSale.saleChannel ?? "Pasillo",
          price_modality: newSale.priceModality ?? "DIVISAS",
          delivery_mode: newSale.deliveryMode ?? "TIENDA",
          delivery_details: newSale.deliveryDetails ?? null,
          pending_balance_usd: newSale.pendingBalanceUsd ?? 0,
          cashea_order_code: newSale.casheaOrderCode ?? null,
          cashea_financed_usd: newSale.casheaFinancedUsd ?? 0,
          cashea_fee_pct: newSale.casheaFeePct ?? 0,
          cashea_deductible_usd: newSale.casheaDeductibleUsd ?? 0,
          cashea_net_receivable_usd: newSale.casheaNetReceivableUsd ?? 0,
          quote_number: newSale.quoteNumber ?? null,
          note: newSale.note ?? null,
          status: newSale.status,
          total_usd: newSale.totalUsd,
        });

        stockUpdates.forEach(({ id, nextStock }) => {
          void client.from("products").update({ stock: nextStock }).eq("id", id);
        });
      }

      return newSale;
    },
    [sales.length]
  );

  const voidSale = React.useCallback((saleId: string, reason: string) => {
    const cleanReason = reason.trim() || "Devolución / Anulación en Caja";
    let targetSale: SaleRecord | undefined;

    setSales((prev) =>
      prev.map((s) => {
        if (s.id !== saleId) return s;
        targetSale = s;
        return {
          ...s,
          status: "Anulado",
          note: s.note ? `${s.note} | ANULADA: ${cleanReason}` : `ANULADA: ${cleanReason}`,
        };
      })
    );

    if (supabase) {
      void supabase
        .from("sales")
        .update({
          status: "Anulado",
          note: `ANULADA: ${cleanReason}`,
        })
        .eq("id", saleId);
    }

    if (targetSale && targetSale.totalUsd > 0) {
      const reversal: CashMovement = {
        id: `cm-rev-${Date.now()}`,
        time: formatHHMM(),
        type: "Egreso",
        concept: `Devolución / Anulación ${targetSale.invoice}: ${cleanReason}`,
        method:
          targetSale.paymentMethod === "Pago Mixto"
            ? "Efectivo USD"
            : targetSale.paymentMethod,
        amountUsd: targetSale.totalUsd,
        author: "Caja LogiK",
      };
      setCashMovements((prev) => [reversal, ...prev]);
      if (supabase) {
        void supabase.from("cash_movements").insert({
          id: reversal.id,
          time: reversal.time,
          type: reversal.type,
          concept: reversal.concept,
          method: reversal.method,
          amount_usd: reversal.amountUsd,
          author: reversal.author,
        });
      }
    }
  }, []);

  const addProduct = React.useCallback((input: AddProductInput): Product => {
    const created: Product = {
      id: `p-${Date.now()}`,
      sku: input.sku.trim().toUpperCase(),
      serial: input.serial?.trim() ? input.serial.trim().toUpperCase() : undefined,
      grade: input.grade,
      name: input.name.trim(),
      category: input.category,
      priceUsd: Number(input.priceUsd),
      stock: Math.max(0, Math.floor(input.stock)),
      minStock: Math.max(1, Math.floor(input.minStock)),
    };
    setProducts((prev) => [created, ...prev]);

    if (supabase) {
      void supabase.from("products").insert({
        id: created.id,
        sku: created.sku,
        serial: created.serial ?? null,
        grade: created.grade ?? null,
        name: created.name,
        category: created.category,
        price_usd: created.priceUsd,
        stock: created.stock,
        min_stock: created.minStock,
      });
    }

    return created;
  }, []);

  const adjustStock = React.useCallback((productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const nextStock = Math.max(0, p.stock + delta);
        if (supabase) {
          void supabase
            .from("products")
            .update({ stock: nextStock })
            .eq("id", productId);
        }
        return { ...p, stock: nextStock };
      })
    );
  }, []);

  const addCashMovement = React.useCallback(
    (movement: Omit<CashMovement, "id" | "time">): CashMovement => {
      const created: CashMovement = {
        ...movement,
        id: `cm-${Date.now()}`,
        time: formatHHMM(),
      };
      setCashMovements((prev) => [created, ...prev]);

      if (supabase) {
        void supabase.from("cash_movements").insert({
          id: created.id,
          time: created.time,
          type: created.type,
          concept: created.concept,
          method: created.method,
          amount_usd: created.amountUsd,
          author: created.author,
        });
      }

      return created;
    },
    []
  );

  const registerDailyClosing = React.useCallback(
    async (input: {
      closingDate: string;
      branch: string;
      openingUsd: number;
      salesUsd: number;
      expensesUsd: number;
      closedBy: string;
      notes: string;
    }) => {
      const duplicate = cashClosings.find(
        (c) =>
          c.closingDate === input.closingDate &&
          c.branch.toLowerCase() === input.branch.toLowerCase()
      );
      if (duplicate) {
        return {
          ok: false,
          error: `Ya existe un cierre registrado para ${input.branch} el ${input.closingDate}. No se permiten cierres duplicados.`,
        };
      }

      const netUsd = Number(
        (input.openingUsd + input.salesUsd - input.expensesUsd).toFixed(2)
      );
      const record: CashClosingRecord = {
        id: `close-${input.closingDate}-${Date.now()}`,
        closingDate: input.closingDate,
        branch: input.branch,
        openingUsd: input.openingUsd,
        salesUsd: input.salesUsd,
        expensesUsd: input.expensesUsd,
        netUsd,
        exchangeRate,
        closedBy: input.closedBy,
        notes: input.notes,
      };

      if (supabase) {
        const { error } = await supabase.from("cash_closings").insert({
          id: record.id,
          closing_date: record.closingDate,
          branch: record.branch,
          opening_usd: record.openingUsd,
          sales_usd: record.salesUsd,
          expenses_usd: record.expensesUsd,
          net_usd: record.netUsd,
          exchange_rate: record.exchangeRate,
          closed_by: record.closedBy,
          notes: record.notes,
        });
        if (error) {
          return {
            ok: false,
            error:
              error.code === "23505"
                ? `Ya existe un cierre único en Supabase para ${input.branch} el ${input.closingDate}.`
                : error.message,
          };
        }
      }

      setCashClosings((prev) => [record, ...prev]);
      return { ok: true, record };
    },
    [cashClosings, exchangeRate]
  );

  const createQuote = React.useCallback(
    (input: CreateQuoteInput): QuoteRecord => {
      const nextNum = 106 + quotes.length;
      const quoteNumber = `COT-LGK-0${nextNum}`;
      const totalUsd = Number(
        input.items
          .reduce(
            (sum, it) => sum + (it.isGift ? 0 : it.unitPrice * it.qty),
            0
          )
          .toFixed(2)
      );

      const created: QuoteRecord = {
        id: `cot-${Date.now()}`,
        quoteNumber,
        createdAt: formatShortNow(),
        customerName: input.customerName.trim(),
        customerDoc: input.customerDoc.trim(),
        customerPhone: input.customerPhone.trim(),
        advisorName: input.advisorName.trim() || "Camila Rojas",
        modality: input.modality,
        validityHours: input.validityHours,
        status: "VIGENTE",
        items: input.items,
        totalUsd,
        note: input.note.trim(),
      };

      setQuotes((prev) => [created, ...prev]);

      if (supabase) {
        void supabase.from("quotes").insert({
          id: created.id,
          quote_number: created.quoteNumber,
          customer_name: created.customerName,
          customer_doc: created.customerDoc,
          customer_phone: created.customerPhone,
          advisor_name: created.advisorName,
          modality: created.modality,
          validity_hours: created.validityHours,
          status: created.status,
          items: created.items,
          total_usd: created.totalUsd,
          note: created.note,
        });
      }

      return created;
    },
    [quotes.length]
  );

  const updateQuoteStatus = React.useCallback(
    (quoteId: string, status: QuoteStatus) => {
      setQuotes((prev) =>
        prev.map((q) => (q.id === quoteId ? { ...q, status } : q))
      );
      if (supabase) {
        void supabase.from("quotes").update({ status }).eq("id", quoteId);
      }
    },
    []
  );

  const value = React.useMemo(
    () => ({
      products,
      sales,
      quotes,
      cashMovements,
      cashClosings,
      activeBranch,
      setActiveBranch,
      exchangeRate,
      usdtRate,
      regularSurchargePct,
      autoRegularFromSpread,
      regularExtraMarginPct,
      casheaSurchargePct,
      casheaFeePct,
      bcvEffectiveDate,
      bcvRuleLabel,
      bcvSource,
      usdtSource,
      ratesUpdatedAt,
      isSyncingRates,
      setExchangeRate,
      updateRateSettings,
      refreshRates,
      isRemoteConnected: Boolean(supabase),
      recordSale,
      voidSale,
      createQuote,
      updateQuoteStatus,
      addProduct,
      adjustStock,
      addCashMovement,
      registerDailyClosing,
    }),
    [
      products,
      sales,
      quotes,
      cashMovements,
      cashClosings,
      activeBranch,
      setActiveBranch,
      exchangeRate,
      usdtRate,
      regularSurchargePct,
      autoRegularFromSpread,
      regularExtraMarginPct,
      casheaSurchargePct,
      casheaFeePct,
      bcvEffectiveDate,
      bcvRuleLabel,
      bcvSource,
      usdtSource,
      ratesUpdatedAt,
      isSyncingRates,
      setExchangeRate,
      updateRateSettings,
      refreshRates,
      recordSale,
      voidSale,
      createQuote,
      updateQuoteStatus,
      addProduct,
      adjustStock,
      addCashMovement,
      registerDailyClosing,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return ctx;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    "\uFEFF" +
    [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
