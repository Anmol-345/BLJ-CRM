import 'package:blj_business_manager/models/payment_account.dart';

class DenominationCount {
  const DenominationCount({
    required this.value,
    required this.quantity,
  });

  final int value;
  final int quantity;

  int get subtotal => value * quantity;

  DenominationCount copyWith({int? quantity}) {
    return DenominationCount(
      value: value,
      quantity: quantity ?? this.quantity,
    );
  }
}

class SalesChartPoint {
  const SalesChartPoint({
    required this.label,
    required this.killerSales,
    required this.jockeySales,
  });

  final String label;
  final double killerSales;
  final double jockeySales;

  double get total => killerSales + jockeySales;
}

class DailyRecord {
  const DailyRecord({
    required this.date,
    required this.openingBalance,
    required this.killerSales,
    required this.jockeySales,
    required this.killerManualSales,
    required this.jockeyManualSales,
    required this.cashCollectedSales,
    required this.bankDeposits,
    required this.cashDrawerPayouts,
    required this.salesGrowthPercent,
    required this.denominations,
    required this.accounts,
    this.isClosed = false,
  });

  final DateTime date;
  final double openingBalance;
  final double killerSales;
  final double jockeySales;
  final double killerManualSales;
  final double jockeyManualSales;
  final double cashCollectedSales;
  final double bankDeposits;
  final double cashDrawerPayouts;
  final double salesGrowthPercent;
  final List<DenominationCount> denominations;
  final List<PaymentAccount> accounts;
  final bool isClosed;

  double get totalKillerSales => killerSales + killerManualSales;
  double get totalJockeySales => jockeySales + jockeyManualSales;
  double get totalRecordedSales => totalKillerSales + totalJockeySales;
  double get manualBillTotal => killerManualSales + jockeyManualSales;

  double get countedCashTotal =>
      denominations.fold<double>(0, (sum, d) => sum + d.subtotal);

  double get digitalPaymentsTotal => accounts
      .where((a) => a.channelGroup != AccountChannelGroup.cash)
      .fold<double>(0, (sum, a) => sum + a.amount);

  double get channelCollectionsTotal => cashCollectedSales + digitalPaymentsTotal;

  double get closingSummaryTotal => countedCashTotal + digitalPaymentsTotal;

  double channelTotalFor(AccountChannelGroup group) {
    if (group == AccountChannelGroup.cash) return cashCollectedSales;
    return accounts
        .where((a) => a.channelGroup == group)
        .fold<double>(0, (sum, a) => sum + a.amount);
  }

  DailyRecord copyWith({
    List<DenominationCount>? denominations,
    List<PaymentAccount>? accounts,
    bool? isClosed,
  }) {
    return DailyRecord(
      date: date,
      openingBalance: openingBalance,
      killerSales: killerSales,
      jockeySales: jockeySales,
      killerManualSales: killerManualSales,
      jockeyManualSales: jockeyManualSales,
      cashCollectedSales: cashCollectedSales,
      bankDeposits: bankDeposits,
      cashDrawerPayouts: cashDrawerPayouts,
      salesGrowthPercent: salesGrowthPercent,
      denominations: denominations ?? this.denominations,
      accounts: accounts ?? this.accounts,
      isClosed: isClosed ?? this.isClosed,
    );
  }
}
