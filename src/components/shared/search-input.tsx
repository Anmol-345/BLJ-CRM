import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  wrapperClassName?: string;
}

export function SearchInput({
  wrapperClassName,
  className,
  ...props
}: SearchInputProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <Search
        className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        className={cn(
          "w-full pl-9 pr-3 py-2 rounded-[12px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border text-[14px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant dark:placeholder:text-dark-on-surface-variant focus:border-primary-purple focus:outline-none focus:ring-2 focus:ring-primary-90 dark:focus:ring-dark-primary-container transition-colors",
          className
        )}
        {...props}
      />
    </div>
  );
}
