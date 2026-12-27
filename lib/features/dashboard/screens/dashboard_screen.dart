import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:provider/provider.dart';
import 'package:blj_business_manager/app/app_state.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/utils/currency_formatter.dart';
import 'package:blj_business_manager/core/utils/date_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_card.dart';
import 'package:blj_business_manager/core/widgets/blj_skeleton.dart';
import 'package:blj_business_manager/core/widgets/status_badge.dart';
import 'package:blj_business_manager/features/dashboard/widgets/sales_analytics_card.dart';
import 'package:blj_business_manager/features/transactions/widgets/add_transaction_sheet.dart';
import 'package:blj_business_manager/features/transactions/widgets/transaction_icon_helper.dart';
import 'package:blj_business_manager/models/daily_record.dart';
import 'package:blj_business_manager/models/payment_account.dart';
import 'package:blj_business_manager/models/reconciliation_summary.dart';
import 'package:blj_business_manager/models/transaction.dart';

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppStateController>();
    final today = state.todayRecord;
    final recon = state.dashboardReconciliation;

    if (state.isLoading || today == null || recon == null) {
      return const SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          AppSpacing.pageMargin,
          AppSpacing.lg,
          AppSpacing.pageMargin,
          AppSpacing.navClearance,
        ),
        child: DashboardSkeletonView(),
      );
    }

    return SingleChildScrollView(
      padding: const EdgeInsets.fromLTRB(
        AppSpacing.pageMargin,
        AppSpacing.lg,
        AppSpacing.pageMargin,
        AppSpacing.navClearance,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _GreetingRow(
            showingSkeleton: state.showSkeletonPreview,
            onToggleSkeleton: state.toggleSkeletonPreview,
          ),
          const SizedBox(height: AppSpacing.section),
          if (state.showSkeletonPreview)
            const DashboardSkeletonView()
          else ...[
            _KpiGrid(
              record: today,
              totalExpenses: state.totalMonthExpenses,
              expenseCount: state.monthExpenseCount,
              expectedCash: recon.expectedCash,
              cashDifference: recon.cashDifference,
            ),
            const SizedBox(height: AppSpacing.section),
            SalesAnalyticsCard(
              points: state.chartPoints,
              isThirtyDays: state.isThirtyDayChart,
              totalAmount: state.chartTotal,
              onRangeChanged: (thirtyDays) =>
                  state.setChartRange(thirtyDays: thirtyDays),
            ),
            const SizedBox(height: AppSpacing.section),
            _BrandSplitCard(record: today),
            const SizedBox(height: AppSpacing.section),
            _PaymentBreakdownCard(record: today),
            const SizedBox(height: AppSpacing.section),
            _DailyReconciliationCard(
              recon: recon,
              onAddExpense: () => AddTransactionSheet.show(
                context,
                initialType: TransactionType.expense,
              ),
              onViewRecords: () => state.setTabIndex(1),
              onReconcile: () => state.setTabIndex(3),
            ),
            const SizedBox(height: AppSpacing.section),
            _RecentTransactionsCard(
              transactions: state.recentTransactions,
              onViewAll: () => state.setTabIndex(2),
            ),
          ],
        ],
      ),
    );
  }
}

class _GreetingRow extends StatelessWidget {
  const _GreetingRow({
    required this.showingSkeleton,
    required this.onToggleSkeleton,
  });

