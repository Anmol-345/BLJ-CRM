import 'package:flutter/material.dart';

/// Canonical color palette from `blj_business_manager_design_system.md`.
abstract final class AppColors {
  // Brand Accents
  static const Color primaryPurple = Color(0xFF8975D5);
  static const Color secondaryLavender = Color(0xFFB8A8F0);
  static const Color primary10 = Color(0xFF1E0060);
  static const Color primary30 = Color(0xFF4B3693);
  static const Color primary40 = Color(0xFF634FAC);
  static const Color primary90 = Color(0xFFE7DEFF);
  static const Color primary95 = Color(0xFFF5EEFF);

  // Semantic Status
  static const Color success = Color(0xFF37B78A);
  static const Color successTint = Color(0xFFE6F8F1);
  static const Color successInk = Color(0xFF005139);

  static const Color warning = Color(0xFFF0A65B);
  static const Color warningTint = Color(0xFFFFF3E6);
  static const Color warningInk = Color(0xFF6A3B00);

  static const Color danger = Color(0xFFE87986);
  static const Color dangerTint = Color(0xFFFFECEF);
  static const Color dangerInk = Color(0xFF7F2736);

  // Light Mode Surfaces & Ink
  static const Color lightPrimary = Color(0xFF634FAC);
  static const Color lightOnPrimary = Color(0xFFFFFFFF);
  static const Color lightPrimaryContainer = Color(0xFFF5EEFF);
  static const Color lightOnPrimaryContainer = Color(0xFF341C7B);
  static const Color lightSurface = Color(0xFFF8F8FC);
  static const Color lightCardSurface = Color(0xFFFFFFFF);
  static const Color lightSurfaceContainer = Color(0xFFF1EFF8);
  static const Color lightOnSurface = Color(0xFF1C1A25);
  static const Color lightOnSurfaceVariant = Color(0xFF605C69);
  static const Color lightBorder = Color(0xFFEEEAF5);
  static const Color lightOutline = Color(0xFF938E9D);

  // Dark Mode Surfaces & Ink
  static const Color darkPrimary = Color(0xFFB8A8F0);
  static const Color darkOnPrimary = Color(0xFF1E0060);
  static const Color darkPrimaryContainer = Color(0xFF341C7B);
  static const Color darkOnPrimaryContainer = Color(0xFFE7DEFF);
  static const Color darkSurface = Color(0xFF121118);
  static const Color darkCardSurface = Color(0xFF1A1824);
  static const Color darkSurfaceContainer = Color(0xFF22202E);
  static const Color darkOnSurface = Color(0xFFF2EFFA);
  static const Color darkOnSurfaceVariant = Color(0xFFB4AFC4);
  static const Color darkBorder = Color(0xFF2E2B3E);
  static const Color darkOutline = Color(0xFF797583);

  // Elevation Shadow Tints
  static const Color ambientShadowLight = Color(0x148975D5); // 8% opacity
  static const Color ambientShadowDark = Color(0x33000000);
  static const Color ctaGlow = Color(0x52634FAC); // 32% opacity

  static const LinearGradient primaryGradient = LinearGradient(
    begin: Alignment.centerLeft,
    end: Alignment.centerRight,
    colors: [lightPrimary, primary30],
  );

  static const LinearGradient primaryDiagonalGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [lightPrimary, primary30],
  );

  static const LinearGradient barPrimaryGradient = LinearGradient(
    begin: Alignment.bottomCenter,
    end: Alignment.topCenter,
    colors: [lightPrimary, primaryPurple],
  );
}

/// Adaptive theme extension providing exact light/dark surface and semantic tokens.
@immutable
class BljColors extends ThemeExtension<BljColors> {
  const BljColors({
    required this.isDark,
    required this.primary,
    required this.onPrimary,
    required this.primaryContainer,
    required this.onPrimaryContainer,
    required this.surface,
    required this.cardSurface,
    required this.surfaceContainer,
    required this.onSurface,
    required this.onSurfaceVariant,
    required this.border,
    required this.outline,
    required this.successText,
    required this.warningText,
    required this.dangerText,
    required this.cardShadow,
  });

  final bool isDark;
  final Color primary;
  final Color onPrimary;
  final Color primaryContainer;
  final Color onPrimaryContainer;
  final Color surface;
  final Color cardSurface;
  final Color surfaceContainer;
  final Color onSurface;
  final Color onSurfaceVariant;
  final Color border;
  final Color outline;
  final Color successText;
  final Color warningText;
  final Color dangerText;
  final Color cardShadow;

