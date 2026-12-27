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
import 'package:blj_business_manager/models/daily_record.dart';
import 'package:blj_business_manager/models/payment_account.dart';

class DailyRecordsScreen extends StatelessWidget {
  const DailyRecordsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppStateController>();
    final record = state.currentRecord;

    if (state.isLoading || record == null) {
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
          _DateSelectorCard(
            selectedDate: record.date,
            weekDates: state.weekRecords.map((r) => r.date).toList(),
            canPrev: state.canGoPreviousDay,
            canNext: state.canGoNextDay,
            onPrev: () => state.stepDate(-1),
            onNext: () => state.stepDate(1),
            onSelectDate: state.selectDate,
          ),
          const SizedBox(height: AppSpacing.section),
          _DailySalesSummaryCard(record: record),
          const SizedBox(height: AppSpacing.section),
          _DenominationCard(
            record: record,
            onDelta: state.updateDenomination,
          ),
          const SizedBox(height: AppSpacing.section),
          _PaymentAccountsCard(accounts: record.accounts),
          const SizedBox(height: AppSpacing.section),
          _DailyClosingCard(
            record: record,
            onCloseRegister: () async {
              await state.closeCurrentRegister();
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(
                    content: Text(
                      'Daily register closed for ${DateFormatter.medium(record.date)}',
                    ),
                    behavior: SnackBarBehavior.floating,
                  ),
                );
              }
            },
          ),
        ],
      ),
    );
  }
}

class _DateSelectorCard extends StatelessWidget {
  const _DateSelectorCard({
    required this.selectedDate,
    required this.weekDates,
    required this.canPrev,
    required this.canNext,
    required this.onPrev,
    required this.onNext,
    required this.onSelectDate,
  });

