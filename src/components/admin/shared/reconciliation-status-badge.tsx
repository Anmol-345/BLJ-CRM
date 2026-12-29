import React from "react";
import { StatusBadge, type BadgeTone } from "@/components/shared/status-badge";
import type {
  ExceptionLabel,
  ReconciliationStatus,
  StoreCashStatus,
} from "@/models/admin";

const RECO_STATUS_META: Record<
  ReconciliationStatus,
  { label: string; tone: BadgeTone }
> = {
  matched: { label: "Matched", tone: "success" },
  probable_match: { label: "Probable Match", tone: "warning" },
  pending_settlement: { label: "Pending Settlement", tone: "warning" },
  partially_matched: { label: "Partially Matched", tone: "warning" },
  needs_review: { label: "Needs Review", tone: "danger" },
  unmatched: { label: "Unmatched", tone: "neutral" },
};

export function ReconciliationStatusBadge({
  status,
  className,
}: {
  status: ReconciliationStatus;
  className?: string;
}) {
  const meta = RECO_STATUS_META[status];
  return (
    <StatusBadge tone={meta.tone} className={className}>
      {meta.label}
    </StatusBadge>
  );
}

const CASH_STATUS_META: Record<
  StoreCashStatus,
  { label: string; tone: BadgeTone }
> = {
  matched: { label: "Matched", tone: "success" },
  pending: { label: "Pending", tone: "warning" },
  discrepancy: { label: "Variance", tone: "danger" },
  missing: { label: "Not Processed", tone: "neutral" },
};

export function StoreCashStatusBadge({
  status,
  className,
}: {
  status: StoreCashStatus;
  className?: string;
}) {
  const meta = CASH_STATUS_META[status];
  return (
    <StatusBadge tone={meta.tone} className={className}>
      {meta.label}
    </StatusBadge>
  );
}

const EXCEPTION_LABEL_TONE: Record<ExceptionLabel, BadgeTone> = {
  "Requires Investigation": "danger",
  "Cash Variance": "danger",
  "Unusual Activity": "warning",
  "Missing Verification": "warning",
};

export function ExceptionLabelBadge({
  label,
  className,
}: {
  label: ExceptionLabel;
  className?: string;
}) {
  return (
    <StatusBadge tone={EXCEPTION_LABEL_TONE[label]} className={className}>
      {label}
    </StatusBadge>
  );
}
