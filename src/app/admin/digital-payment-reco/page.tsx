import { Suspense } from "react";
import { DigitalPaymentRecoView } from "@/components/admin/reconciliation/digital-payment-reco-view";

export default function DigitalPaymentRecoPage() {
  return (
    <Suspense fallback={<div className="p-4 text-[13px]">Loading digital reconciliation...</div>}>
      <DigitalPaymentRecoView />
    </Suspense>
  );
}
