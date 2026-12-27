import 'package:blj_business_manager/core/utils/date_formatter.dart';
import 'package:blj_business_manager/data/mock/mock_data.dart';
import 'package:blj_business_manager/models/daily_record.dart';
import 'package:blj_business_manager/models/payment_account.dart';

abstract class DailyRepository {
  Future<List<DailyRecord>> getWeekRecords();
  Future<DailyRecord> getRecordForDate(DateTime date);
  Future<DailyRecord> updateDenomination({
    required DateTime date,
    required int denominationValue,
    required int quantity,
  });
  Future<DailyRecord> closeDailyRegister(DateTime date);
  Future<List<SalesChartPoint>> getSalesAnalytics({required bool thirtyDays});
}

class MockDailyRepository implements DailyRepository {
  MockDailyRepository() : _records = MockData.buildInitialDailyRecords();

  final Map<String, DailyRecord> _records;

  @override
  Future<List<DailyRecord>> getWeekRecords() async {
    final list = _records.values.toList()
      ..sort((a, b) => a.date.compareTo(b.date));
    return list;
  }

  @override
  Future<DailyRecord> getRecordForDate(DateTime date) async {
    final key = DateFormatter.isoKey(date);
    return _records[key] ?? _records[DateFormatter.isoKey(MockData.defaultDate)]!;
  }

  @override
  Future<DailyRecord> updateDenomination({
    required DateTime date,
    required int denominationValue,
    required int quantity,
  }) async {
    final key = DateFormatter.isoKey(date);
    final current = await getRecordForDate(date);
    final clampedQty = quantity < 0 ? 0 : quantity;

    final updatedDenoms = current.denominations.map((d) {
      if (d.value == denominationValue) {
        return d.copyWith(quantity: clampedQty);
      }
      return d;
    }).toList(growable: false);

    final newCountedCash =
        updatedDenoms.fold<double>(0, (sum, d) => sum + d.subtotal);

    final updatedAccounts = current.accounts.map((a) {
      if (a.channelGroup == AccountChannelGroup.cash) {
        return a.copyWith(amount: newCountedCash);
      }
      return a;
    }).toList(growable: false);

    final updated = current.copyWith(
      denominations: updatedDenoms,
      accounts: updatedAccounts,
    );
    _records[key] = updated;
    return updated;
  }

  @override
  Future<DailyRecord> closeDailyRegister(DateTime date) async {
    final key = DateFormatter.isoKey(date);
    final current = await getRecordForDate(date);
    final updated = current.copyWith(isClosed: true);
    _records[key] = updated;
    return updated;
  }

  @override
  Future<List<SalesChartPoint>> getSalesAnalytics({
    required bool thirtyDays,
  }) async {
    if (thirtyDays) {
      return MockData.thirtyDaySeries;
    }
    final week = await getWeekRecords();
    return week
        .map(
          (r) => SalesChartPoint(
            label: DateFormatter.shortDayMonth(r.date),
            killerSales: r.totalKillerSales,
            jockeySales: r.totalJockeySales,
          ),
        )
        .toList(growable: false);
  }
}
