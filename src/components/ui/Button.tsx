import * as React from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "dark"
  | "secondary"
  | "ghost"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";
export type ButtonShape = "rounded" | "pill";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[#0052FF] text-white hover:bg-[#003ECC] border border-transparent",
  dark: "bg-[#0A0A0A] text-white hover:bg-[#1E293B] border border-transparent",
  secondary:
    "bg-white text-[#0A0A0A] border border-[#E2E8F0] hover:bg-[#F6F8FB] hover:border-[#0052FF]/40",
  ghost:
    "bg-transparent text-[#475569] border border-transparent hover:bg-[#F1F5F9] hover:text-[#0A0A0A]",
  danger:
    "bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] hover:bg-[#FFE4E6]",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-sm gap-2",
  icon: "h-10 w-10 p-0",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      shape = "rounded",
      fullWidth = false,
      type = "button",
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap font-semibold transition-all duration-150 select-none",
          "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052FF]/20 focus-visible:border-[#0052FF]",
          "disabled:pointer-events-none disabled:opacity-50",
          shape === "pill" ? "rounded-full" : "rounded-xl",
          variantClasses[variant],
          sizeClasses[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
