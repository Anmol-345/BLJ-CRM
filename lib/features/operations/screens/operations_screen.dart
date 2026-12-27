import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:provider/provider.dart';
import 'package:blj_business_manager/app/app_state.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/utils/currency_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_card.dart';
import 'package:blj_business_manager/core/widgets/blj_skeleton.dart';
import 'package:blj_business_manager/core/widgets/status_badge.dart';
import 'package:blj_business_manager/models/manual_bill.dart';
import 'package:blj_business_manager/models/staff.dart';

class OperationsScreen extends StatelessWidget {
  const OperationsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppStateController>();

    if (state.isLoading) {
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
          _StaffManagementCard(
            staff: state.staff,
            onCycleStatus: state.cycleStaffStatus,
          ),
          const SizedBox(height: AppSpacing.section),
          _StoreOperationsCard(info: state.storeOps),
          const SizedBox(height: AppSpacing.section),
          _ManualBillsCard(
            bills: state.manualBills,
            onMarkUploaded: state.markManualBillUploaded,
          ),
        ],
      ),
    );
  }
}

class _StaffManagementCard extends StatelessWidget {
  const _StaffManagementCard({
    required this.staff,
    required this.onCycleStatus,
  });

  final List<StaffMember> staff;
  final ValueChanged<String> onCycleStatus;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final present =
        staff.where((s) => s.status == AttendanceStatus.present).length;
    final leave = staff.where((s) => s.status == AttendanceStatus.leave).length;
    final absent =
        staff.where((s) => s.status == AttendanceStatus.absent).length;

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
                      'Staff Management',
                      style: AppTypography.titleMd.copyWith(color: c.onSurface),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '$present Present • $leave Leave • $absent Absent',
                      style: AppTypography.bodySm.tabular
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                  ],
                ),
              ),
              StatusBadge(
                label: '${staff.length} Staff',
                tone: BadgeTone.primary,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < staff.length; i++) ...[
            _StaffRow(
              member: staff[i],
              onTapBadge: () => onCycleStatus(staff[i].id),
            ),
            if (i < staff.length - 1) Divider(height: 1, color: c.border),
          ],
        ],
      ),
    );
  }
}

class _StaffRow extends StatelessWidget {
  const _StaffRow({
    required this.member,
    required this.onTapBadge,
  });

  final StaffMember member;
  final VoidCallback onTapBadge;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final (Color avatarBg, Color avatarFg, String badgeLabel, BadgeTone tone) =
        switch (member.status) {
      AttendanceStatus.present => (
          c.primaryContainer,
          c.onPrimaryContainer,
          'Present',
          BadgeTone.success,
        ),
      AttendanceStatus.leave => (
          AppColors.warningTint,
          AppColors.warningInk,
          'Leave',
          BadgeTone.warning,
        ),
      AttendanceStatus.absent => (
          AppColors.dangerTint,
          AppColors.dangerInk,
          'Absent',
          BadgeTone.danger,
        ),
    };

    return Padding(
      padding: const EdgeInsets.symmetric(vertical: AppSpacing.sm),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(color: avatarBg, shape: BoxShape.circle),
            alignment: Alignment.center,
            child: Text(
              member.initials,
              style: AppTypography.labelSm.copyWith(color: avatarFg),
            ),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  member.name,
                  style: AppTypography.labelLg.copyWith(color: c.onSurface),
                ),
                Text(
                  '${member.role} • ${member.checkInDetail}',
                  style: AppTypography.bodySm.tabular
                      .copyWith(color: c.onSurfaceVariant),
                ),
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.sm),
          InkWell(
            onTap: onTapBadge,
            borderRadius: BorderRadius.circular(AppRadii.full),
            child: StatusBadge(label: badgeLabel, tone: tone, compact: true),
          ),
        ],
      ),
    );
  }
}

class _StoreOperationsCard extends StatelessWidget {
  const _StoreOperationsCard({required this.info});

