import 'package:flutter/material.dart';
import 'package:blj_business_manager/core/utils/currency_formatter.dart';
import 'package:blj_business_manager/core/utils/date_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_app_header.dart';
import 'package:blj_business_manager/core/widgets/status_badge.dart';
import 'package:blj_business_manager/data/mock/mock_data.dart';
import 'package:blj_business_manager/data/repositories/daily_repository.dart';
import 'package:blj_business_manager/data/repositories/operations_repository.dart';
import 'package:blj_business_manager/data/repositories/transaction_repository.dart';
import 'package:blj_business_manager/models/daily_record.dart';
import 'package:blj_business_manager/models/manual_bill.dart';
import 'package:blj_business_manager/models/reconciliation_summary.dart';
import 'package:blj_business_manager/models/staff.dart';
import 'package:blj_business_manager/models/transaction.dart';

enum TxTypeFilter { all, income, expense }

/// Reactive application state backed by repository interfaces.
class AppStateController extends ChangeNotifier {
  AppStateController({
    required DailyRepository dailyRepository,
    required TransactionRepository transactionRepository,
    required OperationsRepository operationsRepository,
  })  : _dailyRepository = dailyRepository,
        _transactionRepository = transactionRepository,
        _operationsRepository = operationsRepository;

  final DailyRepository _dailyRepository;
  final TransactionRepository _transactionRepository;
  final OperationsRepository _operationsRepository;

  ThemeMode _themeMode = ThemeMode.light;
  int _currentTabIndex = 0;
  bool _isLoading = true;
  bool _showSkeletonPreview = false;

  DateTime _selectedDate = MockData.defaultDate;
  bool _isThirtyDayChart = false;

  List<DailyRecord> _weekRecords = const [];
  DailyRecord? _currentRecord;
  List<SalesChartPoint> _chartPoints = const [];
  List<TransactionEntry> _transactions = const [];
  List<StaffMember> _staff = const [];
  StoreOperationsInfo _storeOps = MockData.storeOperations;
  List<ManualBillSummary> _manualBills = const [];

  // Transaction filters
  String _txSearchQuery = '';
  TxTypeFilter _txTypeFilter = TxTypeFilter.all;
  String _txCategoryFilter = TransactionCategories.all;
  DateTime? _txDateFilter; // null = Dec 2026 (All)

  ThemeMode get themeMode => _themeMode;
  bool get isDarkMode => _themeMode == ThemeMode.dark;
  int get currentTabIndex => _currentTabIndex;
  bool get isLoading => _isLoading;
  bool get showSkeletonPreview => _showSkeletonPreview;
  DateTime get selectedDate => _selectedDate;
  bool get isThirtyDayChart => _isThirtyDayChart;

  List<DailyRecord> get weekRecords => _weekRecords;
  DailyRecord? get currentRecord => _currentRecord;
  DailyRecord? get todayRecord => _weekRecords.isEmpty
      ? _currentRecord
      : _weekRecords.lastWhere(
          (r) => DateFormatter.isSameDay(r.date, MockData.defaultDate),
          orElse: () => _weekRecords.last,
        );

  List<SalesChartPoint> get chartPoints => _chartPoints;
  List<TransactionEntry> get allTransactions => _transactions;
  List<StaffMember> get staff => _staff;
  StoreOperationsInfo get storeOps => _storeOps;
  List<ManualBillSummary> get manualBills => _manualBills;

  String get txSearchQuery => _txSearchQuery;
  TxTypeFilter get txTypeFilter => _txTypeFilter;
  String get txCategoryFilter => _txCategoryFilter;
  DateTime? get txDateFilter => _txDateFilter;

  Future<void> initialize() async {
    _isLoading = true;
    notifyListeners();

    final results = await Future.wait([
      _dailyRepository.getWeekRecords(),
      _dailyRepository.getRecordForDate(_selectedDate),
      _dailyRepository.getSalesAnalytics(thirtyDays: _isThirtyDayChart),
      _transactionRepository.getTransactions(),
      _operationsRepository.getStaffList(),
      _operationsRepository.getStoreOperations(),
      _operationsRepository.getManualBills(),
    ]);

    _weekRecords = results[0] as List<DailyRecord>;
    _currentRecord = results[1] as DailyRecord;
    _chartPoints = results[2] as List<SalesChartPoint>;
    _transactions = results[3] as List<TransactionEntry>;
    _staff = results[4] as List<StaffMember>;
    _storeOps = results[5] as StoreOperationsInfo;
    _manualBills = results[6] as List<ManualBillSummary>;

    _isLoading = false;
    notifyListeners();
  }

