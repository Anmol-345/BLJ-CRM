import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:blj_business_manager/app/app_shell.dart';
import 'package:blj_business_manager/app/app_state.dart';
import 'package:blj_business_manager/app/theme/app_theme.dart';
import 'package:blj_business_manager/data/repositories/daily_repository.dart';
import 'package:blj_business_manager/data/repositories/operations_repository.dart';
import 'package:blj_business_manager/data/repositories/transaction_repository.dart';

class BljBusinessManagerApp extends StatelessWidget {
  const BljBusinessManagerApp({
    super.key,
    this.dailyRepository,
    this.transactionRepository,
    this.operationsRepository,
  });

  final DailyRepository? dailyRepository;
  final TransactionRepository? transactionRepository;
  final OperationsRepository? operationsRepository;

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => AppStateController(
        dailyRepository: dailyRepository ?? MockDailyRepository(),
        transactionRepository:
            transactionRepository ?? MockTransactionRepository(),
        operationsRepository: operationsRepository ?? MockOperationsRepository(),
      )..initialize(),
      child: Consumer<AppStateController>(
        builder: (context, state, _) {
          return MaterialApp(
            title: 'BLJ Business Manager',
            debugShowCheckedModeBanner: false,
            theme: AppTheme.light,
            darkTheme: AppTheme.dark,
            themeMode: state.themeMode,
            home: const AppShell(),
          );
        },
      ),
    );
  }
}
