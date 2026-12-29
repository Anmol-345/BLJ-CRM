"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  requireReason?: boolean;
  defaultReason?: string;
  destructive?: boolean;
  onConfirm: (reason: string) => void;
}

export function ConfirmationDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel = "Confirm",
  requireReason = false,
  defaultReason = "",
  destructive = false,
  onConfirm,
}: ConfirmationDialogProps) {
  const [reason, setReason] = useState(defaultReason);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setReason(defaultReason);
      setError("");
    }
  }, [open, defaultReason]);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (requireReason && reason.trim().length < 3) {
      setError("Please enter a brief audit reason (at least 3 characters).");
      return;
    }
    onConfirm(reason.trim() || "Confirmed by administrator");
    onClose();
  };

  return (
    <ModalDialog open={open} onClose={onClose} title={title} maxWidthClass="max-w-md">
      <form onSubmit={handleConfirm} className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-[8px] bg-light-surface dark:bg-dark-surface-container border border-light-border dark:border-dark-border p-3.5">
          <AlertTriangle
            className={`w-5 h-5 shrink-0 mt-0.5 ${
              destructive ? "text-danger-ink" : "text-warning-ink"
            }`}
          />
          <p className="text-[13px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Audit Reason {requireReason ? "*" : "(Optional)"}
          </label>
          <Input
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              setError("");
            }}
            placeholder="e.g. Verified UTR credit against Paytm nodal batch"
          />
          {error ? (
            <p className="text-[12px] font-medium text-danger-ink">{error}</p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            className={
              destructive
                ? "bg-none bg-danger text-white hover:opacity-90"
                : undefined
            }
          >
            {confirmLabel}
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