  void toggleTheme() {
    _themeMode =
        _themeMode == ThemeMode.light ? ThemeMode.dark : ThemeMode.light;
    notifyListeners();
  }

  void setTabIndex(int index) {
    if (_currentTabIndex == index) return;
    _currentTabIndex = index;
    notifyListeners();
  }

  void toggleSkeletonPreview() {
    _showSkeletonPreview = !_showSkeletonPreview;
    notifyListeners();
  }

  Future<void> setChartRange({required bool thirtyDays}) async {
    if (_isThirtyDayChart == thirtyDays) return;
    _isThirtyDayChart = thirtyDays;
    _chartPoints =
        await _dailyRepository.getSalesAnalytics(thirtyDays: thirtyDays);
    notifyListeners();
  }

  double get chartTotal {
    if (_isThirtyDayChart) {
      return 3642800;
    }
    return _chartPoints.fold<double>(0, (sum, p) => sum + p.total);
  }

  double get totalMonthExpenses => _transactions
      .where((t) => t.type == TransactionType.expense)
      .fold<double>(0, (sum, t) => sum + t.amount);

  int get monthExpenseCount =>
      _transactions.where((t) => t.type == TransactionType.expense).length;

  List<TransactionEntry> get recentTransactions =>
      _transactions.take(3).toList(growable: false);

  double expectedCashFor(DailyRecord record) {
    final dayTx = _transactions
        .where((t) => DateFormatter.isSameDay(t.date, record.date));
    final cashExpenses = dayTx
        .where((t) =>
            t.type == TransactionType.expense &&
            t.accountName == PaymentAccountNames.cashInHand)
        .fold<double>(0, (sum, t) => sum + t.amount);
    final cashIncome = dayTx
        .where((t) =>
            t.type == TransactionType.income &&
            t.accountName == PaymentAccountNames.cashInHand)
        .fold<double>(0, (sum, t) => sum + t.amount);

    return record.openingBalance +
        record.cashCollectedSales -
        record.bankDeposits -
        record.cashDrawerPayouts -
        cashExpenses +
        cashIncome;
  }

  ReconciliationSummary? get reconciliationSummary {
    final rec = _currentRecord;
    if (rec == null) return null;
    final dayExpenses = DateFormatter.isSameDay(rec.date, MockData.defaultDate)
        ? totalMonthExpenses
        : _transactions
            .where((t) =>
                t.type == TransactionType.expense &&
                DateFormatter.isSameDay(t.date, rec.date))
            .fold<double>(0, (sum, t) => sum + t.amount);

    return ReconciliationSummary(
      record: rec,
      totalExpenses: dayExpenses,
      expectedCash: expectedCashFor(rec),
      actualCashCounted: rec.countedCashTotal,
      manualBills: _manualBills,
    );
  }

  ReconciliationSummary? get dashboardReconciliation {
    final rec = todayRecord;
    if (rec == null) return null;
    return ReconciliationSummary(
      record: rec,
      totalExpenses: totalMonthExpenses,
      expectedCash: expectedCashFor(rec),
      actualCashCounted: rec.countedCashTotal,
      manualBills: _manualBills,
    );
  }

  bool get canGoPreviousDay {
    if (_weekRecords.isEmpty) return false;
    return _selectedDate.isAfter(_weekRecords.first.date);
  }

  bool get canGoNextDay {
    if (_weekRecords.isEmpty) return false;
    return _selectedDate.isBefore(_weekRecords.last.date);
  }

  Future<void> selectDate(DateTime date) async {
    _selectedDate = DateTime(date.year, date.month, date.day);
    _currentRecord = await _dailyRepository.getRecordForDate(_selectedDate);
    notifyListeners();
  }

  Future<void> stepDate(int deltaDays) async {
    final next = _selectedDate.add(Duration(days: deltaDays));
    if (_weekRecords.any((r) => DateFormatter.isSameDay(r.date, next))) {
      await selectDate(next);
    }
  }

  Future<void> updateDenomination(int value, int delta) async {
    final rec = _currentRecord;
    if (rec == null) return;
    final existing = rec.denominations.firstWhere((d) => d.value == value);
    final nextQty = (existing.quantity + delta).clamp(0, 9999);
    _currentRecord = await _dailyRepository.updateDenomination(
      date: rec.date,
      denominationValue: value,
      quantity: nextQty,
    );
    _weekRecords = await _dailyRepository.getWeekRecords();
    notifyListeners();
  }

