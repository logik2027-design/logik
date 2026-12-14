"use client";

import * as React from "react";
import Link from "next/link";
import {
  Plus,
  Printer,
  Copy,
  Check,
  ArrowRightCircle,
  XCircle,
  Gift,
  Trash2,
  X,
  Download,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  Input,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import {
  DeliveryNotePrint,
  type PaperSize,
} from "@/components/print";
import { downloadCsv, useStore } from "@/components/store/StoreProvider";
import type {
  PriceModality,
  QuoteLineItem,
  QuoteRecord,
  QuoteStatus,
} from "@/lib/mock-data";
import { cn, formatCurrency } from "@/lib/utils";

function getQuoteStatusVariant(status: QuoteStatus) {
  switch (status) {
    case "VIGENTE":
      return "success" as const;
    case "CONVERTIDA":
      return "brand" as const;
    case "VENCIDA":
      return "warning" as const;
    case "ANULADA":
      return "neutral" as const;
  }
}

export default function CotizacionesPage() {
  const {
    products,
    quotes,
    exchangeRate,
    regularSurchargePct,
    createQuote,
    updateQuoteStatus,
  } = useStore();

  const [customerName, setCustomerName] = React.useState("");
  const [customerDoc, setCustomerDoc] = React.useState("");
  const [customerPhone, setCustomerPhone] = React.useState("");
  const [modality, setModality] = React.useState<PriceModality>("DIVISAS");
  const [validityHours, setValidityHours] = React.useState("48");
  const [note, setNote] = React.useState("");
  const [selectedProductId, setSelectedProductId] = React.useState("");
  const [lines, setLines] = React.useState<QuoteLineItem[]>([]);

  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [printingQuote, setPrintingQuote] = React.useState<QuoteRecord | null>(
    null
  );
  const [paperSize, setPaperSize] = React.useState<PaperSize>("A4");

  const priceFactor =
    modality === "REGULAR" || modality === "CASHEA"
      ? 1 + regularSurchargePct / 100
      : 1;

  const handleAddProductLine = () => {
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;
    setLines((prev) => [
      ...prev,
      {
        id: `ql-${Date.now()}`,
        productId: prod.id,
        sku: prod.sku,
        description: prod.name,
        qty: 1,
        unitPrice: Number((prod.priceUsd * priceFactor).toFixed(2)),
        isGift: false,
      },
    ]);
    setSelectedProductId("");
  };

  const toggleLineGift = (id: string) => {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, isGift: !l.isGift } : l))
    );
  };

  const removeLine = (id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id));
  };

  const draftTotal = lines.reduce(
    (sum, l) => sum + (l.isGift ? 0 : l.unitPrice * l.qty),
    0
  );

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || lines.length === 0) return;
    createQuote({
      customerName,
      customerDoc,
      customerPhone,
      advisorName: "Camila Rojas",
      modality,
      validityHours: Number(validityHours) || 48,
      items: lines,
      note,
    });
    setCustomerName("");
    setCustomerDoc("");
    setCustomerPhone("");
    setNote("");
    setLines([]);
  };

  const handleCopyWhatsApp = async (q: QuoteRecord) => {
    const itemLines = q.items.map(
      (i) =>
        `• ${i.qty}x ${i.description} — ${
          i.isGift ? "OBSEQUIO ($0.00)" : formatCurrency(i.unitPrice * i.qty)
        }`
    );
    const text = [
      `*COTIZACIÓN LOGIK ${q.quoteNumber}*`,
      `Cliente: ${q.customerName}`,
      `Modalidad: ${q.modality} · Vigencia: ${q.validityHours}h`,
      ``,
      ...itemLines,
      ``,
      `*Total:* ${formatCurrency(q.totalUsd)} (${formatCurrency(
        q.totalUsd * exchangeRate,
        "VES"
      )})`,
      q.modality === "CASHEA"
        ? `Cashea: Inicial 40% (${formatCurrency(q.totalUsd * 0.4)}) + 3 cuotas de ${formatCurrency((q.totalUsd * 0.6) / 3)}`
        : "",
      q.note ? `Nota: ${q.note}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedId(q.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  if (printingQuote) {
    return (
      <div className="space-y-4 print:space-y-0">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE1DD] bg-white px-5 py-3.5 shadow-sm">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setPrintingQuote(null)}
            >
              <X className="h-4 w-4" />
              Volver a Cotizaciones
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
            <DeliveryNotePrint
              paperSize={paperSize}
              data={{
                docType: "COTIZACIÓN",
                folio: printingQuote.quoteNumber,
                issuedAt: printingQuote.createdAt,
                customerName: printingQuote.customerName,
                customerDoc: printingQuote.customerDoc || undefined,
                customerPhone: printingQuote.customerPhone || undefined,
                advisorName: printingQuote.advisorName,
                modality: printingQuote.modality,
                exchangeRate,
                validityLabel: `${printingQuote.validityHours} horas`,
                items: printingQuote.items.map((i) => ({
                  sku: i.sku,
                  description: i.description,
                  qty: i.qty,
                  unitPrice: i.unitPrice,
                  isGift: i.isGift,
                })),
                totalUsd: printingQuote.totalUsd,
                note: printingQuote.note || undefined,
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  const handleExportCsv = () => {
    downloadCsv(
      "cotizaciones-logik.csv",
      [
        "Folio",
        "Fecha",
        "Cliente",
        "Documento",
        "Teléfono",
        "Asesor",
        "Modalidad",
        "Estado",
        "Ítems",
        "Total USD",
      ],
      quotes.map((q) => [
        q.quoteNumber,
        q.createdAt,
        q.customerName,
        q.customerDoc,
        q.customerPhone,
        q.advisorName,
        q.modality,
        q.status,
        q.items.length,
        q.totalUsd.toFixed(2),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Cotizaciones · LogiK</h1>
          <p className="mt-1 text-sm text-[#4B5550]">
            Crea presupuestos en modalidad Divisas, Regular o Cashea, compártelos
            por WhatsApp/PDF y conviértelos a Nota de Venta en un clic.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="brand" dot={false}>
            {quotes.length} cotizaciones registradas
          </Badge>
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Exportar CSV/Excel
          </Button>
        </div>
      </div>

      {/* Nueva Cotización */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2>Nueva Cotización</h2>
          <div className="inline-flex rounded-xl border border-[#DCE1DD] bg-[#F7F8F7] p-1">
            {(["DIVISAS", "REGULAR", "CASHEA"] as PriceModality[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModality(m)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                  modality === m
                    ? "bg-[#B6FF00] text-[#090D0B] font-bold"
                    : "text-[#4B5550] hover:text-[#090D0B]"
                )}
              >
                {m === "REGULAR"
                  ? `REGULAR (+${regularSurchargePct}%)`
                  : m === "CASHEA"
                    ? `CASHEA (Regular +${regularSurchargePct}%)`
                    : m}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleCreateQuote} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <Input
              label="Cliente *"
              placeholder="Nombre o Empresa"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              required
            />
            <Input
              label="C.I. / RIF"
              placeholder="J-40192837-5"
              value={customerDoc}
              onChange={(e) => setCustomerDoc(e.target.value)}
            />
            <Input
              label="WhatsApp"
              placeholder="+58 412-555-0194"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="field-label block">Vigencia</label>
              <select
                value={validityHours}
                onChange={(e) => setValidityHours(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-sm text-[#090D0B] focus:border-[#B6FF00] focus:outline-none"
              >
                <option value="24">24 horas</option>
                <option value="48">48 horas</option>
                <option value="72">72 horas</option>
                <option value="168">7 días</option>
              </select>
            </div>
          </div>

          {/* Selector de producto para agregar línea */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="h-10 flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm text-[#090D0B] focus:border-[#B6FF00] focus:outline-none"
            >
              <option value="">
                Seleccionar equipo o repuesto del catálogo LogiK...
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name} ({formatCurrency(p.priceUsd * priceFactor)})
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="secondary"
              onClick={handleAddProductLine}
              disabled={!selectedProductId}
            >
              <Plus className="h-4 w-4" />
              Añadir ítem
            </Button>
          </div>

          {lines.length > 0 && (
            <div className="rounded-xl border border-[#DCE1DD] divide-y divide-[#ECEFED] overflow-hidden">
              {lines.map((line) => (
                <div
                  key={line.id}
                  className="flex items-center justify-between gap-3 bg-[#F7F8F7] px-4 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[#090D0B] truncate">
                      {line.description}
                    </p>
                    <p className="font-mono text-[10px] text-[#4B5550]">
                      {line.sku}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleLineGift(line.id)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-semibold",
                        line.isGift
                          ? "bg-[#F2FFD6] text-[#2D5A00]"
                          : "bg-white border border-[#DCE1DD] text-[#4B5550]"
                      )}
                    >
                      <Gift className="h-3 w-3" />
                      Obsequio
                    </button>
                    <span className="font-mono font-semibold w-20 text-right">
                      {line.isGift
                        ? "$0.00"
                        : formatCurrency(line.unitPrice * line.qty)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLine(line.id)}
                      className="text-[#828D87] hover:text-[#BE123C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between bg-white px-4 py-3">
                <span className="field-label">Total Cotización ({modality})</span>
                <span className="font-mono text-lg font-bold text-[#090D0B]">
                  {formatCurrency(draftTotal)}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Nota comercial (ej. Garantía escrita 6 meses, funda de cortesía)..."
              className="h-10 flex-1 rounded-xl border border-[#CBD5E1] bg-white px-3 text-sm focus:border-[#B6FF00] focus:outline-none"
            />
            <Button
              type="submit"
              variant="primary"
              shape="pill"
              disabled={!customerName.trim() || lines.length === 0}
            >
              Guardar Cotización
            </Button>
          </div>
        </form>
      </Card>

      {/* Historial de Cotizaciones */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Folio</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Modalidad</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead numeric>Total USD</TableHead>
              <TableHead align="right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {quotes.map((q) => (
              <TableRow key={q.id}>
                <TableCell>
                  <p className="font-mono text-xs font-semibold text-[#2D5A00]">
                    {q.quoteNumber}
                  </p>
                  <p className="text-[10px] text-[#828D87]">
                    Vigencia {q.validityHours}h
                  </p>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-xs text-[#090D0B]">
                    {q.customerName}
                  </p>
                  <p className="font-mono text-[10px] text-[#4B5550]">
                    {q.items.length} ítems · {q.advisorName}
                  </p>
                </TableCell>
                <TableCell>
                  <Badge variant="neutral" dot={false}>
                    {q.modality}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={getQuoteStatusVariant(q.status)}>
                    {q.status}
                  </Badge>
                </TableCell>
                <TableCell numeric>{formatCurrency(q.totalUsd)}</TableCell>
                <TableCell align="right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    {q.status === "VIGENTE" && (
                      <Link href={`/pos?cotizacion=${q.quoteNumber}`}>
                        <Button variant="primary" size="sm">
                          <ArrowRightCircle className="h-3.5 w-3.5" />
                          A Venta
                        </Button>
                      </Link>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPrintingQuote(q)}
                    >
                      <Printer className="h-3.5 w-3.5" />
                      PDF
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleCopyWhatsApp(q)}
                      title="Copiar para WhatsApp"
                    >
                      {copiedId === q.id ? (
                        <Check className="h-3.5 w-3.5 text-[#047857]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    {q.status === "VIGENTE" && (
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => updateQuoteStatus(q.id, "ANULADA")}
                        title="Anular cotización"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}
