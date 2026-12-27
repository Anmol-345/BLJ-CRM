import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full rounded-[6px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border hover:border-light-border-strong dark:hover:border-dark-border-strong px-3 py-2 text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-outline dark:focus:border-dark-outline focus:outline-none focus:ring-[3px] focus:ring-ring transition-colors",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "rounded-[6px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border hover:border-light-border-strong dark:hover:border-dark-border-strong px-3 py-2 text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface focus:border-light-outline dark:focus:border-dark-outline focus:outline-none focus:ring-[3px] focus:ring-ring transition-colors",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";
