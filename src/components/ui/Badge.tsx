import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "brand"
  | "neutral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: "bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]",
  warning: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  danger: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
  info: "bg-[#F0F9FF] text-[#0369A1] border-[#BAE6FD]",
  brand: "bg-[#F2FFD6] text-[#2D5A00] border-[#C6EB73]",
  neutral: "bg-[#ECEFED] text-[#4B5550] border-[#DCE1DD]",
};

const dotClasses: Record<BadgeVariant, string> = {
  success: "bg-[#047857]",
  warning: "bg-[#B45309]",
  danger: "bg-[#BE123C]",
  info: "bg-[#0369A1]",
  brand: "bg-[#00D4FF]",
  neutral: "bg-[#64748B]",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "neutral", dot = true, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
          variantClasses[variant],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            aria-hidden="true"
            className={cn("h-1.5 w-1.5 shrink-0 rounded-full", dotClasses[variant])}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
