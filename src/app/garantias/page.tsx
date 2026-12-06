"use client";

import * as React from "react";
import {
  Search,
  Printer,
  ShieldCheck,
  AlertCircle,
  Plus,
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
import { WarrantyCertificatePrint } from "@/components/print";
import { downloadCsv } from "@/components/store/StoreProvider";
import { supabase } from "@/lib/supabase";

type WarrantyStatus = "Vigente" | "Por Vencer" | "En Reclamo" | "Vencida";

interface WarrantyRecord {
  id: string;
  folio: string;
  customerName: string;
  customerId: string;
  coveredItem: string;
  serial: string;
  invoiceNumber: string;
  issueDate: string;
  durationLabel: string;
  expirationDate: string;
  status: WarrantyStatus;
}

const INITIAL_WARRANTIES: WarrantyRecord[] = [
  {
    id: "w-1",
    folio: "#LGK-GR-0482",
    customerName: "Andrés Eduardo Villalobos",
    customerId: "V-24.819.302",
    coveredItem: "Lenovo ThinkPad T14 Gen 2 (i5 · 16GB · 512GB · Grado A+)",
    serial: "PF3X92KL-8410",
    invoiceNumber: "FAC-004892",
    issueDate: "29/11/2026",
    durationLabel: "6 Meses (180 Días)",
    expirationDate: "28/05/2027",
    status: "Vigente",
  },
  {
    id: "w-2",
    folio: "#LGK-GR-0481",
    customerName: "Carlos Eduardo Méndez",
    customerId: "V-21.309.114",
    coveredItem: "Lenovo ThinkPad X1 Carbon Gen 9 (i7 · 16GB · Grado A+)",
    serial: "PF2K81ZQ-1102",
    invoiceNumber: "FAC-004891",
    issueDate: "28/11/2026",
    durationLabel: "6 Meses (180 Días)",
    expirationDate: "27/05/2027",
    status: "Vigente",
  },
  {
    id: "w-3",
    folio: "#LGK-GR-0475",
    customerName: "Valentina Morales Peña",
    customerId: "V-26.104.590",
    coveredItem: 'Reemplazo Panel LCD 14.0" FHD+ IPS (Servicio Taller)',
    serial: "PF2K81ZQ-1102",
    invoiceNumber: "#LGK-ST-0146",
    issueDate: "28/11/2026",
    durationLabel: "90 Días",
    expirationDate: "26/02/2027",
    status: "Vigente",
  },
  {
    id: "w-4",
    folio: "#LGK-GR-0412",
    customerName: "Inversiones Altamira C.A.",
    customerId: "J-40192837-5",
    coveredItem: "Dell Latitude 5420 (i5 · 16GB · 512GB · Grado A)",
    serial: "8H4K2P3-0542",
    invoiceNumber: "FAC-004412",
    issueDate: "15/06/2026",
    durationLabel: "6 Meses (180 Días)",
    expirationDate: "12/12/2026",
    status: "Por Vencer",
  },
];

function getWarrantyVariant(status: WarrantyStatus) {
  switch (status) {
    case "Vigente":
      return "success" as const;
    case "Por Vencer":
      return "warning" as const;
    case "En Reclamo":
      return "brand" as const;
    case "Vencida":
      return "neutral" as const;
  }
}

export default function GarantiasPage() {
  const [records, setRecords] =
    React.useState<WarrantyRecord[]>(INITIAL_WARRANTIES);
  const [query, setQuery] = React.useState("");
  const [printingRecord, setPrintingRecord] =
    React.useState<WarrantyRecord | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase
      .from("warranties")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (active && data && data.length > 0) {
          setRecords(
            data.map((r) => ({
              id: r.id,
              folio: r.folio,
              customerName: r.customer_name,
              customerId: r.customer_id,
              coveredItem: r.covered_item,
              serial: r.serial,
              invoiceNumber: r.invoice_number,
              issueDate: r.issue_date,
              durationLabel: r.duration_label,
              expirationDate: r.expiration_date,
              status: r.status as WarrantyStatus,
            }))
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const [customerName, setCustomerName] = React.useState("");
  const [customerId, setCustomerId] = React.useState("");
  const [coveredItem, setCoveredItem] = React.useState("");
  const [serial, setSerial] = React.useState("");
  const [invoiceNumber, setInvoiceNumber] = React.useState("");
  const [durationLabel, setDurationLabel] =
    React.useState("6 Meses (180 Días)");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.folio.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.serial.toLowerCase().includes(q) ||
        r.coveredItem.toLowerCase().includes(q)
    );
  }, [records, query]);

  const handleMarkClaim = (id: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "En Reclamo" } : r))
    );
    if (supabase) {
      void supabase
        .from("warranties")
        .update({ status: "En Reclamo" })
        .eq("id", id);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !coveredItem.trim() || !serial.trim()) return;
    const nextNum = 483 + records.length;
    const created: WarrantyRecord = {
      id: `w-${Date.now()}`,
      folio: `#LGK-GR-0${nextNum}`,
      customerName: customerName.trim(),
      customerId: customerId.trim() || "Por registrar",
      coveredItem: coveredItem.trim(),
      serial: serial.trim().toUpperCase(),
      invoiceNumber: invoiceNumber.trim() || `FAC-00${4900 + records.length}`,
      issueDate: "02/12/2026",
      durationLabel,
      expirationDate: durationLabel.includes("90")
        ? "02/03/2027"
        : "01/06/2027",
      status: "Vigente",
    };
    setRecords((prev) => [created, ...prev]);

    if (supabase) {
      void supabase.from("warranties").insert({
        id: created.id,
        folio: created.folio,
        customer_name: created.customerName,
        customer_id: created.customerId,
        covered_item: created.coveredItem,
        serial: created.serial,
        invoice_number: created.invoiceNumber,
        issue_date: created.issueDate,
        duration_label: created.durationLabel,
        expiration_date: created.expirationDate,
        status: created.status,
      });
    }
    setCustomerName("");
    setCustomerId("");
    setCoveredItem("");
    setSerial("");
    setInvoiceNumber("");
    setModalOpen(false);
    setPrintingRecord(created);
  };

  if (printingRecord) {
    return (
      <div className="space-y-4 print:space-y-0">
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-sm">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setPrintingRecord(null)}
          >
            <X className="h-4 w-4" />
            Volver a Garantías
          </Button>
          <Button
            variant="primary"
            shape="pill"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" />
            Imprimir / Guardar PDF
          </Button>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 sm:p-8 overflow-x-auto print:border-0 print:bg-white print:p-0 print:overflow-visible">
          <div className="mx-auto w-fit print:w-auto">
            <WarrantyCertificatePrint
              paperSize="A4"
              data={{
                folio: printingRecord.folio,
                issuedAt: `${printingRecord.issueDate} · 11:00 AM`,
                customerName: printingRecord.customerName,
                customerId: printingRecord.customerId,
                coveredItem: printingRecord.coveredItem,
                serial: printingRecord.serial,
                invoiceNumber: printingRecord.invoiceNumber,
                issueDate: printingRecord.issueDate,
                durationLabel: printingRecord.durationLabel,
                expirationDate: printingRecord.expirationDate,
                authorizedBy: "Dirección Técnica LogiK",
                supportChannel: "wa.me/584125550100 · @logik.tech",
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  const handleExportCsv = () => {
    downloadCsv(
      "garantias-logik.csv",
      [
        "Folio",
        "Factura / Orden",
        "Cliente",
        "C.I. / RIF",
        "Equipo / Servicio",
        "Serial S/N",
        "Emisión",
        "Duración",
        "Vencimiento",
        "Estado",
      ],
      filtered.map((r) => [
        r.folio,
        r.invoiceNumber,
        r.customerName,
        r.customerId,
        r.coveredItem,
        r.serial,
        r.issueDate,
        r.durationLabel,
        r.expirationDate,
        r.status,
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1>Garantías · LogiK</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Control de vigencias por serial S/N, recepción de reclamos y
            certificados foliados emitidos.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download className="h-4 w-4" />
            Exportar CSV/Excel
          </Button>
          <Button
            variant="primary"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Emitir Certificado
          </Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card padding="md">
          <span className="field-label">Garantías Vigentes</span>
          <p className="kpi-amount mt-2 text-[#047857]">
            {records.filter((r) => r.status === "Vigente").length}
          </p>
        </Card>
        <Card padding="md">
          <span className="field-label">Por Vencer (≤ 15 días)</span>
          <p className="kpi-amount mt-2 text-[#B45309]">
            {records.filter((r) => r.status === "Por Vencer").length}
          </p>
        </Card>
        <Card padding="md">
          <span className="field-label">En Reclamo / Taller</span>
          <p className="kpi-amount mt-2 text-[#0052FF]">
            {records.filter((r) => r.status === "En Reclamo").length}
          </p>
        </Card>
      </div>

      {/* Search */}
      <Card padding="md">
        <div className="max-w-md">
          <Input
            inputSize="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Validar por serial S/N, folio #LGK-GR o cliente..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </Card>

      {/* Table */}
      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Folio</TableHead>
              <TableHead>Cliente</TableHead>
              <TableHead>Equipo / S/N</TableHead>
              <TableHead>Vigencia</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead align="right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((rec) => (
              <TableRow key={rec.id}>
                <TableCell>
                  <p className="font-mono text-xs font-semibold text-[#0052FF]">
                    {rec.folio}
                  </p>
                  <p className="font-mono text-[10px] text-[#94A3B8]">
                    {rec.invoiceNumber}
                  </p>
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-[#0A0A0A] text-xs">
                    {rec.customerName}
                  </p>
                  <p className="font-mono text-[10px] text-[#475569]">
                    {rec.customerId}
                  </p>
                </TableCell>
                <TableCell className="max-w-[260px]">
                  <p className="truncate text-xs font-medium text-[#0A0A0A]">
                    {rec.coveredItem}
                  </p>
                  <p className="font-mono text-[10px] text-[#475569]">
                    S/N {rec.serial}
                  </p>
                </TableCell>
                <TableCell className="font-mono text-xs text-[#475569] whitespace-nowrap">
                  <p className="text-[#0A0A0A] font-semibold">
                    Hasta {rec.expirationDate}
                  </p>
                  <p className="text-[10px]">{rec.durationLabel}</p>
                </TableCell>
                <TableCell>
                  <Badge variant={getWarrantyVariant(rec.status)}>
                    {rec.status}
                  </Badge>
                </TableCell>
                <TableCell align="right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    {rec.status !== "En Reclamo" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleMarkClaim(rec.id)}
                        title="Registrar ingreso por garantía"
                      >
                        <AlertCircle className="h-3.5 w-3.5" />
                        Reclamo
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setPrintingRecord(rec)}
                    >
                      <Printer className="h-3.5 w-3.5" />
                      PDF
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal Emitir Certificado */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div className="w-full max-w-lg rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#0052FF]" />
                <h2>Emitir Certificado de Garantía</h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-[#475569] hover:bg-[#F1F5F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label="Cliente *"
                  placeholder="Nombre completo"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
                <Input
                  label="Cédula / RIF"
                  placeholder="V-24.819.302"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                />
              </div>
              <Input
                label="Equipo o Servicio Cubierto *"
                placeholder="Lenovo ThinkPad T14 Gen 2 (Grado A+)"
                value={coveredItem}
                onChange={(e) => setCoveredItem(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input
                  label="Serial (S/N) *"
                  placeholder="PF3X92KL"
                  value={serial}
                  onChange={(e) => setSerial(e.target.value)}
                  required
                />
                <Input
                  label="Factura / Orden"
                  placeholder="FAC-004895"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                />
                <div className="space-y-1.5">
                  <label className="field-label block">Vigencia</label>
                  <select
                    value={durationLabel}
                    onChange={(e) => setDurationLabel(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#0A0A0A] focus:border-[#0052FF] focus:outline-none"
                  >
                    <option value="6 Meses (180 Días)">6 Meses</option>
                    <option value="90 Días">90 Días (Taller)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2.5 border-t border-[#F1F5F9] pt-4">
                <Button
                  variant="secondary"
                  shape="pill"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" variant="primary" shape="pill">
                  Emitir y Ver PDF
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