  final StoreOperationsInfo info;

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
                  'Store Operations',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              StatusBadge(
                label: info.isOpen ? 'Open' : 'Closed',
                tone: info.isOpen ? BadgeTone.success : BadgeTone.neutral,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _OpSubTile(
                  label: 'Store Opening Time',
                  value: info.openingTime,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _OpSubTile(
                  label: 'Closing Target',
                  value: info.closingTarget,
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: _OpSubTile(
                  label: 'POS Terminals',
                  value: '${info.onlineTerminals} / ${info.totalTerminals} Online',
                  valueColor: c.successText,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _OpSubTile(
                  label: 'Drawer Seal ID',
                  value: info.drawerSealId,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _OpSubTile extends StatelessWidget {
  const _OpSubTile({
    required this.label,
    required this.value,
    this.valueColor,
  });

  final String label;
  final String value;
  final Color? valueColor;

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
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: AppTypography.titleMd.tabular.copyWith(
              color: valueColor ?? c.onSurface,
            ),
          ),
        ],
      ),
    );
  }
}

class _ManualBillsCard extends StatelessWidget {
  const _ManualBillsCard({
    required this.bills,
    required this.onMarkUploaded,
  });

  final List<ManualBillSummary> bills;
  final ValueChanged<String> onMarkUploaded;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final totalGenerated =
        bills.fold<double>(0, (sum, b) => sum + b.generatedAmount);

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  'Manual Bills',
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Text(
                'Total: ${CurrencyFormatter.formatInr(totalGenerated)}',
                style: AppTypography.labelSm.tabular
                    .copyWith(color: c.onSurfaceVariant),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          for (var i = 0; i < bills.length; i++) ...[
            _ManualBillTile(
              bill: bills[i],
              onMarkUploaded: () => onMarkUploaded(bills[i].id),
            ),
            if (i < bills.length - 1) const SizedBox(height: AppSpacing.md),
          ],
        ],
      ),
    );
  }
}

class _ManualBillTile extends StatelessWidget {
  const _ManualBillTile({
    required this.bill,
    required this.onMarkUploaded,
  });

  final ManualBillSummary bill;
  final VoidCallback onMarkUploaded;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return BljSubTile(
      bordered: true,
      padding: const EdgeInsets.all(AppSpacing.md),
      radius: AppRadii.lg,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  bill.brandName,
                  style: AppTypography.titleMd.copyWith(color: c.onSurface),
                ),
              ),
              StatusBadge(
                label: bill.isBalanced
                    ? 'All Uploaded'
                    : '${bill.pendingUploadCount} Pending Upload',
                tone: bill.isBalanced ? BadgeTone.success : BadgeTone.warning,
                compact: true,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Generated Bill #s',
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                    Text(
                      bill.generatedRange,
                      style: AppTypography.labelLg.tabular
                          .copyWith(color: c.onSurface),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Uploaded Bill #s',
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                    Text(
                      bill.uploadedRange,
                      style: AppTypography.labelLg.tabular
                          .copyWith(color: c.onSurface),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.sm),
          Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Generated Amount',
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                    Text(
                      CurrencyFormatter.formatInr(bill.generatedAmount),
                      style: AppTypography.titleMd.tabular
                          .copyWith(color: c.onSurface),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Uploaded Amount',
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                    Text(
                      CurrencyFormatter.formatInr(bill.uploadedAmount),
                      style: AppTypography.titleMd.tabular.copyWith(
                        color: bill.isBalanced ? c.successText : c.warningText,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          if (!bill.isBalanced) ...[
            const SizedBox(height: AppSpacing.sm),
            Align(
              alignment: Alignment.centerRight,
              child: TextButton.icon(
                onPressed: onMarkUploaded,
                icon: Icon(LucideIcons.upload, size: 14, color: c.primary),
                label: Text(
                  'Mark Uploaded',
                  style: AppTypography.labelSm.copyWith(color: c.primary),
                ),
                style: TextButton.styleFrom(
                  visualDensity: VisualDensity.compact,
                  padding: const EdgeInsets.symmetric(
                    horizontal: AppSpacing.sm,
                    vertical: 4,
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
