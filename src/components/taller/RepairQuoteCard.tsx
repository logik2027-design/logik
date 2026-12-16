"use client";

import * as React from "react";
import { CheckCircle2, Clock, Plus, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import type { QuoteLine } from "@/lib/workshop-data";
import { formatCurrency } from "@/lib/utils";

export interface RepairQuoteCardProps {
  lines: QuoteLine[];
  approved: boolean;
  approvedAt?: string;
  onAddLine?: (line: Omit<QuoteLine, "id">) => void;
  onRemoveLine?: (lineId: string) => void;
}

export function RepairQuoteCard({
  lines,
  approved,
  approvedAt,
  onAddLine,
  onRemoveLine,
}: RepairQuoteCardProps) {
  const [adding, setAdding] = React.useState(false);
  const [concept, setConcept] = React.useState("");
  const [qty, setQty] = React.useState("1");
  const [unitPrice, setUnitPrice] = React.useState("");

  const total = lines.reduce(
    (sum, line) => sum + line.qty * line.unitPrice,
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(unitPrice);
    const parsedQty = Math.max(1, Math.floor(Number(qty) || 1));
    if (!concept.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) return;

    onAddLine?.({
      concept: concept.trim(),
      qty: parsedQty,
      unitPrice: parsedPrice,
    });
    setConcept("");
    setQty("1");
    setUnitPrice("");
    setAdding(false);
  };

  return (
    <Card padding="lg" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2>Presupuesto y Repuestos</h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Desglose transparente de mano de obra y componentes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {lines.length > 0 &&
            (approved ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#047857]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Aprobado por cliente
                {approvedAt && (
                  <span className="font-mono text-[10px] font-normal opacity-80">
                    · {approvedAt}
                  </span>
                )}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-xs font-semibold text-[#B45309]">
                <Clock className="h-3.5 w-3.5" />
                Pendiente de aprobación
              </span>
            ))}

          {onAddLine && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setAdding((v) => !v)}
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar ítem
            </Button>
          )}
        </div>
      </div>

      {adding && onAddLine && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#E2E8F0] bg-[#F6F8FB] p-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-12 items-end"
        >
          <div className="sm:col-span-6 space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              Concepto / Repuesto
            </label>
            <input
              type="text"
              required
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="Ej. SSD NVMe 512GB o Mano de obra"
              className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 text-xs text-[#090D0B] focus:border-[#0047FF] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              Cant.
            </label>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs text-[#090D0B] focus:border-[#0047FF] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
              Precio USD
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              placeholder="45.00"
              className="h-9 w-full rounded-lg border border-[#CBD5E1] bg-white px-2.5 font-mono text-xs text-[#090D0B] focus:border-[#0047FF] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" variant="primary" size="sm" fullWidth>
              Añadir
            </Button>
          </div>
        </form>
      )}

      {lines.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center">
          <p className="text-sm font-semibold text-[#090D0B]">
            Sin presupuesto cargado aún
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            Haz clic en <strong>Agregar ítem</strong> para cotizar mano de obra
            y repuestos.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0]">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Concepto</TableHead>
                  <TableHead numeric>Cant.</TableHead>
                  <TableHead numeric>Precio Unit.</TableHead>
                  <TableHead numeric>Subtotal</TableHead>
                  {onRemoveLine && <TableHead className="w-10" />}
                </TableRow>
              </TableHeader>
              <TableBody>
                {lines.map((line) => (
                  <TableRow key={line.id}>
                    <TableCell className="font-medium text-[#090D0B]">
                      {line.concept}
                    </TableCell>
                    <TableCell numeric>{line.qty}</TableCell>
                    <TableCell numeric>
                      {formatCurrency(line.unitPrice)}
                    </TableCell>
                    <TableCell numeric>
                      {formatCurrency(line.qty * line.unitPrice)}
                    </TableCell>
                    {onRemoveLine && (
                      <TableCell className="text-right">
                        <button
                          type="button"
                          onClick={() => onRemoveLine(line.id)}
                          className="rounded-lg p-1 text-[#94A3B8] hover:bg-[#FFF1F2] hover:text-[#BE123C]"
                          title="Eliminar línea"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between border-t border-[#E2E8F0] bg-[#F6F8FB] px-4 py-3.5">
            <span className="field-label">Total Presupuesto</span>
            <span className="font-mono text-xl font-semibold tabular-nums text-[#090D0B]">
              {formatCurrency(total)}
            </span>
          </div>
        </div>
      )}
    </Card>
  );
}