  final DateTime selectedDate;
  final List<DateTime> weekDates;
  final bool canPrev;
  final bool canNext;
  final VoidCallback onPrev;
  final VoidCallback onNext;
  final ValueChanged<DateTime> onSelectDate;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              _StepButton(
                icon: LucideIcons.chevronLeft,
                enabled: canPrev,
                onTap: onPrev,
                tooltip: 'Previous day',
              ),
              Expanded(
                child: Column(
                  children: [
                    Text(
                      DateFormatter.fullWithWeekday(selectedDate),
                      style: AppTypography.headlineMd.copyWith(color: c.onSurface),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'December 2026 Register',
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                  ],
                ),
              ),
              _StepButton(
                icon: LucideIcons.chevronRight,
                enabled: canNext,
                onTap: onNext,
                tooltip: 'Next day',
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: weekDates.map((date) {
              final isSelected = DateFormatter.isSameDay(date, selectedDate);
              return Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 2),
                  child: Material(
                    color: Colors.transparent,
                    child: InkWell(
                      onTap: () => onSelectDate(date),
                      borderRadius: BorderRadius.circular(AppRadii.base),
                      child: AnimatedContainer(
                        duration: AppDurations.stateChange,
                        padding: const EdgeInsets.symmetric(vertical: 8),
                        decoration: BoxDecoration(
                          gradient: isSelected
                              ? const LinearGradient(
                                  begin: Alignment.topCenter,
                                  end: Alignment.bottomCenter,
                                  colors: [
                                    AppColors.lightPrimary,
                                    AppColors.primary30,
                                  ],
                                )
                              : null,
                          color: isSelected
                              ? null
                              : (c.isDark ? c.surfaceContainer : c.surface),
                          borderRadius: BorderRadius.circular(AppRadii.base),
                        ),
                        child: Column(
                          children: [
                            Text(
                              DateFormatter.weekdayInitial(date),
                              style: AppTypography.labelSm.copyWith(
                                color: isSelected
                                    ? AppColors.lightOnPrimary
                                    : c.onSurfaceVariant,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              '${date.day}',
                              style: AppTypography.titleMd.tabular.copyWith(
                                color: isSelected
                                    ? AppColors.lightOnPrimary
                                    : c.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}

class _StepButton extends StatelessWidget {
  const _StepButton({
    required this.icon,
    required this.enabled,
    required this.onTap,
    required this.tooltip,
  });

  final IconData icon;
  final bool enabled;
  final VoidCallback onTap;
  final String tooltip;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Tooltip(
      message: tooltip,
      child: InkWell(
        onTap: enabled ? onTap : null,
        borderRadius: BorderRadius.circular(AppRadii.full),
        child: Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: c.isDark ? c.surfaceContainer : c.surface,
            shape: BoxShape.circle,
            border: Border.all(color: c.border),
          ),
          child: Icon(
            icon,
            size: 18,
            color: enabled ? c.onSurface : c.outline.withValues(alpha: 0.45),
          ),
        ),
      ),
    );
  }
}

class _DailySalesSummaryCard extends StatelessWidget {
  const _DailySalesSummaryCard({required this.record});

  final DailyRecord record;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          SizedBox(
            width: double.infinity,
            child: Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: AppSpacing.sm,
              runSpacing: 4,
              children: [
                Text(
                  'Daily Sales Summary',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                ),
                Text(
                  'Opening: ${CurrencyFormatter.formatInr(record.openingBalance)}',
                  style:
                      AppTypography.labelSm.tabular.copyWith(color: c.primary),
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _SalesSubTile(
                  label: 'Killer Sales',
                  amount: CurrencyFormatter.formatInr(record.killerSales),
                  large: true,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _SalesSubTile(
                  label: 'Jockey Sales',
                  amount: CurrencyFormatter.formatInr(record.jockeySales),
                  large: true,
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _SalesSubTile(
                  label: 'Killer Manual Sales',
                  amount: CurrencyFormatter.formatInr(record.killerManualSales),
                  large: false,
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: _SalesSubTile(
                  label: 'Jockey Manual Sales',
                  amount: CurrencyFormatter.formatInr(record.jockeyManualSales),
                  large: false,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SalesSubTile extends StatelessWidget {
  const _SalesSubTile({
    required this.label,
    required this.amount,
    required this.large,
  });

  final String label;
  final String amount;
  final bool large;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljSubTile(
      bordered: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: AppTypography.labelSm.copyWith(color: c.onSurfaceVariant),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 4),
          Text(
            amount,
            style: (large ? AppTypography.headlineMd : AppTypography.titleMd)
                .tabular
                .copyWith(color: c.onSurface),
          ),
        ],
      ),
    );
  }
}

class _DenominationCard extends StatelessWidget {
  const _DenominationCard({
    required this.record,
    required this.onDelta,
  });

  final DailyRecord record;
  final void Function(int value, int delta) onDelta;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Cash Denomination Breakdown',
                      style: AppTypography.titleMd.copyWith(color: c.onSurface),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Tap +/- to adjust physical register count',
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                CurrencyFormatter.formatInr(record.countedCashTotal),
                style: AppTypography.headlineMd.tabular
                    .copyWith(color: c.primary),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < record.denominations.length; i++) ...[
            _DenomRow(
              denom: record.denominations[i],
              onDecrement: () => onDelta(record.denominations[i].value, -1),
              onIncrement: () => onDelta(record.denominations[i].value, 1),
            ),
            if (i < record.denominations.length - 1)
              Divider(height: 1, color: c.border),
          ],
        ],
      ),
    );
  }
}

class _DenomRow extends StatelessWidget {
  const _DenomRow({
    required this.denom,
    required this.onDecrement,
    required this.onIncrement,
  });

  final DenominationCount denom;
  final VoidCallback onDecrement;
  final VoidCallback onIncrement;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.sm),
      child: Row(
        children: [
          SizedBox(
            width: 56,
            child: Text(
              '₹${denom.value}',
              style: AppTypography.titleMd.tabular.copyWith(color: c.onSurface),
            ),
          ),
          const Spacer(),
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              _StepperCircle(
                icon: LucideIcons.minus,
                bg: c.surfaceContainer,
                fg: c.onSurface,
                onTap: onDecrement,
                tooltip: 'Decrease ₹${denom.value}',
              ),
              SizedBox(
                width: 36,
                child: Text(
                  '${denom.quantity}',
                  textAlign: TextAlign.center,
                  style:
                      AppTypography.labelLg.tabular.copyWith(color: c.onSurface),
                ),
              ),
              _StepperCircle(
                icon: LucideIcons.plus,
                bg: c.primaryContainer,
                fg: c.onPrimaryContainer,
                onTap: onIncrement,
                tooltip: 'Increase ₹${denom.value}',
              ),
            ],
          ),
          const Spacer(),
          SizedBox(
            width: 84,
            child: Text(
              CurrencyFormatter.formatInr(denom.subtotal),
              textAlign: TextAlign.right,
              style: AppTypography.labelLg.tabular.copyWith(color: c.onSurface),
            ),
          ),
        ],
      ),
    );
  }
}

class _StepperCircle extends StatelessWidget {
  const _StepperCircle({
    required this.icon,
    required this.bg,
    required this.fg,
    required this.onTap,
    required this.tooltip,
  });

  final IconData icon;
  final Color bg;
  final Color fg;
  final VoidCallback onTap;
  final String tooltip;

  @override
  Widget build(BuildContext context) {
    return Tooltip(
      message: tooltip,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppRadii.full),
        child: Container(
          width: 28,
          height: 28,
          decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
          alignment: Alignment.center,
          child: Icon(icon, size: 14, color: fg),
        ),
      ),
    );
  }
}

