import 'package:flutter/material.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';

/// Primary elevated card matching Stitch's `saas-shadow` and 1px hairline border.
class BljCard extends StatelessWidget {
  const BljCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(AppSpacing.lg),
    this.radius = AppRadii.xl,
    this.color,
    this.onTap,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color? color;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final decoration = BoxDecoration(
      color: color ?? c.cardSurface,
      borderRadius: BorderRadius.circular(radius),
      border: Border.all(color: c.border, width: 1),
      boxShadow: [
        BoxShadow(
          color: c.cardShadow,
          blurRadius: 20,
          spreadRadius: -4,
          offset: const Offset(0, 4),
        ),
      ],
    );

    if (onTap == null) {
      return Container(
        decoration: decoration,
        padding: padding,
        child: child,
      );
    }

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(radius),
        child: Ink(
          decoration: decoration,
          padding: padding,
          child: child,
        ),
      ),
    );
  }
}

/// Nested tinted tile used inside primary cards (KPI sub-grids, channels, etc.).
class BljSubTile extends StatelessWidget {
  const BljSubTile({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(AppSpacing.md),
    this.radius = AppRadii.base,
    this.bordered = false,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final bool bordered;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: c.isDark ? c.surfaceContainer : c.surface,
        borderRadius: BorderRadius.circular(radius),
        border: bordered ? Border.all(color: c.border, width: 1) : null,
      ),
      child: child,
    );
  }
}