  static const BljColors light = BljColors(
    isDark: false,
    primary: AppColors.lightPrimary,
    onPrimary: AppColors.lightOnPrimary,
    primaryContainer: AppColors.lightPrimaryContainer,
    onPrimaryContainer: AppColors.lightOnPrimaryContainer,
    surface: AppColors.lightSurface,
    cardSurface: AppColors.lightCardSurface,
    surfaceContainer: AppColors.lightSurfaceContainer,
    onSurface: AppColors.lightOnSurface,
    onSurfaceVariant: AppColors.lightOnSurfaceVariant,
    border: AppColors.lightBorder,
    outline: AppColors.lightOutline,
    successText: AppColors.successInk,
    warningText: AppColors.warningInk,
    dangerText: AppColors.dangerInk,
    cardShadow: AppColors.ambientShadowLight,
  );

  static const BljColors dark = BljColors(
    isDark: true,
    primary: AppColors.darkPrimary,
    onPrimary: AppColors.darkOnPrimary,
    primaryContainer: AppColors.darkPrimaryContainer,
    onPrimaryContainer: AppColors.darkOnPrimaryContainer,
    surface: AppColors.darkSurface,
    cardSurface: AppColors.darkCardSurface,
    surfaceContainer: AppColors.darkSurfaceContainer,
    onSurface: AppColors.darkOnSurface,
    onSurfaceVariant: AppColors.darkOnSurfaceVariant,
    border: AppColors.darkBorder,
    outline: AppColors.darkOutline,
    successText: AppColors.success,
    warningText: AppColors.warning,
    dangerText: AppColors.danger,
    cardShadow: AppColors.ambientShadowDark,
  );

  @override
  BljColors copyWith({
    bool? isDark,
    Color? primary,
    Color? onPrimary,
    Color? primaryContainer,
    Color? onPrimaryContainer,
    Color? surface,
    Color? cardSurface,
    Color? surfaceContainer,
    Color? onSurface,
    Color? onSurfaceVariant,
    Color? border,
    Color? outline,
    Color? successText,
    Color? warningText,
    Color? dangerText,
    Color? cardShadow,
  }) {
    return BljColors(
      isDark: isDark ?? this.isDark,
      primary: primary ?? this.primary,
      onPrimary: onPrimary ?? this.onPrimary,
      primaryContainer: primaryContainer ?? this.primaryContainer,
      onPrimaryContainer: onPrimaryContainer ?? this.onPrimaryContainer,
      surface: surface ?? this.surface,
      cardSurface: cardSurface ?? this.cardSurface,
      surfaceContainer: surfaceContainer ?? this.surfaceContainer,
      onSurface: onSurface ?? this.onSurface,
      onSurfaceVariant: onSurfaceVariant ?? this.onSurfaceVariant,
      border: border ?? this.border,
      outline: outline ?? this.outline,
      successText: successText ?? this.successText,
      warningText: warningText ?? this.warningText,
      dangerText: dangerText ?? this.dangerText,
      cardShadow: cardShadow ?? this.cardShadow,
    );
  }

  @override
  BljColors lerp(covariant ThemeExtension<BljColors>? other, double t) {
    if (other is! BljColors) return this;
    return BljColors(
      isDark: t < 0.5 ? isDark : other.isDark,
      primary: Color.lerp(primary, other.primary, t)!,
      onPrimary: Color.lerp(onPrimary, other.onPrimary, t)!,
      primaryContainer: Color.lerp(primaryContainer, other.primaryContainer, t)!,
      onPrimaryContainer:
          Color.lerp(onPrimaryContainer, other.onPrimaryContainer, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      cardSurface: Color.lerp(cardSurface, other.cardSurface, t)!,
      surfaceContainer: Color.lerp(surfaceContainer, other.surfaceContainer, t)!,
      onSurface: Color.lerp(onSurface, other.onSurface, t)!,
      onSurfaceVariant: Color.lerp(onSurfaceVariant, other.onSurfaceVariant, t)!,
      border: Color.lerp(border, other.border, t)!,
      outline: Color.lerp(outline, other.outline, t)!,
      successText: Color.lerp(successText, other.successText, t)!,
      warningText: Color.lerp(warningText, other.warningText, t)!,
      dangerText: Color.lerp(dangerText, other.dangerText, t)!,
      cardShadow: Color.lerp(cardShadow, other.cardShadow, t)!,
    );
  }
}

extension BljThemeContext on BuildContext {
  BljColors get bljColors => Theme.of(this).extension<BljColors>() ?? BljColors.light;
}
