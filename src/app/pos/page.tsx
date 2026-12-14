"use client";

import * as React from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  CheckCircle2,
  ShoppingBag,
  Barcode,
  ShieldCheck,
  Printer,
  X,
  FileText,
  Split,
  Gift,
  Wrench,
  Truck,
  Store,
  Package,
} from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui";
import {
  DeliveryNotePrint,
  WarrantyCertificatePrint,
  type DeliveryNotePrintData,
  type PaperSize,
} from "@/components/print";
import { useStore } from "@/components/store/StoreProvider";
import {
  type DeliveryDetails,
  type DeliveryMode,
  type PaymentMethod,
  type PaymentSplit,
  type PriceModality,
  type Product,
  getStockBadgeInfo,
} from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

interface CartItem {
  uid: string;
  productId?: string;
  sku?: string;
  serial?: string;
  name: string;
  basePriceUsd: number;
  maxStock: number;
  quantity: number;
  isGift: boolean;
  isCustomService?: boolean;
}

const CATEGORIES = [
  "Todos",
  "Laptops",
  "Almacenamiento",
  "Memoria RAM",
  "Energía",
  "Servicios",
] as const;

const PAYMENT_METHODS: PaymentMethod[] = [
  "Efectivo USD",
  "Zelle",
  "Punto de Venta",
  "Pago Móvil",
  "Transferencia",
  "Cashea",
  "Parte de Pago",
];

const INITIAL_PAYMENT_METHODS: PaymentMethod[] = [
  "Efectivo USD",
  "Zelle",
  "Pago Móvil",
  "Punto de Venta",
  "Transferencia",
];

function isDivisaMethod(method: PaymentMethod): boolean {
  return (
    method === "Efectivo USD" ||
    method === "Zelle" ||
    method === "Parte de Pago"
  );
}

function isBsMethod(method: PaymentMethod): boolean {
  return (
    method === "Punto de Venta" ||
    method === "Pago Móvil" ||
    method === "Transferencia"
  );
}

