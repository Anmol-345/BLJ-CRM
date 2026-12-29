"use client";

import React, { useEffect, useState } from "react";
import { FileCheck2, Image as ImageIcon, Upload } from "lucide-react";
import { ModalDialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatINR } from "@/lib/currency";
import { useAdminStore } from "@/stores/admin-store";

interface DepositEvidenceModalProps {
  open: boolean;
  onClose: () => void;
  storeId: string;
  date: string;
  claimIds: string[];
}

export function DepositEvidenceModal({
  open,
  onClose,
  storeId,
  date,
  claimIds,
}: DepositEvidenceModalProps) {
  const stores = useAdminStore((s) => s.stores);
  const bankAccounts = useAdminStore((s) => s.bankAccounts);
  const claims = useAdminStore((s) => s.cashDepositClaims);
  const attachDepositEvidence = useAdminStore((s) => s.attachDepositEvidence);

  const [utrDrafts, setUtrDrafts] = useState<Record<string, string>>({});
  const [slipDrafts, setSlipDrafts] = useState<Record<string, string>>({});
  const [savedClaimId, setSavedClaimId] = useState<string | null>(null);

  useEffect(() => {
    setUtrDrafts({});
    setSlipDrafts({});
    setSavedClaimId(null);
  }, [open, storeId, date, claimIds]);

  const store = stores.find((s) => s.id === storeId);
  const accountMap = new Map(bankAccounts.map((a) => [a.id, a]));
  const rowClaims = claims.filter((c) => claimIds.includes(c.id));

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Deposit Evidence · ${store?.code ?? storeId} (${date})`}
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-3">
        {rowClaims.map((claim) => {
          const account = accountMap.get(claim.bankAccountId);
          const utrValue = utrDrafts[claim.id] ?? claim.depositReference;
          const slipName =
            slipDrafts[claim.id] ?? claim.depositSlip?.fileName ?? "";

          return (
            <div
              key={claim.id}
              className="rounded-[8px] border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface-container p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div>
                  <p className="text-[14px] font-semibold">
                    {account?.displayName ?? claim.bankAccountId} —{" "}
                    <span className="tabular-nums">
                      {formatINR(claim.claimedAmount)}
                    </span>
                  </p>
                  <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Reported by {claim.submittedBy} on {claim.depositDate}
                  </p>
                </div>
                {claim.depositReference || claim.depositSlip ? (
                  <StatusBadge tone="success">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    Evidence Attached
                  </StatusBadge>
                ) : (
                  <StatusBadge tone="warning">Missing Evidence</StatusBadge>
                )}
              </div>

              {claim.notes ? (
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Note: {claim.notes}
                </p>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.3px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    UTR / Deposit Slip Reference
                  </label>
                  <Input
                    value={utrValue}
                    onChange={(e) =>
                      setUtrDrafts((p) => ({ ...p, [claim.id]: e.target.value }))
                    }
                    placeholder="Enter UTR or slip ref..."
                    className="h-9 text-[12px]"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-semibold uppercase tracking-[0.3px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Deposit Slip Attachment
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-9 px-3 rounded-[6px] bg-light-card-surface dark:bg-dark-card-surface border border-light-border dark:border-dark-border flex items-center gap-2 text-[12px] truncate">
                      <ImageIcon className="w-3.5 h-3.5 shrink-0 text-light-primary dark:text-dark-primary" />
                      <span className="truncate">
                        {slipName || "No slip image uploaded"}
                      </span>
                    </div>
                    <label className="h-9 px-3 rounded-[6px] bg-light-surface-container dark:bg-dark-surface-container border border-light-border dark:border-dark-border flex items-center gap-1.5 text-[12px] font-semibold cursor-pointer hover:opacity-85">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Slip</span>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setSlipDrafts((p) => ({
                              ...p,
                              [claim.id]: file.name,
                            }));
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                {savedClaimId === claim.id ? (
                  <span className="text-[12px] font-semibold text-success-ink">
                    Evidence saved
                  </span>
                ) : null}
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    attachDepositEvidence(claim.id, {
                      depositReference: utrValue,
                      slipFileName: slipName || undefined,
                    });
                    setSavedClaimId(claim.id);
                  }}
                >
                  Save Evidence
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </ModalDialog>
  );
}
