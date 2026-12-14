"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Barcode,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  PackageCheck,
  Plus,
  Truck,
  Upload,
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
  LOGIK_BRANCHES,
  downloadCsv,
  useStore,
} from "@/components/store/StoreProvider";
import { supabase } from "@/lib/supabase";
import { cn, formatCurrency } from "@/lib/utils";

type LogisticsTab = "carga" | "traslados" | "verificacion";

interface TransferRow {
  id: string;
  transferCode: string;
  originBranch: string;
  destinationBranch: string;
  sku: string;
  serialNumber?: string;
  quantity: number;
  carrierGuide?: string;
  status: "EN_TRANSITO" | "RECIBIDO" | "CANCELADO";
  requestedBy: string;
  notes?: string;
  createdAt: string;
}

interface ParsedBulkRow {
  sku: string;
  serial: string;
  originType: "NACIONAL_FACTURA" | "IMPORTACION_DIRECTA";
  documentReference: string;
  branch: string;
  baseCostUsd: number;
  logisticsCostUsd: number;
  prepCostUsd: number;
  valid: boolean;
}

const SAMPLE_CSV = `SKU-LNV-T14G2-I5,PF3X99AB-0101,IMPORTACION_DIRECTA,MIA-BOX-89100,Sede Principal,245,34,20
SKU-DEL-L5420-I5,DL5420-9910,NACIONAL_FACTURA,FAC-FISCAL-009210,Sede Principal,268,0,15
SKU-HPE-840G8-I7,HP840G8-5512,IMPORTACION_DIRECTA,MIA-BOX-89100,Sede Valencia,315,35,22`;