export default function PosPage() {
  const {
    products,
    quotes,
    exchangeRate,
    usdtRate,
    regularSurchargePct,
    casheaFeePct,
    bcvEffectiveDate,
    bcvRuleLabel,
    recordSale,
    createQuote,
  } = useStore();

  const [query, setQuery] = React.useState("");
  const [selectedCategory, setSelectedCategory] =
    React.useState<string>("Todos");

  // Datos de Cliente y Operación
  const [customerName, setCustomerName] = React.useState("Cliente de Mostrador");
  const [customerDoc, setCustomerDoc] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [saleChannel, setSaleChannel] = React.useState<"Pasillo" | "Lead">(
    "Pasillo"
  );
  const [priceModality, setPriceModality] =
    React.useState<PriceModality>("DIVISAS");
  const [deliveryMode, setDeliveryMode] =
    React.useState<DeliveryMode>("TIENDA");
  const [deliveryDetails, setDeliveryDetails] = React.useState<DeliveryDetails>({
    carrier: "MRW",
    shippingType: "Cobro en destino",
  });
  const [casheaOrderCode, setCasheaOrderCode] = React.useState("");
  const [allowPendingBalance, setAllowPendingBalance] = React.useState(false);
  const [noChargerAuthorized, setNoChargerAuthorized] = React.useState(false);
  const [noChargerReason, setNoChargerReason] = React.useState("");
  const [note, setNote] = React.useState("");
  const [sourceQuoteNumber, setSourceQuoteNumber] = React.useState<
    string | null
  >(null);

  // Carrito + Servicio rápido
  const [cart, setCart] = React.useState<CartItem[]>([]);
  const [serviceModalOpen, setServiceModalOpen] = React.useState(false);
  const [customServiceDesc, setCustomServiceDesc] = React.useState("");
  const [customServicePrice, setCustomServicePrice] = React.useState("");

  // Pagos
  const [paymentMode, setPaymentMode] = React.useState<"single" | "mixed">(
    "single"
  );
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("Efectivo USD");
  const [casheaDownMethod, setCasheaDownMethod] =
    React.useState<PaymentMethod>("Pago Móvil");
  const [casheaDownPaymentUsd, setCasheaDownPaymentUsd] =
    React.useState<number>(0);
  const [casheaDownManual, setCasheaDownManual] =
    React.useState<boolean>(false);
  const [mixedSplits, setMixedSplits] = React.useState<PaymentSplit[]>([
    { method: "Efectivo USD", amountUsd: 0 },
    { method: "Pago Móvil", amountUsd: 0 },
  ]);

  // Post-venta y vistas imprimibles
  const [lastNoteData, setLastNoteData] =
    React.useState<DeliveryNotePrintData | null>(null);
  const [printMode, setPrintMode] = React.useState<null | "note" | "warranty">(
    null
  );
  const [paperSize, setPaperSize] = React.useState<PaperSize>("A4");
  const [savedQuoteBanner, setSavedQuoteBanner] = React.useState<string | null>(
    null
  );

  // Precargar si viene desde ?cotizacion=COT-LGK-XXXX
  React.useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const cotNum = sp.get("cotizacion");
    if (!cotNum || quotes.length === 0) return;
    const found = quotes.find(
      (q) => q.quoteNumber.toUpperCase() === cotNum.toUpperCase()
    );
    if (!found) return;

    setSourceQuoteNumber(found.quoteNumber);
    setCustomerName(found.customerName);
    setCustomerDoc(found.customerDoc);
    setCustomerPhone(found.customerPhone);
    setPriceModality(found.modality);
    setNote(found.note);
    setCart(
      found.items.map((it) => ({
        uid: `from-q-${it.id}`,
        productId: it.productId,
        sku: it.sku,
        name: it.description,
        basePriceUsd: it.unitPrice,
        maxStock: 20,
        quantity: it.qty,
        isGift: Boolean(it.isGift),
      }))
    );
  }, [quotes]);

  const filteredProducts = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === "Todos" || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.serial && p.serial.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [products, query, selectedCategory]);

  // Factor Regular (siempre usado para Bs y para TODO Cashea)
  const regularFactor = 1 + regularSurchargePct / 100;

  const usesCashea =
    priceModality === "CASHEA" ||
    (paymentMode === "single" && paymentMethod === "Cashea") ||
    (paymentMode === "mixed" && mixedSplits.some((s) => s.method === "Cashea"));

  // En Cashea o Regular todo se muestra en Precio Regular; en Divisas a Precio Promo
  const priceFactor =
    usesCashea || priceModality === "REGULAR" ? regularFactor : 1;

  const getItemEffectivePrice = (item: CartItem) =>
    item.isGift ? 0 : Number((item.basePriceUsd * priceFactor).toFixed(2));

  const basePromoTotalUsd = Number(
    cart
      .reduce(
        (sum, item) =>
          sum + (item.isGift ? 0 : item.basePriceUsd * item.quantity),
        0
      )
      .toFixed(2)
  );
  const baseRegularTotalUsd = Number(
    (basePromoTotalUsd * regularFactor).toFixed(2)
  );

  // Al cambiar método de pago único, ajustar automáticamente la modalidad de precio
  const handleSelectSingleMethod = (m: PaymentMethod) => {
    setPaymentMethod(m);
    if (m === "Cashea") {
      setPriceModality("CASHEA");
    } else if (isBsMethod(m)) {
      setPriceModality("REGULAR");
    } else {
      setPriceModality("DIVISAS");
    }
  };

  // Al seleccionar modalidad arriba, sincronizar método por defecto si corresponde
  const handleSelectModality = (mod: PriceModality) => {
    setPriceModality(mod);
    if (mod === "CASHEA") {
      setPaymentMode("single");
      setPaymentMethod("Cashea");
      setCasheaDownManual(false);
    } else if (mod === "REGULAR" && paymentMode === "single") {
      if (!isBsMethod(paymentMethod)) setPaymentMethod("Pago Móvil");
    } else if (mod === "DIVISAS" && paymentMode === "single") {
      if (!isDivisaMethod(paymentMethod)) setPaymentMethod("Efectivo USD");
    }
  };

  // Inicial automática 40% sobre Precio Regular cuando se usa Cashea
  React.useEffect(() => {
    if (usesCashea && !casheaDownManual) {
      setCasheaDownPaymentUsd(Number((baseRegularTotalUsd * 0.4).toFixed(2)));
    }
  }, [usesCashea, baseRegularTotalUsd, casheaDownManual]);

  // Recalcular automáticamente el 2do método en Pago Mixto (proporcional Divisa/Promo vs Bs/Regular)
  const recalcSecondSplit = React.useCallback(
    (splits: PaymentSplit[], leavePending: boolean): PaymentSplit[] => {
      if (leavePending || splits.length < 2 || basePromoTotalUsd <= 0) {
        return splits;
      }
      const hasCasheaSplit = splits.some((s) => s.method === "Cashea");
      const lastIdx = splits.length - 1;
      const targetMethod = splits[lastIdx].method;

      if (hasCasheaSplit || priceModality === "CASHEA") {
        // En Cashea TODO se calcula sobre Precio Regular
        const priorSum = splits
          .slice(0, lastIdx)
          .reduce((sum, s) => sum + (Number(s.amountUsd) || 0), 0);
        const remRegular = Math.max(
          0,
          Number((baseRegularTotalUsd - priorSum).toFixed(2))
        );
        return splits.map((s, i) =>
          i === lastIdx ? { ...s, amountUsd: remRegular } : s
        );
      }

      // Proporcional Divisa (Promo) vs Bolívares (Regular)
      const coveredPromo = splits.slice(0, lastIdx).reduce((sum, s) => {
        const amt = Number(s.amountUsd) || 0;
        if (isBsMethod(s.method)) {
          return sum + amt / regularFactor;
        }
        return sum + amt;
      }, 0);

      const remainingPromo = Math.max(0, basePromoTotalUsd - coveredPromo);
      const autoSecondAmount = isBsMethod(targetMethod)
        ? Number((remainingPromo * regularFactor).toFixed(2))
        : Number(remainingPromo.toFixed(2));

      return splits.map((s, i) =>
        i === lastIdx ? { ...s, amountUsd: autoSecondAmount } : s
      );
    },
    [basePromoTotalUsd, baseRegularTotalUsd, priceModality, regularFactor]
  );

  // Recalcular 2do método cuando cambia el carrito o la tasa en modo mixto
  React.useEffect(() => {
    if (paymentMode === "mixed" && !allowPendingBalance) {
      setMixedSplits((prev) => recalcSecondSplit(prev, false));
    }
  }, [
    paymentMode,
    allowPendingBalance,
    basePromoTotalUsd,
    regularFactor,
    recalcSecondSplit,
  ]);

  const addToCart = (product: Product) => {
    if (product.stock === 0) return;
    setLastNoteData(null);
    setSavedQuoteBanner(null);
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && !item.isGift
      );
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.uid === existing.uid
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          uid: `p-${product.id}-${Date.now()}`,
          productId: product.id,
          sku: product.sku,
          serial: product.serial,
          name: product.name,
          basePriceUsd: product.priceUsd,
          maxStock: product.stock,
          quantity: 1,
          isGift: false,
        },
      ];
    });
  };

  const handleAddCustomService = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(customServicePrice);
    if (!customServiceDesc.trim() || Number.isNaN(price) || price < 0) return;
    setCart((prev) => [
      ...prev,
      {
        uid: `srv-${Date.now()}`,
        sku: "SRV-TALLER",
        name: customServiceDesc.trim(),
        basePriceUsd: price,
        maxStock: 99,
        quantity: 1,
        isGift: price === 0,
        isCustomService: true,
      },
    ]);
    setCustomServiceDesc("");
    setCustomServicePrice("");
    setServiceModalOpen(false);
  };

  const updateQuantity = (uid: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.uid !== uid) return item;
          const nextQty = item.quantity + delta;
          if (nextQty <= 0) return null;
          if (nextQty > item.maxStock) return item;
          return { ...item, quantity: nextQty };
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const toggleGift = (uid: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.uid === uid ? { ...item, isGift: !item.isGift } : item
      )
    );
  };

  const removeFromCart = (uid: string) => {
    setCart((prev) => prev.filter((item) => item.uid !== uid));
  };

  // Cálculo real del total y saldos según modo (Único / Cashea / Mixto proporcional)
  const mixedPaidUsd = Number(
    mixedSplits
      .reduce((sum, s) => sum + (Number(s.amountUsd) || 0), 0)
      .toFixed(2)
  );

  const mixedCoveredPromoUsd = mixedSplits.reduce((sum, s) => {
    const amt = Number(s.amountUsd) || 0;
    if (usesCashea) return sum + amt / regularFactor;
    return sum + (isBsMethod(s.method) ? amt / regularFactor : amt);
  }, 0);

  const mixedUnpaidPromoUsd = Math.max(
    0,
    Number((basePromoTotalUsd - mixedCoveredPromoUsd).toFixed(2))
  );

  // Remanente pendiente (en Cashea sobre Regular; en Mixto sobre Regular si último método es Bs o sobre Promo si es Divisa)
  const lastSplitMethod = mixedSplits[mixedSplits.length - 1]?.method;
  const mixedRemainingUsd = usesCashea
    ? Math.max(0, Number((baseRegularTotalUsd - mixedPaidUsd).toFixed(2)))
    : lastSplitMethod && isBsMethod(lastSplitMethod)
      ? Number((mixedUnpaidPromoUsd * regularFactor).toFixed(2))
      : mixedUnpaidPromoUsd;

  const pendingBalanceUsd =
    paymentMode === "mixed" && allowPendingBalance && mixedRemainingUsd > 0.01
      ? mixedRemainingUsd
      : 0;

  // Total efectivo de la operación
  const totalUsd =
    usesCashea
      ? baseRegularTotalUsd
      : paymentMode === "mixed"
        ? Number((mixedPaidUsd + pendingBalanceUsd).toFixed(2))
        : isBsMethod(paymentMethod)
          ? baseRegularTotalUsd
          : basePromoTotalUsd;

  const totalVes = totalUsd * exchangeRate;

  // Cálculo de Financiamiento Cashea + Deducible de plataforma
  const casheaFinancedUsd = React.useMemo(() => {
    if (!usesCashea || baseRegularTotalUsd <= 0) return 0;
    if (paymentMode === "mixed") {
      const casheaPart = mixedSplits
        .filter((s) => s.method === "Cashea")
        .reduce((sum, s) => sum + (Number(s.amountUsd) || 0), 0);
      return Number(casheaPart.toFixed(2));
    }
    return Math.max(
      0,
      Number((baseRegularTotalUsd - casheaDownPaymentUsd).toFixed(2))
    );
  }, [
    usesCashea,
    baseRegularTotalUsd,
    paymentMode,
    mixedSplits,
    casheaDownPaymentUsd,
  ]);

  const casheaDeductibleUsd = Number(
    (casheaFinancedUsd * (casheaFeePct / 100)).toFixed(2)
  );
  const casheaNetReceivableUsd = Math.max(
    0,
    Number((casheaFinancedUsd - casheaDeductibleUsd).toFixed(2))
  );

  const updateSplit = (idx: number, patch: Partial<PaymentSplit>) => {
    setMixedSplits((prev) => {
      const updated = prev.map((s, i) => (i === idx ? { ...s, ...patch } : s));
      // Si el usuario editó un método distinto al último o cambió el método del último, recalcular automáticamente el 2do método
      const isEditingAmountOfLast =
        idx === updated.length - 1 && patch.amountUsd !== undefined;
      if (isEditingAmountOfLast) {
        return updated;
      }
      return recalcSecondSplit(updated, allowPendingBalance);
    });
  };

  const addSplitRow = () => {
    setMixedSplits((prev) => [
      ...prev,
      { method: "Pago Móvil", amountUsd: Math.max(0, mixedRemainingUsd) },
    ]);
  };

  const removeSplitRow = (idx: number) => {
    setMixedSplits((prev) => prev.filter((_, i) => i !== idx));
  };

  const canCheckout =
    cart.length > 0 &&
    (paymentMode === "single" ||
      mixedRemainingUsd <= 0.05 ||
      allowPendingBalance);

  const handleCheckout = () => {
    if (!canCheckout) return;

    let validSplits: PaymentSplit[] | undefined;
    let finalPaymentMethod: PaymentMethod | "Pago Mixto" =
      paymentMode === "mixed" ? "Pago Mixto" : paymentMethod;

    if (paymentMode === "single" && usesCashea) {
      finalPaymentMethod = "Cashea";
      validSplits = [
        ...(casheaDownPaymentUsd > 0
          ? [{ method: casheaDownMethod, amountUsd: casheaDownPaymentUsd }]
          : []),
        ...(casheaFinancedUsd > 0
          ? [{ method: "Cashea" as PaymentMethod, amountUsd: casheaFinancedUsd }]
          : []),
      ];
    } else if (paymentMode === "mixed") {
      validSplits = mixedSplits.filter((s) => Number(s.amountUsd) > 0);
    }

    const effectiveModality: PriceModality = usesCashea
      ? "CASHEA"
      : paymentMode === "single"
        ? isBsMethod(paymentMethod)
          ? "REGULAR"
          : "DIVISAS"
        : mixedSplits.some((s) => isBsMethod(s.method))
          ? "REGULAR"
          : "DIVISAS";

    const saved = recordSale({
      customer: customerName,
      paymentMethod: finalPaymentMethod,
      paymentSplits: validSplits,
      saleChannel,
      priceModality: effectiveModality,
      deliveryMode,
      deliveryDetails: deliveryMode !== "TIENDA" ? deliveryDetails : undefined,
      pendingBalanceUsd,
      casheaOrderCode: usesCashea ? casheaOrderCode.trim() || undefined : undefined,
      casheaFinancedUsd: usesCashea ? casheaFinancedUsd : 0,
      casheaFeePct: usesCashea ? casheaFeePct : 0,
      casheaDeductibleUsd: usesCashea ? casheaDeductibleUsd : 0,
      casheaNetReceivableUsd: usesCashea ? casheaNetReceivableUsd : 0,
      quoteNumber: sourceQuoteNumber ?? undefined,
      note: note.trim() || undefined,
      items: cart.map((c) => ({
        productId: c.productId,
        quantity: c.quantity,
      })),
      totalUsd,
    });

    setLastNoteData({
      docType: "NOTA DE ENTREGA",
      folio: saved.invoice,
      issuedAt: new Date().toLocaleString("es-VE"),
      customerName: saved.customer,
      customerDoc: customerDoc.trim() || undefined,
      customerPhone: customerPhone.trim() || undefined,
      advisorName: "Mostrador LogiK",
      modality: effectiveModality,
      exchangeRate,
      deliveryMode,
      deliveryDetails: deliveryMode !== "TIENDA" ? deliveryDetails : undefined,
      paymentSummary:
        finalPaymentMethod === "Cashea"
          ? `Cashea (Inicial ${casheaDownMethod} + Financiamiento)`
          : finalPaymentMethod,
      paymentSplits: validSplits,
      pendingBalanceUsd,
      casheaOrderCode: usesCashea ? casheaOrderCode.trim() || undefined : undefined,
      noChargerAuthorized,
      noChargerReason,
      items: cart.map((c) => ({
        sku: c.serial ? `${c.sku ?? ""} · S/N ${c.serial}` : c.sku,
        description: c.name,
        qty: c.quantity,
        unitPrice: getItemEffectivePrice(c),
        isGift: c.isGift,
      })),
      totalUsd,
      note: note.trim() || undefined,
    });

    setCart([]);
    setSourceQuoteNumber(null);
    setCasheaOrderCode("");
    setCasheaDownManual(false);
    setAllowPendingBalance(false);
    setNoChargerAuthorized(false);
    setNoChargerReason("");
    setNote("");
  };

  const handleSaveAsQuote = () => {
    if (cart.length === 0) return;
    const created = createQuote({
      customerName: customerName.trim() || "Cliente LogiK",
      customerDoc,
      customerPhone,
      advisorName: "Mostrador LogiK",
      modality: priceModality,
      validityHours: 48,
      items: cart.map((c) => ({
        id: c.uid,
        productId: c.productId,
        sku: c.sku,
        description: c.name,
        qty: c.quantity,
        unitPrice: getItemEffectivePrice(c),
        isGift: c.isGift,
      })),
      note,
    });
    setSavedQuoteBanner(
      `Cotización ${created.quoteNumber} guardada en Supabase (vigencia 48h).`
    );
  };

  // Vista Imprimible (Nota de Entrega o Certificado de Garantía)
  if (printMode && lastNoteData) {
    return (
      <div className="space-y-4 print:space-y-0">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE1DD] bg-white px-5 py-3.5 shadow-sm">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPrintMode(null)}
            >
              <X className="h-4 w-4" />
              Volver al POS
            </Button>
            <div className="inline-flex rounded-lg border border-[#DCE1DD] bg-[#F7F8F7] p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => setPaperSize("A4")}
                className={cn(
                  "rounded px-2.5 py-1 font-semibold",
                  paperSize === "A4" ? "bg-[#090D0B] text-white" : "text-[#4B5550]"
                )}
              >
                A4
              </button>
              <button
                type="button"
                onClick={() => setPaperSize("HALF_LETTER")}
                className={cn(
                  "rounded px-2.5 py-1 font-semibold",
                  paperSize === "HALF_LETTER"
                    ? "bg-[#090D0B] text-white"
                    : "text-[#4B5550]"
                )}
              >
                Media Carta
              </button>
            </div>
          </div>

          <Button
            variant="primary"
            shape="pill"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </Button>
        </div>

        <div className="rounded-2xl border border-[#DCE1DD] bg-[#ECEFED] p-4 sm:p-8 overflow-x-auto print:border-0 print:bg-white print:p-0 print:overflow-visible">
          <div className="mx-auto w-fit print:w-auto">
            {printMode === "note" ? (
              <DeliveryNotePrint paperSize={paperSize} data={lastNoteData} />
            ) : (
              <WarrantyCertificatePrint
                paperSize={paperSize}
                data={{
                  folio: `#LGK-GR-${lastNoteData.folio.slice(-4)}`,
                  issuedAt: lastNoteData.issuedAt,
                  customerName: lastNoteData.customerName,
                  customerId: lastNoteData.customerDoc || "Por registrar",
                  coveredItem:
                    lastNoteData.items[0]?.description ?? "Equipo LogiK",
                  serial: lastNoteData.items[0]?.sku ?? lastNoteData.folio,
                  invoiceNumber: lastNoteData.folio,
                  issueDate: new Date().toLocaleDateString("es-VE"),
                  durationLabel: "6 Meses (180 Días)",
                  expirationDate: "05/06/2027",
                  authorizedBy: "Mostrador LogiK",
                  supportChannel: "wa.me/584125550100 · @logik.tech",
                }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Punto de Venta &amp; Notas · LogiK</h1>
          <p className="text-sm text-[#4B5550]">
            Modalidades Divisas / Regular / Cashea, Entrega (Tienda, Delivery,
            Envío), Parte de Pago, Obsequios y Cotizaciones.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            shape="pill"
            onClick={() => setServiceModalOpen(true)}
          >
            <Wrench className="h-3.5 w-3.5" />+ Servicio / Mano de Obra
          </Button>
          <Link href="/cotizaciones">
            <Button variant="secondary" size="sm" shape="pill">
              <FileText className="h-3.5 w-3.5" />
              Ver Cotizaciones
            </Button>
          </Link>
        </div>
      </div>

      {sourceQuoteNumber && (
        <div className="flex items-center justify-between rounded-xl border border-[#C6EB73] bg-[#F2FFD6] px-4 py-2.5 text-xs font-semibold text-[#2D5A00]">
          <span>
            Convirtiendo cotización{" "}
            <strong className="font-mono">{sourceQuoteNumber}</strong> a Nota
            de Venta.
          </span>
          <button
            type="button"
            onClick={() => setSourceQuoteNumber(null)}
            className="underline"
          >
            Desvincular
          </button>
        </div>
      )}

      {savedQuoteBanner && (
        <div className="flex items-center justify-between rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857]">
          <span>{savedQuoteBanner}</span>
          <Link href="/cotizaciones" className="underline">
            Abrir Cotizaciones →
          </Link>
        </div>
      )}

      {/* Main Split POS Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Catalog & Delivery Forms */}
        <div className="space-y-4 lg:col-span-7 xl:col-span-7 min-w-0">
          {/* Modalidad de Precio + Buscador */}
          <Card padding="md" className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="field-label">Modalidad de Precio</span>
              <div className="inline-flex rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-1">
                {(
                  [
                    ["DIVISAS", "Divisas (Promo)"],
                    ["REGULAR", `Regular (+${regularSurchargePct}%)`],
                    ["CASHEA", `Cashea (Regular +${regularSurchargePct}%)`],
                  ] as [PriceModality, string][]
                ).map(([mod, label]) => (
                  <button
                    key={mod}
                    type="button"
                    onClick={() => handleSelectModality(mod)}
                    className={cn(
                      "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                      priceModality === mod
                        ? "bg-[#B6FF00] text-[#090D0B] font-bold"
                        : "text-[#4B5550] hover:text-[#090D0B]"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] px-3 py-2 text-[11px]">
              <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                <span className="text-[#090D0B] font-semibold">
                  BCV: Bs. {exchangeRate.toFixed(2)}
                </span>
                {usdtRate > 0 && (
                  <span className="text-[#2D5A00] font-semibold">
                    USDT: Bs. {usdtRate.toFixed(2)}
                  </span>
                )}
                <span className="text-[#4B5550]">
                  Recargo Regular: +{regularSurchargePct}%
                </span>
              </div>
              <span className="font-mono text-[10px] text-[#64748B]">
                {bcvRuleLabel}
                {bcvEffectiveDate ? ` · ${bcvEffectiveDate}` : ""}
              </span>
            </div>

            <Input
              inputSize="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar equipo, repuesto, SKU o Serial (ej. T14, SKU-LNV)..."
              leftIcon={<Search className="h-4 w-4" />}
              rightElement={
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#ECEFED] px-2 py-1 font-mono text-[11px] font-medium text-[#4B5550]">
                  <Barcode className="h-3.5 w-3.5" />
                  SKU / S/N
                </span>
              }
            />

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold transition-all",
                      active
                        ? "bg-[#F2FFD6] text-[#2D5A00] border border-[#C6EB73]"
                        : "bg-[#ECEFED] text-[#4B5550] border border-transparent hover:bg-slate-200/70"
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Product Grid */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {filteredProducts.map((product) => {
              const stockInfo = getStockBadgeInfo(
                product.stock,
                product.minStock
              );
              const outOfStock = product.stock === 0;
              const displayedPrice = Number(
                (product.priceUsd * priceFactor).toFixed(2)
              );

              return (
                <Card
                  key={product.id}
                  padding="md"
                  interactive={!outOfStock}
                  onClick={() => addToCart(product)}
                  className={cn(
                    "flex flex-col justify-between gap-3",
                    outOfStock && "opacity-60 cursor-not-allowed"
                  )}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="sku-code truncate">{product.sku}</span>
                      <Badge variant={stockInfo.variant}>
                        {stockInfo.label}
                      </Badge>
                    </div>
                    <h3 className="text-sm font-semibold text-[#090D0B] leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#4B5550]">
                      {product.grade ? product.grade : product.category} · Disp:{" "}
                      <span className="font-mono font-semibold text-[#090D0B]">
                        {product.stock}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-2 pt-2.5 border-t border-[#ECEFED]">
                    <div>
                      <p className="font-mono text-lg font-semibold tabular-nums text-[#090D0B]">
                        {formatCurrency(displayedPrice)}
                      </p>
                      <p className="font-mono text-[10.5px] tabular-nums text-[#828D87]">
                        {formatCurrency(displayedPrice * exchangeRate, "VES")}
                      </p>
                    </div>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F2FFD6] text-[#2D5A00]">
                      <Plus className="h-4 w-4" />
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Right: Full Checkout & Note Builder (5 cols) */}
        <Card
          padding="none"
          className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-20 overflow-hidden"
        >
          <div className="flex items-center justify-between border-b border-[#ECEFED] px-5 py-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2FFD6] text-[#2D5A00]">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div>
                <h2>Nota de Venta / Entrega</h2>
                <p className="text-xs text-[#4B5550] font-mono">
                  {priceModality} ·{" "}
                  {cart.reduce((acc, i) => acc + i.quantity, 0)} ítems
                </p>
              </div>
            </div>
            {cart.length > 0 && (
              <Button variant="danger" size="sm" onClick={() => setCart([])}>
                Vaciar
              </Button>
            )}
          </div>

          <div className="max-h-[calc(100vh-14rem)] overflow-y-auto divide-y divide-[#ECEFED]">
            {/* 1. Cliente & Canal */}
            <div className="px-5 py-3.5 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Input
                  label="Cliente"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nombre completo"
                />
                <Input
                  label="C.I. / RIF"
                  value={customerDoc}
                  onChange={(e) => setCustomerDoc(e.target.value)}
                  placeholder="V-24.819.302"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="field-label">Canal (Comisión)</span>
                <div className="inline-flex rounded-lg border border-[#DCE1DD] bg-[#F7F8F7] p-0.5 text-[11px] font-semibold">
                  {(["Pasillo", "Lead"] as const).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setSaleChannel(ch)}
                      className={cn(
                        "rounded-md px-2.5 py-1 transition-colors",
                        saleChannel === ch
                          ? "bg-[#B6FF00] text-[#090D0B] font-bold"
                          : "text-[#4B5550]"
                      )}
                    >
                      {ch === "Pasillo" ? "Pasillo" : "Lead (WA/IG)"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 2. Carrito con toggle Obsequio */}
            <div className="px-5 py-3">
              {cart.length === 0 ? (
                <div className="py-6 text-center space-y-3">
                  {lastNoteData ? (
                    <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-[#047857] space-y-3">
                      <div>
                        <CheckCircle2 className="mx-auto h-6 w-6 mb-1" />
                        <p className="text-sm font-bold">
                          Nota {lastNoteData.folio} registrada
                        </p>
                        <p className="font-mono text-xs mt-0.5">
                          {formatCurrency(lastNoteData.totalUsd)} ·{" "}
                          {lastNoteData.modality} · {lastNoteData.deliveryMode}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant="dark"
                          size="sm"
                          shape="pill"
                          onClick={() => setPrintMode("note")}
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Nota PDF
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          shape="pill"
                          onClick={() => setPrintMode("warranty")}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Garantía PDF
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#828D87]">
                      Selecciona equipos, repuestos o agrega un servicio técnico.
                    </p>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-[#ECEFED]">
                  {cart.map((item) => (
                    <div
                      key={item.uid}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#090D0B]">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="font-mono text-[11px] text-[#4B5550] tabular-nums">
                            {item.isGift
                              ? "$0.00 (Obsequio)"
                              : formatCurrency(getItemEffectivePrice(item))}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleGift(item.uid)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors",
                              item.isGift
                                ? "bg-[#F2FFD6] text-[#2D5A00]"
                                : "bg-[#ECEFED] text-[#4B5550] hover:text-[#2D5A00]"
                            )}
                            title="Marcar como Obsequio ($0.00)"
                          >
                            <Gift className="h-2.5 w-2.5" />
                            Obsequio
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.uid, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#DCE1DD] bg-white text-[#4B5550]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-5 text-center font-mono text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.uid, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-[#DCE1DD] bg-white text-[#4B5550]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.uid)}
                          className="ml-1 p-1 text-[#828D87] hover:text-[#BE123C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Modalidad de Entrega (Tienda / Delivery / Envío Nacional) */}
            <div className="px-5 py-3.5 space-y-2.5">
              <span className="field-label block">Modalidad de Entrega</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ["TIENDA", "Tienda", Store],
                    ["DELIVERY", "Delivery", Truck],
                    ["ENVIO", "Envío Nac.", Package],
                  ] as const
                ).map(([mode, label, Icon]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDeliveryMode(mode)}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-semibold transition-colors",
                      deliveryMode === mode
                        ? "border-[#B6FF00] bg-[#F2FFD6] text-[#2D5A00]"
                        : "border-[#DCE1DD] bg-white text-[#4B5550]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {deliveryMode === "DELIVERY" && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-3">
                  <input
                    placeholder="Nombre receptor"
                    value={deliveryDetails.recipientName ?? ""}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        recipientName: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  />
                  <input
                    placeholder="Teléfono receptor"
                    value={deliveryDetails.recipientPhone ?? ""}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        recipientPhone: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  />
                  <input
                    placeholder="Zona / Sector"
                    value={deliveryDetails.cityOrZone ?? ""}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        cityOrZone: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  />
                  <input
                    placeholder="Dirección / Referencia"
                    value={deliveryDetails.address ?? ""}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        address: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  />
                </div>
              )}

              {deliveryMode === "ENVIO" && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-3">
                  <select
                    value={deliveryDetails.carrier ?? "MRW"}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        carrier: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs font-semibold"
                  >
                    <option value="MRW">MRW</option>
                    <option value="Zoom">Zoom</option>
                    <option value="Tealca">Tealca</option>
                    <option value="Domesa">Domesa</option>
                  </select>
                  <select
                    value={deliveryDetails.shippingType ?? "Cobro en destino"}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        shippingType: e.target.value as
                          | "Cobro en destino"
                          | "Prepagado",
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  >
                    <option value="Cobro en destino">Cobro en destino</option>
                    <option value="Prepagado">Prepagado</option>
                  </select>
                  <input
                    placeholder="Ciudad / Estado"
                    value={deliveryDetails.cityOrZone ?? ""}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        cityOrZone: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  />
                  <input
                    placeholder="Agencia / Oficina destino"
                    value={deliveryDetails.address ?? ""}
                    onChange={(e) =>
                      setDeliveryDetails((d) => ({
                        ...d,
                        address: e.target.value,
                      }))
                    }
                    className="h-8 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs"
                  />
                </div>
              )}
            </div>

            {/* 4. Cobro: Único / Mixto (incluye Parte de Pago + Cashea + Cuenta por Cobrar) */}
            <div className="px-5 py-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="field-label">Forma de Pago</span>
                <div className="inline-flex rounded-lg border border-[#DCE1DD] bg-[#F7F8F7] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPaymentMode("single")}
                    className={cn(
                      "rounded-md px-2.5 py-1",
                      paymentMode === "single"
                        ? "bg-[#090D0B] text-white"
                        : "text-[#4B5550]"
                    )}
                  >
                    Único
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode("mixed")}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md px-2.5 py-1",
                      paymentMode === "mixed"
                        ? "bg-[#B6FF00] text-[#090D0B] font-bold"
                        : "text-[#4B5550]"
                    )}
                  >
                    <Split className="h-3 w-3" />
                    Mixto / Abono
                  </button>
                </div>
              </div>

              {paymentMode === "single" ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap gap-1.5">
                    {PAYMENT_METHODS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleSelectSingleMethod(m)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors",
                          paymentMethod === m
                            ? "border-[#B6FF00] bg-[#F2FFD6] text-[#2D5A00]"
                            : "border-[#DCE1DD] bg-white text-[#4B5550]"
                        )}
                      >
                        {m}
                        <span className="ml-1 font-mono text-[9.5px] opacity-70">
                          {m === "Cashea" || isBsMethod(m) ? "Reg" : "Promo"}
                        </span>
                      </button>
                    ))}
                  </div>

                  {paymentMethod === "Cashea" && (
                    <div className="rounded-xl border border-[#B6FF00]/25 bg-[#F2FFD6]/45 p-3 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#2D5A00]">
                          Financiamiento Cashea (Base Precio Regular)
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-[#090D0B]">
                          Total: {formatCurrency(baseRegularTotalUsd)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-[#4B5550] mb-1">
                            Método Inicial
                          </label>
                          <select
                            value={casheaDownMethod}
                            onChange={(e) =>
                              setCasheaDownMethod(
                                e.target.value as PaymentMethod
                              )
                            }
                            className="h-8 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs font-medium"
                          >
                            {INITIAL_PAYMENT_METHODS.map((im) => (
                              <option key={im} value={im}>
                                {im}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold uppercase text-[#4B5550] mb-1">
                            Inicial ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max={baseRegularTotalUsd}
                            value={casheaDownPaymentUsd || ""}
                            onChange={(e) => {
                              setCasheaDownManual(true);
                              setCasheaDownPaymentUsd(
                                Number(e.target.value) || 0
                              );
                            }}
                            className="h-8 w-full rounded-lg border border-[#CBD5E1] bg-white px-2 text-right font-mono text-xs font-semibold"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#B6FF00]/15 font-mono text-[10.5px] tabular-nums">
                        <div>
                          <span className="block text-[#64748B]">Financiado</span>
                          <strong className="text-[#090D0B]">
                            {formatCurrency(casheaFinancedUsd)}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[#64748B]">
                            Deducible (-{casheaFeePct}%)
                          </span>
                          <strong className="text-[#BE123C]">
                            -{formatCurrency(casheaDeductibleUsd)}
                          </strong>
                        </div>
                        <div>
                          <span className="block text-[#64748B]">Neto Cashea</span>
                          <strong className="text-[#047857]">
                            {formatCurrency(casheaNetReceivableUsd)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-[#4B5550]">
                    Divisa aplica <strong>Promo</strong> · Bs aplica{" "}
                    <strong>Regular (+{regularSurchargePct}%)</strong>. El 2do
                    método se calcula automáticamente.
                  </p>
                  {mixedSplits.map((split, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={split.method}
                          onChange={(e) =>
                            updateSplit(idx, {
                              method: e.target.value as PaymentMethod,
                            })
                          }
                          className="h-8 flex-1 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs font-medium"
                        >
                          {PAYMENT_METHODS.map((m) => (
                            <option key={m} value={m}>
                              {m} (
                              {m === "Cashea" || isBsMethod(m)
                                ? "Regular"
                                : "Promo"}
                              )
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={split.amountUsd || ""}
                          onChange={(e) =>
                            updateSplit(idx, {
                              amountUsd: Number(e.target.value) || 0,
                            })
                          }
                          placeholder="0.00"
                          className="h-8 w-24 rounded-lg border border-[#CBD5E1] bg-white px-2 text-right font-mono text-xs font-semibold"
                        />
                        {mixedSplits.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeSplitRow(idx)}
                            className="p-1 text-[#828D87] hover:text-[#BE123C]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      {isBsMethod(split.method) && split.amountUsd > 0 && (
                        <p className="text-right font-mono text-[10px] text-[#2D5A00] tabular-nums">
                          Equiv. Bs.{" "}
                          {(split.amountUsd * exchangeRate).toLocaleString(
                            "es-VE",
                            { minimumFractionDigits: 2 }
                          )}{" "}
                          (tasa BCV)
                        </p>
                      )}

                      {split.method === "Parte de Pago" && (
                        <div className="grid grid-cols-2 gap-1.5 pl-2 border-l-2 border-[#B6FF00]">
                          <input
                            placeholder="Modelo equipo recibido"
                            value={split.tradeInModel ?? ""}
                            onChange={(e) =>
                              updateSplit(idx, { tradeInModel: e.target.value })
                            }
                            className="h-7 rounded border border-[#CBD5E1] px-2 text-[11px]"
                          />
                          <input
                            placeholder="Serial (S/N)"
                            value={split.tradeInSerial ?? ""}
                            onChange={(e) =>
                              updateSplit(idx, {
                                tradeInSerial: e.target.value,
                              })
                            }
                            className="h-7 rounded border border-[#CBD5E1] px-2 font-mono text-[11px]"
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={addSplitRow}
                      className="font-semibold text-[#2D5A00] hover:underline"
                    >
                      + Añadir pago / Parte de Pago
                    </button>
                    <span
                      className={cn(
                        "font-mono font-semibold tabular-nums",
                        mixedRemainingUsd > 0.01
                          ? "text-[#B45309]"
                          : "text-[#047857]"
                      )}
                    >
                      {mixedRemainingUsd > 0.01
                        ? `Pendiente: ${formatCurrency(mixedRemainingUsd)}`
                        : "Cubierto ✓"}
                    </span>
                  </div>

                  <label className="flex items-center gap-2 text-xs text-[#4B5550] cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={allowPendingBalance}
                      onChange={(e) => setAllowPendingBalance(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#B6FF00]"
                    />
                    Dejar como Cuenta por Cobrar (abono parcial)
                  </label>
                </div>
              )}

              {usesCashea && (
                <Input
                  label="Número de Orden Cashea"
                  value={casheaOrderCode}
                  onChange={(e) => setCasheaOrderCode(e.target.value)}
                  placeholder="Ej. CSH-992841"
                />
              )}

              {/* Control Sin Cargador + Nota */}
              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-xs text-[#4B5550] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noChargerAuthorized}
                    onChange={(e) => setNoChargerAuthorized(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#B6FF00]"
                  />
                  Entrega sin cargador autorizada
                </label>
                {noChargerAuthorized && (
                  <input
                    value={noChargerReason}
                    onChange={(e) => setNoChargerReason(e.target.value)}
                    placeholder="Motivo de entrega sin cargador..."
                    className="h-8 w-full rounded-lg border border-[#CBD5E1] px-2.5 text-xs"
                  />
                )}
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Observaciones para la Nota de Entrega..."
                  className="h-8 w-full rounded-lg border border-[#CBD5E1] px-2.5 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Totals & Actions */}
          <div className="border-t border-[#DCE1DD] bg-[#ECEFED] px-5 py-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="field-label block">Total Operación</span>
                <span className="font-mono text-xs tabular-nums text-[#4B5550]">
                  {formatCurrency(totalVes, "VES")}
                </span>
              </div>
              <span className="kpi-amount">{formatCurrency(totalUsd)}</span>
            </div>

            <div className="space-y-2">
              <Button
                variant="primary"
                size="lg"
                shape="pill"
                fullWidth
                disabled={!canCheckout}
                onClick={handleCheckout}
              >
                <CreditCard className="h-4 w-4" />
                Emitir Nota de Venta
              </Button>

              <Button
                variant="secondary"
                size="sm"
                shape="pill"
                fullWidth
                disabled={cart.length === 0}
                onClick={handleSaveAsQuote}
              >
                <FileText className="h-3.5 w-3.5" />
                Guardar como Cotización (48h)
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Modal Servicio Técnico / Mano de Obra */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE1DD] bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#DCE1DD] px-5 py-4">
              <h2>Agregar Servicio / Mano de Obra</h2>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="p-1 text-[#4B5550]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddCustomService} className="p-5 space-y-4">
              <Input
                label="Descripción del Servicio *"
                placeholder="Ej. Migración de sistema operativo + drivers"
                value={customServiceDesc}
                onChange={(e) => setCustomServiceDesc(e.target.value)}
                required
              />
              <Input
                label="Monto USD (0 para cortesía) *"
                type="number"
                step="0.01"
                min="0"
                placeholder="25.00"
                value={customServicePrice}
                onChange={(e) => setCustomServicePrice(e.target.value)}
                required
              />
              <div className="flex justify-end gap-2">
                <Button
                  variant="secondary"
                  shape="pill"
                  onClick={() => setServiceModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" shape="pill">
                  Añadir al Carrito
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
