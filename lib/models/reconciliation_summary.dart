import 'package:blj_business_manager/models/daily_record.dart';
import 'package:blj_business_manager/models/manual_bill.dart';
import 'package:blj_business_manager/models/payment_account.dart';

enum ReconciliationStatus { balanced, pending, discrepancy }

class ReconciliationSummary {
  const ReconciliationSummary({
    required this.record,
    required this.totalExpenses,
    required this.expectedCash,
    required this.actualCashCounted,
    required this.manualBills,
  });

  final DailyRecord record;
  final double totalExpenses;
  final double expectedCash;
  final double actualCashCounted;
  final List<ManualBillSummary> manualBills;

  double get salesDifference =>
      record.channelCollectionsTotal - record.totalRecordedSales;

  double get cashDifference => actualCashCounted - expectedCash;

  ReconciliationStatus get salesStatus => salesDifference.abs() < 1
      ? ReconciliationStatus.balanced
      : ReconciliationStatus.discrepancy;

  ReconciliationStatus get cashStatus {
    if (cashDifference.abs() < 1) return ReconciliationStatus.balanced;
    return ReconciliationStatus.discrepancy;
  }

  List<PaymentAccount> get digitalAccounts => record.accounts
      .where((a) => a.channelGroup != AccountChannelGroup.cash)
      .toList(growable: false);

  bool get allAccountsMatched =>
      digitalAccounts.isNotEmpty && record.accounts.length >= 5;

  ReconciliationStatus get manualBillStatus {
    final hasPending = manualBills.any((b) => !b.isBalanced);
    return hasPending
        ? ReconciliationStatus.pending
        : ReconciliationStatus.balanced;
  }

  ReconciliationStatus get overallStatus {
    if (cashStatus == ReconciliationStatus.discrepancy ||
        salesStatus == ReconciliationStatus.discrepancy) {
      return ReconciliationStatus.discrepancy;
    }
    if (manualBillStatus == ReconciliationStatus.pending) {
      return ReconciliationStatus.pending;
    }
    return ReconciliationStatus.balanced;
  }
}
