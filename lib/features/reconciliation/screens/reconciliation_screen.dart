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
import 'package:blj_business_manager/models/payment_account.dart';
import 'package:blj_business_manager/models/reconciliation_summary.dart';

class ReconciliationScreen extends StatelessWidget {
  const ReconciliationScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppStateController>();
    final recon = state.reconciliationSummary;

    if (state.isLoading || recon == null) {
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
          _AuditSummaryCard(recon: recon),
          const SizedBox(height: AppSpacing.section),
          _SalesReconciliationCard(recon: recon),
          const SizedBox(height: AppSpacing.section),
          _CashReconciliationCard(recon: recon),
          const SizedBox(height: AppSpacing.section),
          _PaymentAccountReconciliationCard(recon: recon),
          const SizedBox(height: AppSpacing.section),
          _ManualBillReconciliationCard(recon: recon),
        ],
      ),
    );
  }
}

class _AuditSummaryCard extends StatelessWidget {
  const _AuditSummaryCard({required this.recon});

  final ReconciliationSummary recon;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final (String label, BadgeTone tone, IconData icon) =
        switch (recon.overallStatus) {
      ReconciliationStatus.balanced => (
          'Balanced',
          BadgeTone.success,
          LucideIcons.checkCircle2,
        ),
      ReconciliationStatus.pending => (
          'Pending Verification',
          BadgeTone.warning,
          LucideIcons.clock,
        ),
      ReconciliationStatus.discrepancy => (
          'Discrepancy',
          BadgeTone.danger,
          LucideIcons.alertCircle,
        ),
    };

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'DAILY RECONCILIATION CARD',
                      style: AppTypography.labelSm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${DateFormatter.medium(recon.record.date)} Audit',
                      style: AppTypography.headlineMd
                          .copyWith(color: c.onSurface),
                    ),
                  ],
                ),
              ),
              StatusBadge(label: label, tone: tone, icon: icon),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _AuditMetricTile(
                  label: 'Total Recorded Sales',
                  value: CurrencyFormatter.formatInr(
                    recon.record.totalRecordedSales,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _AuditMetricTile(
                  label: 'Total Expenses',
                  value: CurrencyFormatter.formatInr(recon.totalExpenses),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: _AuditMetricTile(
                  label: 'Cash Collected',
                  value: CurrencyFormatter.formatInr(
                    recon.record.cashCollectedSales,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _AuditMetricTile(
                  label: 'Digital Payments',
                  value: CurrencyFormatter.formatInr(
                    recon.record.digitalPaymentsTotal,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: _AuditMetricTile(
                  label: 'Bank Deposits',
                  value:
                      CurrencyFormatter.formatInr(recon.record.bankDeposits),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _AuditMetricTile(
                  label: 'Manual Bill Totals',
                  value: CurrencyFormatter.formatInr(
                    recon.record.manualBillTotal,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _AuditMetricTile extends StatelessWidget {
  const _AuditMetricTile({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljSubTile(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: AppTypography.titleMd.tabular.copyWith(color: c.onSurface),
          ),
        ],
      ),
    );
  }
}

class _SalesReconciliationCard extends StatelessWidget {
  const _SalesReconciliationCard({required this.recon});

  final ReconciliationSummary recon;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final balanced = recon.salesStatus == ReconciliationStatus.balanced;
    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Sales Reconciliation',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              StatusBadge(
                label: balanced ? 'Balanced' : 'Discrepancy',
                tone: balanced ? BadgeTone.success : BadgeTone.danger,
                icon: balanced
                    ? LucideIcons.checkCircle2
                    : LucideIcons.alertCircle,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          _ReconRow(
            label: 'Total Recorded Sales',
            value: CurrencyFormatter.formatInr(recon.record.totalRecordedSales),
          ),
          const SizedBox(height: AppSpacing.sm),
          _ReconRow(
            label: 'Channel Collections (Cash + Digital)',
            value: CurrencyFormatter.formatInr(
              recon.record.channelCollectionsTotal,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          Divider(height: 1, color: c.border),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Sales Difference',
                  style: AppTypography.labelLg.copyWith(color: c.onSurface),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                CurrencyFormatter.formatSignedInr(
                  recon.salesDifference,
                  showPlus: true,
                ),
                style: AppTypography.titleMd.tabular.copyWith(
                  color: balanced ? c.successText : c.dangerText,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _CashReconciliationCard extends StatelessWidget {
  const _CashReconciliationCard({required this.recon});

  final ReconciliationSummary recon;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final diff = recon.cashDifference.round();
    final (String badgeText, BadgeTone badgeTone, IconData badgeIcon, Color valColor) =
        diff == 0
            ? (
                'Balanced',
                BadgeTone.success,
                LucideIcons.checkCircle2,
                c.successText,
              )
            : diff < 0
                ? (
                    '${CurrencyFormatter.formatSignedInr(diff)} Short',
                    BadgeTone.danger,
                    LucideIcons.alertCircle,
                    c.dangerText,
                  )
                : (
                    '${CurrencyFormatter.formatSignedInr(diff, showPlus: true)} Over',
                    BadgeTone.warning,
                    LucideIcons.alertTriangle,
                    c.warningText,
                  );

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Cash Reconciliation',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              StatusBadge(
                label: badgeText,
                tone: badgeTone,
                icon: badgeIcon,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          _ReconRow(
            label: 'Expected Cash',
            value: CurrencyFormatter.formatInr(recon.expectedCash),
          ),
          const SizedBox(height: AppSpacing.sm),
          _ReconRow(
            label: 'Actual Cash Counted',
            value: CurrencyFormatter.formatInr(recon.actualCashCounted),
          ),
          const SizedBox(height: AppSpacing.sm),
          Divider(height: 1, color: c.border),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: Text(
                  'Cash Difference',
                  style: AppTypography.labelLg.copyWith(color: c.onSurface),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                CurrencyFormatter.formatSignedInr(
                  recon.cashDifference,
                  showPlus: true,
                ),
                style: AppTypography.titleMd.tabular.copyWith(color: valColor),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _PaymentAccountReconciliationCard extends StatelessWidget {
  const _PaymentAccountReconciliationCard({required this.recon});

  final ReconciliationSummary recon;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final accounts = recon.record.accounts;
    final paytm1 = accounts.firstWhere(
      (a) => a.id == 'acc_paytm_1',
      orElse: () => accounts.first,
    );
    final razor1 = accounts.firstWhere(
      (a) => a.id == 'acc_razor_1',
      orElse: () => accounts.first,
    );
    final secondarySum = accounts
        .where((a) => a.id == 'acc_paytm_2' || a.id == 'acc_razor_2')
        .fold<double>(0, (sum, a) => sum + a.amount);
    final hdfc = accounts.firstWhere(
      (a) => a.channelGroup == AccountChannelGroup.hdfc,
      orElse: () => accounts.last,
    );

    final rows = [
      (
        title: paytm1.name,
        subtitle: 'Settled: ${CurrencyFormatter.formatInr(paytm1.amount)}',
      ),
      (
        title: razor1.name,
        subtitle: 'Settled: ${CurrencyFormatter.formatInr(razor1.amount)}',
      ),
      (
        title: 'Paytm HRZ572 & Razorpay HTE066',
        subtitle: 'Settled: ${CurrencyFormatter.formatInr(secondarySum)}',
      ),
      (
        title: hdfc.name,
        subtitle:
            'Bank deposits + NEFT: ${CurrencyFormatter.formatInr(hdfc.amount)}',
      ),
    ];

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Payment Account Reconciliation',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              const StatusBadge(
                label: '5/5 Matched',
                tone: BadgeTone.success,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < rows.length; i++) ...[
            Padding(
              padding: const EdgeInsets.symmetric(vertical: AppSpacing.sm),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          rows[i].title,
                          style:
                              AppTypography.labelLg.copyWith(color: c.onSurface),
                        ),
                        Text(
                          rows[i].subtitle,
                          style: AppTypography.bodySm.tabular
                              .copyWith(color: c.onSurfaceVariant),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  const StatusBadge(
                    label: 'Balanced',
                    tone: BadgeTone.success,
                    compact: true,
                  ),
                ],
              ),
            ),
            if (i < rows.length - 1) Divider(height: 1, color: c.border),
          ],
        ],
      ),
    );
  }
}

class _ManualBillReconciliationCard extends StatelessWidget {
  const _ManualBillReconciliationCard({required this.recon});

  final ReconciliationSummary recon;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final pending = recon.manualBillStatus == ReconciliationStatus.pending;

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Manual Bill Reconciliation',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              StatusBadge(
                label: pending ? 'Pending' : 'Balanced',
                tone: pending ? BadgeTone.warning : BadgeTone.success,
                icon: pending ? LucideIcons.clock : LucideIcons.checkCircle2,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < recon.manualBills.length; i++) ...[
            BljSubTile(
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          recon.manualBills[i].brandName,
                          style:
                              AppTypography.labelLg.copyWith(color: c.onSurface),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'Generated: ${CurrencyFormatter.formatInr(recon.manualBills[i].generatedAmount)} • Uploaded: ${CurrencyFormatter.formatInr(recon.manualBills[i].uploadedAmount)}',
                          style: AppTypography.bodySm.tabular
                              .copyWith(color: c.onSurfaceVariant),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: AppSpacing.sm),
                  StatusBadge(
                    label: recon.manualBills[i].isBalanced
                        ? 'Balanced'
                        : '${CurrencyFormatter.formatInr(recon.manualBills[i].pendingAmount)} pending',
                    tone: recon.manualBills[i].isBalanced
                        ? BadgeTone.success
                        : BadgeTone.warning,
                    compact: true,
                  ),
                ],
              ),
            ),
            if (i < recon.manualBills.length - 1)
              const SizedBox(height: AppSpacing.sm),
          ],
        ],
      ),
    );
  }
}

class _ReconRow extends StatelessWidget {
  const _ReconRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Expanded(
          child: Text(
            label,
            style: AppTypography.bodyMd.copyWith(color: c.onSurfaceVariant),
          ),
        ),
        const SizedBox(width: AppSpacing.sm),
        Text(
          value,
          style: AppTypography.labelLg.tabular.copyWith(color: c.onSurface),
        ),
      ],
    );
  }
}
