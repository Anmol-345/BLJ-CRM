import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/widgets/blj_bottom_sheet.dart';
import 'package:blj_business_manager/core/widgets/status_badge.dart';

class BljAppHeader extends StatelessWidget {
  const BljAppHeader({
    super.key,
    required this.title,
    required this.subtitle,
    required this.isDarkMode,
    required this.onToggleTheme,
    this.notificationItems = const [],
    this.onNotificationAction,
  });

  final String title;
  final String subtitle;
  final bool isDarkMode;
  final VoidCallback onToggleTheme;
  final List<HeaderAlertItem> notificationItems;
  final ValueChanged<int>? onNotificationAction;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Container(
      decoration: BoxDecoration(
        color: c.surface,
        border: Border(bottom: BorderSide(color: c.border, width: 1)),
      ),
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.symmetric(
            horizontal: AppSpacing.pageMargin,
            vertical: AppSpacing.md,
          ),
          child: Row(
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  gradient: AppColors.primaryDiagonalGradient,
                  borderRadius: BorderRadius.circular(AppRadii.md),
                  boxShadow: [
                    BoxShadow(
                      color: c.cardShadow,
                      blurRadius: 8,
                      offset: const Offset(0, 2),
                    ),
                  ],
                ),
                alignment: Alignment.center,
                child: Text(
                  'BLJ',
                  style: AppTypography.titleMd.copyWith(
                    color: AppColors.lightOnPrimary,
                    fontWeight: FontWeight.w700,
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.md),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      title,
                      style: AppTypography.titleMd.copyWith(color: c.onSurface),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 1),
                    Text(
                      subtitle,
                      style: AppTypography.bodySm
                          .copyWith(color: c.onSurfaceVariant),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              _CircleIconButton(
                tooltip: isDarkMode ? 'Switch to light mode' : 'Switch to dark mode',
                icon: isDarkMode ? LucideIcons.sun : LucideIcons.moon,
                onTap: onToggleTheme,
              ),
              const SizedBox(width: AppSpacing.sm),
              _CircleIconButton(
                tooltip: 'Notifications',
                icon: LucideIcons.bell,
                showDot: notificationItems.isNotEmpty,
                onTap: () => _showNotificationsSheet(context),
              ),
              const SizedBox(width: AppSpacing.sm),
              Semantics(
                label: 'Rajesh Kumar profile',
                button: true,
                child: InkWell(
                  onTap: () => _showProfileSheet(context),
                  borderRadius: BorderRadius.circular(AppRadii.full),
                  child: Container(
                    width: 36,
                    height: 36,
                    decoration: BoxDecoration(
                      color: c.primaryContainer,
                      shape: BoxShape.circle,
                      border: Border.all(color: c.border, width: 1),
                    ),
                    alignment: Alignment.center,
                    child: Text(
                      'RK',
                      style: AppTypography.labelLg.copyWith(
                        color: c.onPrimaryContainer,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _showNotificationsSheet(BuildContext context) {
    final c = context.bljColors;
    BljBottomSheet.show(
      context: context,
      title: 'Store Alerts & Reminders',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (notificationItems.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: AppSpacing.xl),
              child: Text(
                'All caught up. No pending discrepancies.',
                style: AppTypography.bodyMd.copyWith(color: c.onSurfaceVariant),
              ),
            )
          else
            for (var i = 0; i < notificationItems.length; i++) ...[
              InkWell(
                onTap: () {
                  Navigator.of(context).pop();
                  final tabIndex = notificationItems[i].targetTabIndex;
                  if (tabIndex != null) {
                    onNotificationAction?.call(tabIndex);
                  }
                },
                borderRadius: BorderRadius.circular(AppRadii.base),
                child: Container(
                  padding: const EdgeInsets.all(AppSpacing.md),
                  decoration: BoxDecoration(
                    color: c.isDark ? c.surfaceContainer : c.surface,
                    borderRadius: BorderRadius.circular(AppRadii.base),
                    border: Border.all(color: c.border),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              notificationItems[i].title,
                              style: AppTypography.labelLg
                                  .copyWith(color: c.onSurface),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              notificationItems[i].subtitle,
                              style: AppTypography.bodySm
                                  .copyWith(color: c.onSurfaceVariant),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: AppSpacing.sm),
                      StatusBadge(
                        label: notificationItems[i].badgeLabel,
                        tone: notificationItems[i].tone,
                        compact: true,
                      ),
                    ],
                  ),
                ),
              ),
              if (i < notificationItems.length - 1)
                const SizedBox(height: AppSpacing.sm),
            ],
        ],
      ),
    );
  }

  void _showProfileSheet(BuildContext context) {
    final c = context.bljColors;
    BljBottomSheet.show(
      context: context,
      title: 'Store Manager Profile',
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            padding: const EdgeInsets.all(AppSpacing.lg),
            decoration: BoxDecoration(
              color: c.isDark ? c.surfaceContainer : c.surface,
              borderRadius: BorderRadius.circular(AppRadii.base),
              border: Border.all(color: c.border),
            ),
            child: Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    gradient: AppColors.primaryDiagonalGradient,
                    shape: BoxShape.circle,
                  ),
                  alignment: Alignment.center,
                  child: Text(
                    'RK',
                    style: AppTypography.titleMd.copyWith(
                      color: AppColors.lightOnPrimary,
                    ),
                  ),
                ),
                const SizedBox(width: AppSpacing.md),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Rajesh Kumar',
                        style: AppTypography.titleMd.copyWith(color: c.onSurface),
                      ),
                      Text(
                        'Store Manager • Store #01 (BLJ Retail)',
                        style: AppTypography.bodySm
                            .copyWith(color: c.onSurfaceVariant),
                      ),
                    ],
                  ),
                ),
                const StatusBadge(
                  label: 'Active',
                  tone: BadgeTone.success,
                  compact: true,
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            children: [
              Expanded(
                child: _ProfileStatTile(
                  label: 'Ledger Cycle',
                  value: 'Dec 2026',
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _ProfileStatTile(
                  label: 'Check-in',
                  value: '09:20 AM',
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class HeaderAlertItem {
  const HeaderAlertItem({
    required this.title,
    required this.subtitle,
    required this.badgeLabel,
    required this.tone,
    this.targetTabIndex,
  });

  final String title;
  final String subtitle;
  final String badgeLabel;
  final BadgeTone tone;
  final int? targetTabIndex;
}

class _CircleIconButton extends StatelessWidget {
  const _CircleIconButton({
    required this.tooltip,
    required this.icon,
    required this.onTap,
    this.showDot = false,
  });

  final String tooltip;
  final IconData icon;
  final VoidCallback onTap;
  final bool showDot;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Tooltip(
      message: tooltip,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppRadii.full),
        child: Container(
          width: 36,
          height: 36,
          decoration: BoxDecoration(
            color: c.cardSurface,
            shape: BoxShape.circle,
            border: Border.all(color: c.border, width: 1),
          ),
          child: Stack(
            alignment: Alignment.center,
            children: [
              Icon(icon, size: 18, color: c.onSurface),
              if (showDot)
                Positioned(
                  top: 7,
                  right: 7,
                  child: Container(
                    width: 8,
                    height: 8,
                    decoration: const BoxDecoration(
                      color: AppColors.danger,
                      shape: BoxShape.circle,
                    ),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProfileStatTile extends StatelessWidget {
  const _ProfileStatTile({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Container(
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: c.isDark ? c.surfaceContainer : c.surface,
        borderRadius: BorderRadius.circular(AppRadii.base),
        border: Border.all(color: c.border),
      ),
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
            style: AppTypography.titleMd.tabular.copyWith(color: c.onSurface),
          ),
        ],
      ),
    );
  }
}