  Future<void> closeCurrentRegister() async {
    final rec = _currentRecord;
    if (rec == null) return;
    _currentRecord = await _dailyRepository.closeDailyRegister(rec.date);
    _weekRecords = await _dailyRepository.getWeekRecords();
    notifyListeners();
  }

  // Transaction Filtering & Mutations
  void setTxSearch(String query) {
    _txSearchQuery = query;
    notifyListeners();
  }

  void setTxTypeFilter(TxTypeFilter filter) {
    _txTypeFilter = filter;
    notifyListeners();
  }

  void setTxCategoryFilter(String category) {
    _txCategoryFilter = category;
    notifyListeners();
  }

  void setTxDateFilter(DateTime? date) {
    _txDateFilter = date;
    notifyListeners();
  }

  void clearTxFilters() {
    _txSearchQuery = '';
    _txTypeFilter = TxTypeFilter.all;
    _txCategoryFilter = TransactionCategories.all;
    _txDateFilter = null;
    notifyListeners();
  }

  List<TransactionEntry> get filteredTransactions {
    final q = _txSearchQuery.trim().toLowerCase();
    return _transactions.where((t) {
      if (_txTypeFilter == TxTypeFilter.income &&
          t.type != TransactionType.income) {
        return false;
      }
      if (_txTypeFilter == TxTypeFilter.expense &&
          t.type != TransactionType.expense) {
        return false;
      }
      if (_txCategoryFilter != TransactionCategories.all &&
          t.category != _txCategoryFilter) {
        return false;
      }
      if (_txDateFilter != null &&
          !DateFormatter.isSameDay(t.date, _txDateFilter!)) {
        return false;
      }
      if (q.isNotEmpty) {
        final hay =
            '${t.narration} ${t.category} ${t.accountName}'.toLowerCase();
        if (!hay.contains(q)) return false;
      }
      return true;
    }).toList(growable: false);
  }

  Future<void> addTransaction({
    required TransactionType type,
    required String category,
    required double amount,
    required String accountName,
    required DateTime date,
    required String narration,
  }) async {
    await _transactionRepository.addTransaction(
      type: type,
      category: category,
      amount: amount,
      accountName: accountName,
      date: date,
      narration: narration,
    );
    _transactions = await _transactionRepository.getTransactions();
    notifyListeners();
  }

  Future<void> markManualBillUploaded(String id) async {
    _manualBills = await _operationsRepository.markManualBillUploaded(id);
    notifyListeners();
  }

  Future<void> cycleStaffStatus(String staffId) async {
    _staff = await _operationsRepository.cycleStaffStatus(staffId);
    notifyListeners();
  }

  List<HeaderAlertItem> get headerAlerts {
    final alerts = <HeaderAlertItem>[];
    final recon = dashboardReconciliation;
    if (recon != null && recon.cashDifference.abs() >= 1) {
      alerts.add(
        HeaderAlertItem(
          title: 'Cash Drawer Discrepancy',
          subtitle:
              'Cash variance of ${CurrencyFormatter.formatSignedInr(recon.cashDifference)} on ${DateFormatter.medium(recon.record.date)}',
          badgeLabel: recon.cashDifference < 0 ? 'Short' : 'Over',
          tone: BadgeTone.danger,
          targetTabIndex: 3,
        ),
      );
    }
    for (final bill in _manualBills) {
      if (!bill.isBalanced) {
        alerts.add(
          HeaderAlertItem(
            title: bill.brandName,
            subtitle:
                '${bill.pendingUploadCount} manual bill pending upload (${CurrencyFormatter.formatInr(bill.pendingAmount)})',
            badgeLabel: 'Pending',
            tone: BadgeTone.warning,
            targetTabIndex: 4,
          ),
        );
      }
    }
    final absentCount =
        _staff.where((s) => s.status == AttendanceStatus.absent).length;
    if (absentCount > 0) {
      alerts.add(
        HeaderAlertItem(
          title: 'Staff Attendance Alert',
          subtitle: '$absentCount team member marked absent today',
          badgeLabel: 'Ops',
          tone: BadgeTone.warning,
          targetTabIndex: 4,
        ),
      );
    }
    return alerts;
  }
}
