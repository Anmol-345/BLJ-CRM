import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:blj_business_manager/app/app_state.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/core/utils/date_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_app_header.dart';
import 'package:blj_business_manager/core/widgets/blj_bottom_nav.dart';
import 'package:blj_business_manager/data/mock/mock_data.dart';
import 'package:blj_business_manager/features/daily_records/screens/daily_records_screen.dart';
import 'package:blj_business_manager/features/dashboard/screens/dashboard_screen.dart';
import 'package:blj_business_manager/features/operations/screens/operations_screen.dart';
import 'package:blj_business_manager/features/reconciliation/screens/reconciliation_screen.dart';
import 'package:blj_business_manager/features/transactions/screens/transactions_screen.dart';

class AppShell extends StatelessWidget {
  const AppShell({super.key});

  static const List<Widget> _pages = [
    DashboardScreen(),
    DailyRecordsScreen(),
    TransactionsScreen(),
    ReconciliationScreen(),
    OperationsScreen(),
  ];

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppStateController>();
    final c = context.bljColors;
    final idx = state.currentTabIndex;
    final activeDateLabel = DateFormatter.fullWithWeekday(
      idx == 3 ? state.selectedDate : MockData.defaultDate,
    );

    final (String title, String subtitle) = switch (idx) {
      0 => ('BLJ Business Manager', DateFormatter.fullWithWeekday(MockData.defaultDate)),
      1 => ('Daily Records', 'December 2026 Workbook'),
      2 => ('Transactions', 'December 2026 Ledger'),
      3 => ('Reconciliation', activeDateLabel),
      4 => ('Operations', DateFormatter.fullWithWeekday(MockData.defaultDate)),
      _ => ('BLJ Business Manager', activeDateLabel),
    };

    return Scaffold(
      backgroundColor: c.surface,
      body: LayoutBuilder(
        builder: (context, constraints) {
          final isWide = constraints.maxWidth > 540;
          final content = Column(
            children: [
              BljAppHeader(
                title: title,
                subtitle: subtitle,
                isDarkMode: state.isDarkMode,
                onToggleTheme: state.toggleTheme,
                notificationItems: state.headerAlerts,
                onNotificationAction: state.setTabIndex,
              ),
              Expanded(
                child: IndexedStack(
                  index: idx,
                  children: _pages,
                ),
              ),
            ],
          );

          if (!isWide) return content;
          return Center(
            child: Container(
              width: 430,
              decoration: BoxDecoration(
                color: c.surface,
                border: Border.symmetric(
                  vertical: BorderSide(color: c.border, width: 1),
                ),
              ),
              child: content,
            ),
          );
        },
      ),
      bottomNavigationBar: LayoutBuilder(
        builder: (context, constraints) {
          final nav = BljBottomNav(
            currentIndex: idx,
            onTap: state.setTabIndex,
          );
          if (constraints.maxWidth <= 540) return nav;
          return ColoredBox(
            color: c.surface,
            child: Center(
              heightFactor: 1,
              child: SizedBox(width: 430, child: nav),
            ),
          );
        },
      ),
    );
  }
}