class _PaymentAccountsCard extends StatelessWidget {
  const _PaymentAccountsCard({required this.accounts});

  final List<PaymentAccount> accounts;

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
                  'Payment Accounts',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                '${accounts.length} active accounts',
                style: AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < accounts.length; i++) ...[
            _AccountTile(account: accounts[i]),
            if (i < accounts.length - 1) const SizedBox(height: AppSpacing.sm),
          ],
        ],
      ),
    );
  }
}

class _AccountTile extends StatelessWidget {
  const _AccountTile({required this.account});

  final PaymentAccount account;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final (IconData icon, Color iconColor) = switch (account.channelGroup) {
      AccountChannelGroup.cash => (LucideIcons.banknote, c.successText),
      AccountChannelGroup.paytm => (LucideIcons.qrCode, c.primary),
      AccountChannelGroup.razorpay => (LucideIcons.creditCard, c.primary),
      AccountChannelGroup.hdfc => (LucideIcons.landmark, c.primary),
    };

    final displayName = account.channelGroup == AccountChannelGroup.cash
        ? account.name
        : account.name.replaceFirst(' ', ' • ');

    return BljSubTile(
      child: Row(
        children: [
          Icon(icon, size: 20, color: iconColor),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  displayName,
                  style: AppTypography.labelLg.copyWith(color: c.onSurface),
                ),
                Text(
                  account.subtitle,
                  style:
                      AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
                ),
              ],
            ),
          ),
          Text(
            CurrencyFormatter.formatInr(account.amount),
            style: AppTypography.titleMd.tabular.copyWith(color: c.onSurface),
          ),
        ],
      ),
    );
  }
}

class _DailyClosingCard extends StatelessWidget {
  const _DailyClosingCard({
    required this.record,
    required this.onCloseRegister,
  });

  final DailyRecord record;
  final VoidCallback onCloseRegister;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        gradient: AppColors.primaryDiagonalGradient,
        borderRadius: BorderRadius.circular(AppRadii.xl),
        boxShadow: const [
          BoxShadow(
            color: AppColors.ctaGlow,
            blurRadius: 18,
            spreadRadius: -4,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'DAILY CLOSING SUMMARY',
                      style: AppTypography.labelSm.copyWith(
                        color: AppColors.lightOnPrimary.withValues(alpha: 0.9),
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      CurrencyFormatter.formatInr(record.closingSummaryTotal),
                      style: AppTypography.headlineLg.tabular.copyWith(
                        color: AppColors.lightOnPrimary,
                      ),
                    ),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
                decoration: BoxDecoration(
                  color: AppColors.lightCardSurface,
                  borderRadius: BorderRadius.circular(AppRadii.full),
                ),
                child: Text(
                  record.isClosed ? 'Closed' : 'Ready to Close',
                  style: AppTypography.labelSm.copyWith(
                    color: record.isClosed
                        ? AppColors.successInk
                        : AppColors.lightOnSurface,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Divider(
            height: 1,
            color: AppColors.lightOnPrimary.withValues(alpha: 0.2),
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Total Recorded Sales',
                      style: AppTypography.bodySm.copyWith(
                        color: AppColors.lightOnPrimary.withValues(alpha: 0.85),
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      CurrencyFormatter.formatInr(record.totalRecordedSales),
                      style: AppTypography.titleMd.tabular.copyWith(
                        color: AppColors.lightOnPrimary,
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Closing Cash Count',
                      style: AppTypography.bodySm.copyWith(
                        color: AppColors.lightOnPrimary.withValues(alpha: 0.85),
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      CurrencyFormatter.formatInr(record.countedCashTotal),
                      style: AppTypography.titleMd.tabular.copyWith(
                        color: AppColors.lightOnPrimary,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Material(
            color: Colors.transparent,
            child: InkWell(
              onTap: record.isClosed ? null : onCloseRegister,
              borderRadius: BorderRadius.circular(AppRadii.base),
              child: Ink(
                padding: const EdgeInsets.symmetric(vertical: 12),
                decoration: BoxDecoration(
                  color: record.isClosed
                      ? AppColors.lightCardSurface.withValues(alpha: 0.88)
                      : AppColors.lightCardSurface,
                  borderRadius: BorderRadius.circular(AppRadii.base),
                ),
                child: Center(
                  child: Text(
                    record.isClosed
                        ? 'Register Closed'
                        : 'Close Daily Register',
                    style: AppTypography.labelLg.copyWith(
                      color: AppColors.lightPrimary,
                    ),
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
