export interface ManualBillSummary {
  id: string;
  brand: string;
  generatedBillsRange: string;
  uploadedBillsRange: string;
  generatedCount: number;
  uploadedCount: number;
  generatedAmount: number;
  uploadedAmount: number;
}
