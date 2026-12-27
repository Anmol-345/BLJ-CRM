"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  mobileSheet?: boolean;
}

export function ModalDialog({
  open,
  onClose,
  title,
  children,
  maxWidthClass = "max-w-lg",
  mobileSheet = true,
}: ModalDialogProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 bg-primary-10/40 backdrop-blur-[1px] flex justify-center",
        mobileSheet ? "items-end md:items-center md:p-4" : "items-center p-4"
      )}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "w-full bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border shadow-xl flex flex-col gap-4 p-5 md:p-6 max-h-[90vh] overflow-y-auto",
          mobileSheet
            ? "rounded-t-[22px] md:rounded-[20px]"
            : "rounded-[20px]",
          maxWidthClass
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[18px] font-semibold tracking-[-0.25px] text-light-on-surface dark:text-dark-on-surface">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="w-8 h-8 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface flex items-center justify-center hover:opacity-80 transition-opacity cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
