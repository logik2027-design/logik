import * as React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import {
  getOrderQuoteTotal,
  type WorkshopOrder,
} from "@/lib/workshop-data";
import { cn, formatCurrency } from "@/lib/utils";

export interface ServiceOrderCardProps {
  order: WorkshopOrder;
}

export function ServiceOrderCard({ order }: ServiceOrderCardProps) {
  const quoteTotal = getOrderQuoteTotal(order);

  return (
    <Link
      href={`/taller/${order.id}`}
      className="block rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(10,10,10,0.03)] transition-all duration-150 hover:border-[#0052FF]/50 hover:shadow-[0_4px_12px_rgba(10,10,10,0.05)]"
    >
      {/* Top Row: Folio + Priority Dot + Elapsed */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            title={order.priority === "Urgente" ? "Prioridad Urgente" : "Prioridad Normal"}
            className={cn(
              "h-2 w-2 shrink-0 rounded-full",
              order.priority === "Urgente" ? "bg-[#BE123C]" : "bg-[#94A3B8]"
            )}
          />
          <span className="font-mono text-xs font-semibold tabular-nums text-[#0052FF] truncate">
            {order.folio}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[#94A3B8] shrink-0">
          <Clock className="h-3 w-3" />
          {order.elapsedLabel}
        </span>
      </div>

      {/* Body: Brand/Model + Customer + 1-line truncated issue */}
      <div className="mt-2.5 space-y-1">
        <p className="font-display text-sm font-bold tracking-tight text-[#0A0A0A] truncate">
          {order.device.brand} {order.device.model}
        </p>
        <p className="text-xs font-medium text-[#475569] truncate">
          {order.customer.fullName}
        </p>
        <p className="text-xs text-[#94A3B8] truncate">
          {order.reportedIssue}
        </p>
      </div>

      {/* Footer: Technician Avatar + Compact Quote Badge */}
      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#F1F5F9] pt-3">
        <div className="flex items-center gap-2 min-w-0">
          <span
            title={order.technician.name}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F1F5F9] font-mono text-[10px] font-semibold text-[#0A0A0A]"
          >
            {order.technician.initials}
          </span>
          <span className="truncate text-[11px] font-medium text-[#475569]">
            {order.technician.name.split(" ")[0]}
          </span>
        </div>

        <span
          className={cn(
            "shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums",
            quoteTotal > 0
              ? "bg-[#F1F5F9] text-[#0A0A0A] border border-[#E2E8F0]"
              : "bg-[#F8FAFC] text-[#94A3B8] border border-dashed border-[#CBD5E1]"
          )}
        >
          {quoteTotal > 0 ? formatCurrency(quoteTotal) : "Sin cotizar"}
        </span>
      </div>
    </Link>
  );
}
