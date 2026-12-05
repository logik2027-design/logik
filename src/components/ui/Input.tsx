import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  hint?: string;
  error?: string;
  inputSize?: "default" | "search";
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      hint,
      error,
      inputSize = "default",
      leftIcon,
      rightElement,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-[#475569]"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3.5 flex items-center text-[#94A3B8]">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0A0A0A] placeholder:text-[#94A3B8] transition-all duration-150",
              "focus:outline-none focus:ring-2 focus:ring-[#0052FF]/15 focus:border-[#0052FF]",
              "disabled:cursor-not-allowed disabled:bg-[#F1F5F9] disabled:text-[#94A3B8]",
              inputSize === "search" ? "h-11" : "h-11",
              leftIcon ? "pl-10" : "px-3.5",
              rightElement ? "pr-12" : "pr-3.5",
              error &&
                "border-[#FECDD3] focus:border-[#BE123C] focus:ring-rose-500/20",
              className
            )}
            {...props}
          />

          {rightElement && (
            <div className="absolute right-2.5 flex items-center">
              {rightElement}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-xs font-medium text-[#BE123C]">{error}</p>
        ) : hint ? (
          <p className="text-xs text-[#475569]">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
