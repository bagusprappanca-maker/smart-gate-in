import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

type InputProps = ComponentProps<"input">;

export function Input({
  className,
  ...props
}: InputProps) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-lg border border-slate-300",
        "bg-white px-3 text-sm text-slate-900",
        "outline-none transition",
        "placeholder:text-slate-400",
        "focus:border-blue-600 focus:ring-2",
        "focus:ring-blue-600/10",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-red-500",
        className,
      )}
      {...props}
    />
  );
}