  final bool showingSkeleton;
  final VoidCallback onToggleSkeleton;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Row(
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Good morning, Rajesh',
                style: AppTypography.headlineLg.copyWith(color: c.onSurface),
              ),
              const SizedBox(height: 2),
              Text(
                'December 2026 Ledger • Store #01',
                style: AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
              ),
            ],
          ),
        ),
        const SizedBox(width: AppSpacing.sm),
        InkWell(
          onTap: onToggleSkeleton,
          borderRadius: BorderRadius.circular(AppRadii.full),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            decoration: BoxDecoration(
              color: showingSkeleton ? c.primaryContainer : c.cardSurface,
              borderRadius: BorderRadius.circular(AppRadii.full),
              border: Border.all(
                color: showingSkeleton ? AppColors.primaryPurple : c.border,
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(
                  LucideIcons.hourglass,
                  size: 14,
                  color: showingSkeleton ? c.primary : c.onSurfaceVariant,
                ),
                const SizedBox(width: 4),
                Text(
                  showingSkeleton ? 'Live View' : 'Loading\nPreview',
                  textAlign: TextAlign.center,
                  style: AppTypography.labelSm.copyWith(
                    color: showingSkeleton ? c.primary : c.onSurfaceVariant,
                    height: 1.1,
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _KpiGrid extends StatelessWidget {
  const _KpiGrid({
    required this.record,
    required this.totalExpenses,
    required this.expenseCount,
    required this.expectedCash,
    required this.cashDifference,
  });

  final DailyRecord record;
  final double totalExpenses;
  final int expenseCount;
  final double expectedCash;
  final double cashDifference;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final diffRounded = cashDifference.round();
    final (String diffBadge, BadgeTone diffTone, Color diffColor) =
        diffRounded == 0
            ? ('Balanced', BadgeTone.success, c.successText)
            : (diffRounded < 0
                ? ('Short', BadgeTone.danger, c.dangerText)
                : ('Over', BadgeTone.warning, c.warningText));

    return Column(
      children: [
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: _KpiTile(
                  label: 'Total Sales',
                  trailing: StatusBadge(
                    label: '+${record.salesGrowthPercent.toStringAsFixed(1)}%',
                    tone: BadgeTone.success,
                    compact: true,
                  ),
                  value: CurrencyFormatter.formatInr(record.totalRecordedSales),
                  caption: 'POS + Manual bills',
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _KpiTile(
                  label: 'Total Expenses',
                  trailing: StatusBadge(
                    label: '$expenseCount entries',
                    tone: BadgeTone.primary,
                    compact: true,
                  ),
                  value: CurrencyFormatter.formatInr(totalExpenses),
                  caption: 'Cash & bank payouts',
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: _KpiTile(
                  label: 'Cash in Hand',
                  trailing: Icon(
                    LucideIcons.wallet,
                    size: 16,
                    color: c.primary,
                  ),
                  value: CurrencyFormatter.formatInr(record.countedCashTotal),
                  caption: 'Counted drawer total',
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _KpiTile(
                  label: 'Cash Difference',
                  trailing: StatusBadge(
                    label: diffBadge,
                    tone: diffTone,
                    compact: true,
                  ),
                  value: CurrencyFormatter.formatSignedInr(
                    cashDifference,
                    showPlus: true,
                  ),
                  valueColor: diffColor,
                  caption: 'Expected ${CurrencyFormatter.formatInr(expectedCash)}',
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _KpiTile extends StatelessWidget {
  const _KpiTile({
    required this.label,
    required this.trailing,
    required this.value,
    required this.caption,
    this.valueColor,
  });

  final String label;
  final Widget trailing;
  final String value;
  final String caption;
  final Color? valueColor;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljCard(
      radius: AppRadii.lg,
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          SizedBox(
            width: double.infinity,
            child: Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 4,
              runSpacing: 4,
              children: [
                Text(
                  label,
                  style:
                      AppTypography.labelSm.copyWith(color: c.onSurfaceVariant),
                ),
                trailing,
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              FittedBox(
                fit: BoxFit.scaleDown,
                alignment: Alignment.centerLeft,
                child: Text(
                  value,
                  style: AppTypography.headlineLg.tabular.copyWith(
                    color: valueColor ?? c.onSurface,
                  ),
                ),
              ),
              const SizedBox(height: 2),
              Text(
                caption,
                style: AppTypography.bodySm.tabular
                    .copyWith(color: c.onSurfaceVariant),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _BrandSplitCard extends StatelessWidget {
  const _BrandSplitCard({required this.record});

  final DailyRecord record;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final total = record.totalRecordedSales;
    final killerPct = total > 0 ? (record.totalKillerSales / total) : 0.0;
    final jockeyPct = total > 0 ? (record.totalJockeySales / total) : 0.0;

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Brand Sales Split',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                CurrencyFormatter.formatInr(total),
                style: AppTypography.labelSm.tabular
                    .copyWith(color: c.onSurfaceVariant),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _BrandTile(
                  name: 'Killer',
                  dotColor: c.primary,
                  percentage: '${(killerPct * 100).toStringAsFixed(1)}%',
                  pctColor: c.primary,
                  amount: CurrencyFormatter.formatInr(record.totalKillerSales),
                  ratio: killerPct,
                  useGradientBar: true,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _BrandTile(
                  name: 'Jockey',
                  dotColor: AppColors.secondaryLavender,
                  percentage: '${(jockeyPct * 100).toStringAsFixed(1)}%',
                  pctColor: c.onSurfaceVariant,
                  amount: CurrencyFormatter.formatInr(record.totalJockeySales),
                  ratio: jockeyPct,
                  useGradientBar: false,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _BrandTile extends StatelessWidget {
  const _BrandTile({
    required this.name,
    required this.dotColor,
    required this.percentage,
    required this.pctColor,
    required this.amount,
    required this.ratio,
    required this.useGradientBar,
  });

  final String name;
  final Color dotColor;
  final String percentage;
  final Color pctColor;
  final String amount;
  final double ratio;
  final bool useGradientBar;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljSubTile(
      bordered: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: double.infinity,
            child: Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 4,
              runSpacing: 2,
              children: [
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 9,
                      height: 9,
                      decoration: BoxDecoration(
                        color: dotColor,
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      name,
                      style: AppTypography.labelLg.copyWith(color: c.onSurface),
                    ),
                  ],
                ),
                Text(
                  percentage,
                  style: AppTypography.labelSm.tabular.copyWith(color: pctColor),
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.xs),
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text(
              amount,
              style: AppTypography.headlineMd.tabular.copyWith(color: c.onSurface),
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          ClipRRect(
            borderRadius: BorderRadius.circular(AppRadii.full),
            child: Container(
              height: 6,
              color: c.surfaceContainer,
              alignment: Alignment.centerLeft,
              child: FractionallySizedBox(
                widthFactor: ratio.clamp(0.0, 1.0),
                child: Container(
                  decoration: BoxDecoration(
                    gradient: useGradientBar
                        ? const LinearGradient(
                            colors: [
                              AppColors.lightPrimary,
                              AppColors.primaryPurple,
                            ],
                          )
                        : null,
                    color: useGradientBar ? null : AppColors.secondaryLavender,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _PaymentBreakdownCard extends StatelessWidget {
  const _PaymentBreakdownCard({required this.record});

  final DailyRecord record;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final total = record.channelCollectionsTotal;
    int pct(double val) => total > 0 ? ((val / total) * 100).round() : 0;

    final cash = record.channelTotalFor(AccountChannelGroup.cash);
    final paytm = record.channelTotalFor(AccountChannelGroup.paytm);
    final razorpay = record.channelTotalFor(AccountChannelGroup.razorpay);
    final hdfc = record.channelTotalFor(AccountChannelGroup.hdfc);

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Payment Method Breakdown',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                '4 channels',
                style: AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _ChannelTile(
                  name: 'Cash',
                  amount: CurrencyFormatter.formatInr(cash),
                  percent: '${pct(cash)}%',
                  tone: BadgeTone.success,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _ChannelTile(
                  name: 'Paytm',
                  amount: CurrencyFormatter.formatInr(paytm),
                  percent: '${pct(paytm)}%',
                  tone: BadgeTone.primary,
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _ChannelTile(
                  name: 'Razorpay',
                  amount: CurrencyFormatter.formatInr(razorpay),
                  percent: '${pct(razorpay)}%',
                  tone: BadgeTone.primary,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _ChannelTile(
                  name: 'HDFC',
                  amount: CurrencyFormatter.formatInr(hdfc),
                  percent: '${pct(hdfc)}%',
                  tone: BadgeTone.primary,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _ChannelTile extends StatelessWidget {
  const _ChannelTile({
    required this.name,
    required this.amount,
    required this.percent,
    required this.tone,
  });

  final String name;
  final String amount;
  final String percent;
  final BadgeTone tone;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljSubTile(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  name,
                  style: AppTypography.labelSm.copyWith(color: c.onSurfaceVariant),
                ),
                const SizedBox(height: 2),
                FittedBox(
                  fit: BoxFit.scaleDown,
                  alignment: Alignment.centerLeft,
                  child: Text(
                    amount,
                    style:
                        AppTypography.titleMd.tabular.copyWith(color: c.onSurface),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 6),
          StatusBadge(label: percent, tone: tone, compact: true),
        ],
      ),
    );
  }
}

class _DailyReconciliationCard extends StatelessWidget {
  const _DailyReconciliationCard({
    required this.recon,
    required this.onAddExpense,
    required this.onViewRecords,
    required this.onReconcile,
  });

  final ReconciliationSummary recon;
  final VoidCallback onAddExpense;
  final VoidCallback onViewRecords;
  final VoidCallback onReconcile;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final pendingManual =
        recon.manualBills.where((b) => !b.isBalanced).length;

    final cashDiff = recon.cashDifference.round();
    final parts = <String>[];
    if (cashDiff < 0) {
      parts.add('Cash short by ${CurrencyFormatter.formatInr(cashDiff.abs())}');
    } else if (cashDiff > 0) {
      parts.add('Cash over by ${CurrencyFormatter.formatInr(cashDiff)}');
    } else {
      parts.add('Cash balanced');
    }
    if (pendingManual > 0) {
      parts.add('$pendingManual manual bill pending');
    }

    final (String badgeText, BadgeTone badgeTone) =
        recon.overallStatus == ReconciliationStatus.balanced
            ? ('Balanced', BadgeTone.success)
            : ('Pending', BadgeTone.warning);

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: recon.overallStatus == ReconciliationStatus.balanced
                      ? AppColors.successTint
                      : AppColors.warningTint,
                  borderRadius: BorderRadius.circular(AppRadii.md),
                ),
                alignment: Alignment.center,
                child: Icon(
                  LucideIcons.clipboardCheck,
                  size: 20,
                  color: recon.overallStatus == ReconciliationStatus.balanced
                      ? AppColors.successInk
                      : AppColors.warningInk,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Daily Reconciliation',
                      style: AppTypography.titleMd.copyWith(color: c.onSurface),
                    ),
                    const SizedBox(height: 1),
                    Text(
                      parts.join(' • '),
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              StatusBadge(label: badgeText, tone: badgeTone),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Divider(height: 1, color: c.border),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _QuickActionBtn(
                  icon: LucideIcons.circlePlus,
                  label: 'Add Expense',
                  filled: true,
                  onTap: onAddExpense,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _QuickActionBtn(
                  icon: LucideIcons.calendar,
                  label: 'Daily Records',
                  filled: false,
                  onTap: onViewRecords,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _QuickActionBtn(
                  icon: LucideIcons.clipboardCheck,
                  label: 'Reconcile',
                  filled: false,
                  onTap: onReconcile,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _QuickActionBtn extends StatelessWidget {
  const _QuickActionBtn({
    required this.icon,
    required this.label,
    required this.filled,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final bool filled;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppRadii.base),
        child: Ink(
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 10),
          decoration: BoxDecoration(
            gradient: filled ? AppColors.primaryGradient : null,
            color: filled ? null : (c.isDark ? c.surfaceContainer : c.surface),
            borderRadius: BorderRadius.circular(AppRadii.base),
            border: filled ? null : Border.all(color: c.border),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                size: 18,
                color: filled ? AppColors.lightOnPrimary : c.primary,
              ),
              const SizedBox(height: 4),
              Text(
                label,
                textAlign: TextAlign.center,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: AppTypography.labelSm.copyWith(
                  color: filled ? AppColors.lightOnPrimary : c.onSurface,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _RecentTransactionsCard extends StatelessWidget {
  const _RecentTransactionsCard({
    required this.transactions,
    required this.onViewAll,
  });

  final List<TransactionEntry> transactions;
  final VoidCallback onViewAll;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Recent Transactions',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              GestureDetector(
                onTap: onViewAll,
                child: Text(
                  'View all',
                  style: AppTypography.labelLg.copyWith(color: c.primary),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < transactions.length; i++) ...[
            _RecentTxRow(entry: transactions[i]),
            if (i < transactions.length - 1) Divider(height: 1, color: c.border),
          ],
        ],
      ),
    );
  }
}

class _RecentTxRow extends StatelessWidget {
  const _RecentTxRow({required this.entry});

  final TransactionEntry entry;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final isIncome = entry.type == TransactionType.income;
    final bgColor = isIncome ? AppColors.successTint : c.primaryContainer;
    final fgColor = isIncome ? AppColors.successInk : c.onPrimaryContainer;
    final amountColor = isIncome ? c.successText : c.dangerText;
    final prefix = isIncome ? '+' : '-';

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.sm),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              color: bgColor,
              borderRadius: BorderRadius.circular(AppRadii.md),
            ),
            alignment: Alignment.center,
            child: Icon(iconForCategory(entry.category), size: 17, color: fgColor),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  entry.category,
                  style: AppTypography.labelLg.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                Text(
                  '${entry.narration} • ${entry.accountName}',
                  style: AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.sm),
          Text(
            '$prefix${CurrencyFormatter.formatInr(entry.amount)}',
            style: AppTypography.titleMd.tabular.copyWith(color: amountColor),
          ),
        ],
      ),
    );
  }
}

// Keep DateFormatter import referenced cleanly
String formatDashboardDate(DateTime date) => DateFormatter.fullWithWeekday(date);
