import 'package:blj_business_manager/data/mock/mock_data.dart';
import 'package:blj_business_manager/models/transaction.dart';

abstract class TransactionRepository {
  Future<List<TransactionEntry>> getTransactions();
  Future<TransactionEntry> addTransaction({
    required TransactionType type,
    required String category,
    required double amount,
    required String accountName,
    required DateTime date,
    required String narration,
  });
}

class MockTransactionRepository implements TransactionRepository {
  MockTransactionRepository()
      : _transactions = MockData.buildInitialTransactions();

  final List<TransactionEntry> _transactions;
  int _nextId = 100;

  @override
  Future<List<TransactionEntry>> getTransactions() async {
    return List<TransactionEntry>.unmodifiable(_transactions);
  }

  @override
  Future<TransactionEntry> addTransaction({
    required TransactionType type,
    required String category,
    required double amount,
    required String accountName,
    required DateTime date,
    required String narration,
  }) async {
    _nextId += 1;
    final entry = TransactionEntry(
      id: 'tx_$_nextId',
      type: type,
      category: category,
      amount: amount,
      narration: narration.trim(),
      date: date,
      accountName: accountName,
    );
    _transactions.insert(0, entry);
    return entry;
  }
}
