import * as React from "react";
import { cn } from "@/lib/utils";

export const TableContainer = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "rounded-2xl border border-[#E2E8F0] bg-white overflow-hidden shadow-[0_1px_2px_rgba(10,10,10,0.04),0_4px_16px_-4px_rgba(15,23,42,0.07)]",
      className
    )}
    {...props}
  >
    <div className="w-full overflow-x-auto">{children}</div>
  </div>
));
TableContainer.displayName = "TableContainer";

export const Table = React.forwardRef<
  HTMLTableElement,
  React.TableHTMLAttributes<HTMLTableElement>
>(({ className, ...props }, ref) => (
  <table
    ref={ref}
    className={cn("w-full border-collapse text-left text-sm tabular-nums", className)}
    {...props}
  />
));
Table.displayName = "Table";

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    className={cn(
      "bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#475569]",
      className
    )}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("divide-y divide-slate-100", className)} {...props} />
));
TableBody.displayName = "TableBody";

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className, ...props }, ref) => (
  <tr
    ref={ref}
    className={cn(
      "border-b border-slate-100 last:border-b-0 transition-colors duration-150 hover:bg-[#F8FAFC]",
      className
    )}
    {...props}
  />
));
TableRow.displayName = "TableRow";

export interface TableHeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, numeric = false, align, ...props }, ref) => (
    <th
      ref={ref}
      align={align}
      className={cn(
        "h-11 px-4 align-middle font-semibold whitespace-nowrap",
        (numeric || align === "right") && "text-right",
        align === "center" && "text-center",
        className
      )}
      {...props}
    />
  )
);
TableHead.displayName = "TableHead";

export interface TableCellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, numeric = false, align, ...props }, ref) => (
    <td
      ref={ref}
      align={align}
      className={cn(
        "px-4 py-3.5 align-middle text-[#0A0A0A] [&_button]:whitespace-nowrap [&_a]:whitespace-nowrap",
        numeric && "text-right font-mono tabular-nums font-medium whitespace-nowrap",
        !numeric && align === "right" && "text-right whitespace-nowrap",
        align === "center" && "text-center",
        className
      )}
      {...props}
    />
  )
);
TableCell.displayName = "TableCell";
