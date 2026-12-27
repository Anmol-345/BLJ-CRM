import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "w-full rounded-[12px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border px-3 py-2 text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-primary-purple focus:outline-none focus:ring-2 focus:ring-primary-90 dark:focus:ring-dark-primary-container transition-colors",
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
      "rounded-[12px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border px-3 py-2 text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface focus:border-primary-purple focus:outline-none focus:ring-2 focus:ring-primary-90 dark:focus:ring-dark-primary-container transition-colors",
      className
    )}
    {...props}
  />
));
Select.displayName = "Select";
