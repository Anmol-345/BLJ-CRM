enum TransactionType { income, expense }

abstract final class TransactionCategories {
  static const String all = 'All';
  static const String hospitality = 'Hospitality';
  static const String rent = 'Rent';
  static const String printingStationery = 'Printing & Stationery';
  static const String housekeeping = 'Housekeeping';
  static const String electricity = 'Electricity';
  static const String repairsMaintenance = 'Repairs & Maintenance';
  static const String conveyance = 'Conveyance';
  static const String miscExpenses = 'Miscellaneous Expenses';
  static const String staffWelfare = 'Staff Welfare';
  static const String alteration = 'Alteration';
  static const String miscReceipts = 'Miscellaneous Receipts';
  static const String billShort = 'Bill Short';

  static const List<String> allCategories = [
    hospitality,
    rent,
    printingStationery,
    housekeeping,
    electricity,
    repairsMaintenance,
    conveyance,
    miscExpenses,
    staffWelfare,
    alteration,
    miscReceipts,
    billShort,
  ];
}

abstract final class PaymentAccountNames {
  static const String cashInHand = 'Cash in Hand';
  static const String paytmPrimary = 'Paytm 63585267';
  static const String razorpayPos1 = 'Razorpay 96185191';
  static const String paytmCounter2 = 'Paytm HRZ572';
  static const String razorpayPos2 = 'Razorpay HTE066';
  static const String hdfcBank = 'HDFC 90968';

  static const List<String> all = [
    cashInHand,
    paytmPrimary,
    razorpayPos1,
    paytmCounter2,
    razorpayPos2,
    hdfcBank,
  ];
}

class TransactionEntry {
  const TransactionEntry({
    required this.id,
    required this.type,
    required this.category,
    required this.amount,
    required this.narration,
    required this.date,
    required this.accountName,
  });

  final String id;
  final TransactionType type;
  final String category;
  final double amount;
  final String narration;
  final DateTime date;
  final String accountName;
}
