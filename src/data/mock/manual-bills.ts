import type { ManualBillSummary } from "@/models/manual-bill";

export function buildInitialManualBills(): ManualBillSummary[] {
  return [
    {
      id: "mb_killer",
      brand: "Killer Manual Bills",
      generatedBillsRange: "KMB-1041 – KMB-1044",
      uploadedBillsRange: "KMB-1041 – KMB-1043",
      generatedCount: 4,
      uploadedCount: 3,
      generatedAmount: 8200,
      uploadedAmount: 6450,
    },
    {
      id: "mb_jockey",
      brand: "Jockey Manual Bills",
      generatedBillsRange: "JMB-0881 – JMB-0883",
      uploadedBillsRange: "JMB-0881 – JMB-0883",
      generatedCount: 3,
      uploadedCount: 3,
      generatedAmount: 4700,
      uploadedAmount: 4700,
    },
  ];
}
