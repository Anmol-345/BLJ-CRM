import { Suspense } from "react";
import { CashDepositRecoView } from "@/components/admin/reconciliation/cash-deposit-reco-view";

export default function CashDepositRecoPage() {
  return (
    <Suspense fallback={<div className="p-4 text-[13px]">Loading cash deposit reconciliation...</div>}>
      <CashDepositRecoView />
    </Suspense>
  );
}
