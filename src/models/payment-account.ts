export type AccountChannelGroup = "cash" | "paytm" | "razorpay" | "hdfc";

export interface PaymentAccount {
  id: string;
  name: string;
  subtitle: string;
  channelGroup: AccountChannelGroup;
  openingBalance: number;
  todayInflow: number;
  closingBalance: number;
}