export default function LogisticaPage() {
  const { products, activeBranch, adjustStock } = useStore();
  const [tab, setTab] = React.useState<LogisticsTab>("carga");

  // --- TAB 1: CARGA MASIVA ---
  const [rawBulkText, setRawBulkText] = React.useState(SAMPLE_CSV);
  const [importingBulk, setImportingBulk] = React.useState(false);
  const [bulkFeedback, setBulkFeedback] = React.useState<string | null>(null);

  const parsedRows = React.useMemo<ParsedBulkRow[]>(() => {
    return rawBulkText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const cols = line.split(/[,;\t]/).map((c) => c.trim());
        const sku = cols[0] || "";
        const serial = cols[1] || "";
        const originType: ParsedBulkRow["originType"] =
          cols[2]?.toUpperCase() === "NACIONAL_FACTURA"
            ? "NACIONAL_FACTURA"
            : "IMPORTACION_DIRECTA";
        const documentReference = cols[3] || "LOTE-MASIVO";
        const branch = cols[4] || "Sede Principal";
        const baseCostUsd = Number(cols[5]) || 0;
        const logisticsCostUsd = Number(cols[6]) || 0;
        const prepCostUsd = Number(cols[7]) || 0;
        return {
          sku,
          serial,
          originType,
          documentReference,
          branch,
          baseCostUsd,
          logisticsCostUsd,
          prepCostUsd,
          valid: Boolean(sku && serial && baseCostUsd >= 0),
        };
      });
  }, [rawBulkText]);

  const handleDownloadTemplate = () => {
    downloadCsv(
      "plantilla-carga-masiva-logik.csv",
      [
        "SKU",
        "Serial",
        "Origen (NACIONAL_FACTURA | IMPORTACION_DIRECTA)",
        "Documento/Casillero",
        "Sede",
        "CostoBaseUSD",
        "FleteUSD",
        "PrepUSD",
      ],
      [
        [
          "SKU-LNV-T14G2-I5",
          "PF3X99AB-0101",
          "IMPORTACION_DIRECTA",
          "MIA-BOX-89100",
          "Sede Principal",
          245,
          34,
          20,
        ],
        [
          "SKU-DEL-L5420-I5",
          "DL5420-9910",
          "NACIONAL_FACTURA",
          "FAC-FISCAL-009210",
          "Sede Principal",
          268,
          0,
          15,
        ],
      ]
    );
  };

  const handleImportBulk = async () => {
    const validRows = parsedRows.filter((r) => r.valid);
    if (validRows.length === 0) return;
    setImportingBulk(true);
    setBulkFeedback(null);

    try {
      const now = Date.now();
      const payloads = validRows.map((r, i) => {
        const matchedProd = products.find(
          (p) => p.sku.toUpperCase() === r.sku.toUpperCase()
        );
        return {
          id: `su-bulk-${now}-${i}`,
          serial_number: r.serial,
          sku: r.sku,
          product_id: matchedProd?.id ?? null,
          branch: r.branch,
          status: "DISPONIBLE",
          origin_type: r.originType,
          document_reference: r.documentReference,
          has_fiscal_credit: r.originType === "NACIONAL_FACTURA",
          base_cost_usd: r.baseCostUsd,
          logistics_cost_usd: r.logisticsCostUsd,
          prep_cost_usd: r.prepCostUsd,
        };
      });

      if (supabase) {
        const { error } = await supabase
          .from("serial_units")
          .upsert(payloads, { onConflict: "serial_number" });
        if (error) throw new Error(error.message);
      }

      // Actualizar stock en memoria/productos por cada SKU encontrado
      const countByProdId = new Map<string, number>();
      payloads.forEach((p) => {
        if (p.product_id) {
          countByProdId.set(
            p.product_id,
            (countByProdId.get(p.product_id) ?? 0) + 1
          );
        }
      });
      countByProdId.forEach((delta, prodId) => adjustStock(prodId, delta));

      setBulkFeedback(
        `Carga masiva completada: ${validRows.length} unidades serializadas registradas en Supabase.`
      );
      setRawBulkText("");
    } catch (err) {
      setBulkFeedback(
        `Error al importar: ${err instanceof Error ? err.message : "Verifica tu sesión autenticada."}`
      );
    } finally {
      setImportingBulk(false);
    }
  };

  // --- TAB 2: TRASLADOS ENTRE SEDES ---
  const [transfers, setTransfers] = React.useState<TransferRow[]>([]);
  const [trfOrigin, setTrfOrigin] = React.useState("Sede Principal");
  const [trfDest, setTrfDest] = React.useState("Sede Valencia");
  const [trfSku, setTrfSku] = React.useState(products[0]?.sku ?? "SKU-LNV-T14G2-I5");
  const [trfSerial, setTrfSerial] = React.useState("");
  const [trfQty, setTrfQty] = React.useState("1");
  const [trfGuide, setTrfGuide] = React.useState("");
  const [trfNotes, setTrfNotes] = React.useState("");

  const loadTransfers = React.useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("inventory_transfers")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) {
      setTransfers(
        data.map((r) => ({
          id: String(r.id),
          transferCode: String(r.transfer_code),
          originBranch: String(r.origin_branch),
          destinationBranch: String(r.destination_branch),
          sku: String(r.sku),
          serialNumber: r.serial_number ? String(r.serial_number) : undefined,
          quantity: Number(r.quantity ?? 1),
          carrierGuide: r.carrier_guide ? String(r.carrier_guide) : undefined,
          status: r.status as TransferRow["status"],
          requestedBy: String(r.requested_by ?? "Logística LogiK"),
          notes: r.notes ? String(r.notes) : undefined,
          createdAt: new Date(r.created_at).toLocaleString("es-VE"),
        }))
      );
    }
  }, []);

  React.useEffect(() => {
    void loadTransfers();
  }, [loadTransfers]);

  const handleCreateTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trfSku || trfOrigin === trfDest) return;
    const now = Date.now();
    const row: TransferRow = {
      id: `trf-${now}`,
      transferCode: `TRL-LGK-${String(now).slice(-4)}`,
      originBranch: trfOrigin,
      destinationBranch: trfDest,
      sku: trfSku,
      serialNumber: trfSerial.trim() || undefined,
      quantity: Math.max(1, Number(trfQty) || 1),
      carrierGuide: trfGuide.trim() || "INTERNO",
      status: "EN_TRANSITO",
      requestedBy: "Logística LogiK",
      notes: trfNotes.trim() || undefined,
      createdAt: new Date().toLocaleString("es-VE"),
    };
    setTransfers((prev) => [row, ...prev]);
    setTrfSerial("");
    setTrfGuide("");
    setTrfNotes("");

    if (supabase) {
      await supabase.from("inventory_transfers").insert({
        id: row.id,
        transfer_code: row.transferCode,
        origin_branch: row.originBranch,
        destination_branch: row.destinationBranch,
        sku: row.sku,
        serial_number: row.serialNumber ?? null,
        quantity: row.quantity,
        carrier_guide: row.carrierGuide ?? null,
        status: row.status,
        requested_by: row.requestedBy,
        notes: row.notes ?? null,
      });
    }
  };

  const handleReceiveTransfer = async (trf: TransferRow) => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === trf.id ? { ...t, status: "RECIBIDO" } : t))
    );
    if (supabase) {
      await supabase
        .from("inventory_transfers")
        .update({ status: "RECIBIDO" })
        .eq("id", trf.id);
      if (trf.serialNumber) {
        await supabase
          .from("serial_units")
          .update({ branch: trf.destinationBranch, status: "DISPONIBLE" })
          .eq("serial_number", trf.serialNumber);
      }
    }
  };

  // --- TAB 3: VERIFICACIÓN DE INVENTARIOS (ESCÁNER + CONTEO CIEGO) ---
  const [scanInput, setScanInput] = React.useState("");
  const [counts, setCounts] = React.useState<Record<string, number>>({});
  const [verificationSaved, setVerificationSaved] = React.useState<
    string | null
  >(null);

  const physicalProducts = React.useMemo(
    () => products.filter((p) => p.category !== "Servicios"),
    [products]
  );

  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = scanInput.trim().toUpperCase();
    if (!code) return;

    const match = physicalProducts.find(
      (p) =>
        p.sku.toUpperCase() === code ||
        (p.serial && p.serial.toUpperCase() === code) ||
        p.name.toUpperCase().includes(code)
    );
    if (match) {
      setCounts((prev) => ({
        ...prev,
        [match.id]: (prev[match.id] ?? 0) + 1,
      }));
    }
    setScanInput("");
  };

  const handleSaveVerification = async () => {
    const details = physicalProducts.map((p) => {
      const counted = counts[p.id] ?? 0;
      return {
        sku: p.sku,
        name: p.name,
        expected: p.stock,
        counted,
        diff: counted - p.stock,
      };
    });
    const matched = details.filter((d) => d.diff === 0).length;
    const discrepancies = details.length - matched;
    const code = `VER-LGK-${String(Date.now()).slice(-4)}`;

    if (supabase) {
      await supabase.from("inventory_verifications").insert({
        id: `ver-${Date.now()}`,
        verification_code: code,
        branch: activeBranch,
        verified_by: "Auditor LogiK",
        total_skus: details.length,
        matched_skus: matched,
        discrepancy_skus: discrepancies,
        details,
      });
    }

    setVerificationSaved(
      `Acta ${code} guardada (${matched}/${details.length} SKUs exactos · ${discrepancies} diferencias).`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1>Logística, Carga Masiva y Verificación</h1>
          <p className="mt-1 text-sm text-[#52524E]">
            Importación masiva de seriales (CSV/Excel), traslados entre sedes y
            verificación física con escáner ·{" "}
            <strong className="font-mono text-xs text-[#FF4500]">
              {activeBranch === "Consolidada" ? "Todas las Sedes" : activeBranch}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/inventario/cobertura">
            <Button variant="secondary" size="sm" shape="pill">
              Cobertura Fiscal
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Button
            variant="secondary"
            size="sm"
            shape="pill"
            onClick={handleDownloadTemplate}
          >
            <Download className="h-3.5 w-3.5" />
            Plantilla CSV
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap rounded-xl border border-[#D6D6CE] bg-white p-1">
        {(
          [
            ["carga", "Carga Masiva (CSV / Excel)", FileSpreadsheet],
            ["traslados", "Traslados entre Sedes", Truck],
            ["verificacion", "Verificación & Escáner", ClipboardCheck],
          ] as [
            LogisticsTab,
            string,
            React.ComponentType<{ className?: string }>,
          ][]
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all",
              tab === id
                ? "bg-[#141414] text-white"
                : "text-[#52524E] hover:text-[#141414]"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: CARGA MASIVA */}
      {tab === "carga" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <Card padding="lg" className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2>Pegar Filas desde Excel o CSV</h2>
              <Badge variant="brand" dot={false}>
                {parsedRows.filter((r) => r.valid).length} filas válidas
              </Badge>
            </div>
            <p className="text-xs text-[#52524E]">
              Formato:{" "}
              <code className="font-mono text-[#141414]">
                SKU, Serial, Origen, DocReferencia, Sede, CostoBase, Flete, Prep
              </code>
            </p>
            <textarea
              rows={8}
              value={rawBulkText}
              onChange={(e) => setRawBulkText(e.target.value)}
              placeholder="Pega aquí las filas desde Excel o CSV..."
              className="w-full rounded-xl border border-[#CBD5E1] bg-[#F4F4F0] p-3 font-mono text-xs text-[#141414] focus:border-[#FF4500] focus:bg-white focus:outline-none"
            />
            {bulkFeedback && (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-semibold text-[#047857]">
                {bulkFeedback}
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setRawBulkText(SAMPLE_CSV)}
              >
                Cargar ejemplo
              </Button>
              <Button
                variant="primary"
                shape="pill"
                disabled={
                  importingBulk || parsedRows.filter((r) => r.valid).length === 0
                }
                onClick={() => void handleImportBulk()}
              >
                <Upload className="h-4 w-4" />
                {importingBulk
                  ? "Importando..."
                  : `Importar ${parsedRows.filter((r) => r.valid).length} Seriales`}
              </Button>
            </div>
          </Card>

          <Card padding="lg" className="lg:col-span-6 space-y-3">
            <h2>Vista Previa del Lote</h2>
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>SKU / Serial</TableHead>
                    <TableHead>Origen</TableHead>
                    <TableHead>Sede</TableHead>
                    <TableHead numeric>Landed USD</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedRows.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="py-6 text-center text-xs text-[#8A8A84]"
                      >
                        Pega filas a la izquierda para previsualizar el lote.
                      </TableCell>
                    </TableRow>
                  ) : (
                    parsedRows.map((r, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <p className="font-mono text-xs font-bold text-[#141414]">
                            {r.serial || "—"}
                          </p>
                          <p className="font-mono text-[10px] text-[#64748B]">
                            {r.sku} · {r.documentReference}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              r.originType === "NACIONAL_FACTURA"
                                ? "brand"
                                : "neutral"
                            }
                            dot={false}
                          >
                            {r.originType === "NACIONAL_FACTURA"
                              ? "Nacional"
                              : "Miami"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-[#52524E]">
                          {r.branch}
                        </TableCell>
                        <TableCell numeric className="font-mono font-bold">
                          {formatCurrency(
                            r.baseCostUsd + r.logisticsCostUsd + r.prepCostUsd
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Card>
        </div>
      )}

      {/* TAB 2: TRASLADOS ENTRE SEDES */}
      {tab === "traslados" && (
        <div className="space-y-6">
          <Card padding="lg" className="space-y-4">
            <h2>Nuevo Traslado entre Sedes / Depósitos</h2>
            <form
              onSubmit={(e) => void handleCreateTransfer(e)}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end"
            >
              <div className="space-y-1">
                <label className="field-label block">Origen</label>
                <select
                  value={trfOrigin}
                  onChange={(e) => setTrfOrigin(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold"
                >
                  {LOGIK_BRANCHES.filter((b) => b !== "Consolidada").map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="field-label block">Destino</label>
                <select
                  value={trfDest}
                  onChange={(e) => setTrfDest(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs font-semibold"
                >
                  {LOGIK_BRANCHES.filter((b) => b !== "Consolidada").map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="field-label block">SKU</label>
                <select
                  value={trfSku}
                  onChange={(e) => setTrfSku(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs font-mono"
                >
                  {physicalProducts.map((p) => (
                    <option key={p.id} value={p.sku}>
                      {p.sku}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Serial (S/N)"
                placeholder="Opcional"
                value={trfSerial}
                onChange={(e) => setTrfSerial(e.target.value)}
              />
              <Input
                label="Guía / Encomienda"
                placeholder="MRW / Tealca / Interno"
                value={trfGuide}
                onChange={(e) => setTrfGuide(e.target.value)}
              />
              <Button type="submit" variant="primary" shape="pill">
                <Plus className="h-4 w-4" />
                Despachar
              </Button>
            </form>
          </Card>

          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Ruta (Origen → Destino)</TableHead>
                  <TableHead>SKU / S/N</TableHead>
                  <TableHead>Guía</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead align="right">Acción</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transfers.map((trf) => (
                  <TableRow key={trf.id}>
                    <TableCell className="font-mono text-xs font-bold text-[#FF4500]">
                      {trf.transferCode}
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-[#141414]">
                      {trf.originBranch} → {trf.destinationBranch}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {trf.sku}
                      {trf.serialNumber ? ` · S/N ${trf.serialNumber}` : ""} (×
                      {trf.quantity})
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#52524E]">
                      {trf.carrierGuide || "INTERNO"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          trf.status === "RECIBIDO"
                            ? "success"
                            : trf.status === "EN_TRANSITO"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {trf.status}
                      </Badge>
                    </TableCell>
                    <TableCell align="right">
                      {trf.status === "EN_TRANSITO" ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => void handleReceiveTransfer(trf)}
                        >
                          <PackageCheck className="h-3.5 w-3.5 text-[#047857]" />
                          Confirmar Recepción
                        </Button>
                      ) : (
                        <span className="font-mono text-[11px] text-[#047857]">
                          Recibido ✓
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      )}

      {/* TAB 3: VERIFICACIÓN DE INVENTARIOS (ESCÁNER + CONTEO CIEGO) */}
      {tab === "verificacion" && (
        <div className="space-y-5">
          <Card padding="lg" className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2>Escáner de Verificación Física (Conteo Ciego)</h2>
                <p className="text-xs text-[#52524E]">
                  Escanea códigos de barras SKU o S/N con pistola láser (Enter
                  automático) o ajusta el conteo manual antes de guardar el acta
                  en Supabase.
                </p>
              </div>
              <Button
                variant="primary"
                shape="pill"
                onClick={() => void handleSaveVerification()}
              >
                <CheckCircle2 className="h-4 w-4" />
                Guardar Acta de Verificación
              </Button>
            </div>

            <form onSubmit={handleScanSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Barcode className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#FF4500]" />
                <input
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  placeholder="Escanea SKU o S/N aquí y presiona Enter..."
                  className="h-11 w-full rounded-xl border border-[#FF4500]/40 bg-[#F4F4F0] pl-9 pr-3 font-mono text-sm font-semibold text-[#141414] focus:border-[#FF4500] focus:bg-white focus:outline-none"
                  autoFocus
                />
              </div>
              <Button type="submit" variant="dark" shape="rounded">
                Sumar (+1)
              </Button>
            </form>

            {verificationSaved && (
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-2.5 text-xs font-semibold text-[#047857]">
                {verificationSaved}
              </div>
            )}
          </Card>

          <TableContainer>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Modelo / Componente</TableHead>
                  <TableHead numeric>Sistema</TableHead>
                  <TableHead numeric>Conteo Físico</TableHead>
                  <TableHead align="right">Diferencia</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {physicalProducts.map((p) => {
                  const counted = counts[p.id] ?? 0;
                  const diff = counted - p.stock;
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-xs font-semibold text-[#FF4500]">
                        {p.sku}
                      </TableCell>
                      <TableCell className="font-semibold text-[#141414]">
                        {p.name}
                      </TableCell>
                      <TableCell numeric className="font-mono tabular-nums">
                        {p.stock}
                      </TableCell>
                      <TableCell numeric>
                        <input
                          type="number"
                          min="0"
                          value={counted}
                          onChange={(e) =>
                            setCounts((prev) => ({
                              ...prev,
                              [p.id]: Math.max(0, Number(e.target.value) || 0),
                            }))
                          }
                          className="h-8 w-20 rounded-lg border border-[#CBD5E1] px-2 text-right font-mono text-xs font-bold"
                        />
                      </TableCell>
                      <TableCell align="right">
                        <Badge
                          variant={
                            diff === 0
                              ? "success"
                              : diff > 0
                                ? "brand"
                                : "danger"
                          }
                          dot={false}
                        >
                          <span className="font-mono tabular-nums">
                            {diff === 0 ? "0 (OK)" : diff > 0 ? `+${diff}` : diff}
                          </span>
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
      )}
    </div>
  );
}
