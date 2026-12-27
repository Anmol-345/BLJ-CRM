import 'package:flutter/material.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';

class BljGradientButton extends StatelessWidget {
  const BljGradientButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.icon,
    this.radius = AppRadii.base,
    this.padding = const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
  });

  final String label;
  final VoidCallback? onPressed;
  final IconData? icon;
  final double radius;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: onPressed != null ? AppColors.primaryGradient : null,
        color: onPressed == null ? context.bljColors.surfaceContainer : null,
        borderRadius: BorderRadius.circular(radius),
        boxShadow: onPressed != null
            ? const [
                BoxShadow(
                  color: AppColors.ctaGlow,
                  blurRadius: 16,
                  spreadRadius: -4,
                  offset: Offset(0, 6),
                ),
              ]
            : null,
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onPressed,
          borderRadius: BorderRadius.circular(radius),
          child: Padding(
            padding: padding,
            child: Row(
              mainAxisAlignment: MainAxisAlignment.center,
              mainAxisSize: MainAxisSize.min,
              children: [
                if (icon != null) ...[
                  Icon(icon, size: 18, color: AppColors.lightOnPrimary),
                  const SizedBox(width: 8),
                ],
                Text(
                  label,
                  style: AppTypography.labelLg.copyWith(
                    color: AppColors.lightOnPrimary,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class BljFilterChip extends StatelessWidget {
  const BljFilterChip({
    super.key,
    required this.label,
    required this.selected,
    required this.onTap,
    this.padding = const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(AppRadii.full),
        child: AnimatedContainer(
          duration: AppDurations.stateChange,
          curve: Curves.easeOut,
          padding: padding,
          decoration: BoxDecoration(
            gradient: selected ? AppColors.primaryGradient : null,
            color: selected ? null : c.cardSurface,
            borderRadius: BorderRadius.circular(AppRadii.full),
            border: selected ? null : Border.all(color: c.border, width: 1),
          ),
          child: Text(
            label,
            style: AppTypography.labelSm.copyWith(
              color: selected ? AppColors.lightOnPrimary : c.onSurfaceVariant,
            ),
          ),
        ),
      ),
    );
  }
}
