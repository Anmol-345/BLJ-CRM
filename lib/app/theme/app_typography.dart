import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Typography scale matching `blj_business_manager_design_system.md` using Inter.
abstract final class AppTypography {
  static TextStyle get displayLg => GoogleFonts.inter(
        fontSize: 34,
        fontWeight: FontWeight.w700,
        height: 40 / 34,
        letterSpacing: -0.75,
      );

  static TextStyle get displayLgMobile => GoogleFonts.inter(
        fontSize: 28,
        fontWeight: FontWeight.w700,
        height: 34 / 28,
        letterSpacing: -0.5,
      );

  static TextStyle get headlineLg => GoogleFonts.inter(
        fontSize: 22,
        fontWeight: FontWeight.w700,
        height: 28 / 22,
        letterSpacing: -0.4,
      );

  static TextStyle get headlineMd => GoogleFonts.inter(
        fontSize: 18,
        fontWeight: FontWeight.w600,
        height: 24 / 18,
        letterSpacing: -0.25,
      );

  static TextStyle get titleMd => GoogleFonts.inter(
        fontSize: 15,
        fontWeight: FontWeight.w600,
        height: 20 / 15,
        letterSpacing: -0.1,
      );

  static TextStyle get bodyMd => GoogleFonts.inter(
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 20 / 14,
        letterSpacing: 0,
      );

  static TextStyle get bodySm => GoogleFonts.inter(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 16 / 12,
        letterSpacing: 0.1,
      );

  static TextStyle get labelLg => GoogleFonts.inter(
        fontSize: 13,
        fontWeight: FontWeight.w600,
        height: 18 / 13,
        letterSpacing: 0.1,
      );

  static TextStyle get labelSm => GoogleFonts.inter(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        height: 14 / 12,
        letterSpacing: 0.3,
      );

  static TextTheme buildTextTheme(Color primaryInk, Color secondaryInk) {
    return GoogleFonts.interTextTheme().copyWith(
      displayLarge: displayLg.copyWith(color: primaryInk),
      displayMedium: displayLgMobile.copyWith(color: primaryInk),
      headlineLarge: headlineLg.copyWith(color: primaryInk),
      headlineMedium: headlineMd.copyWith(color: primaryInk),
      titleMedium: titleMd.copyWith(color: primaryInk),
      bodyMedium: bodyMd.copyWith(color: primaryInk),
      bodySmall: bodySm.copyWith(color: secondaryInk),
      labelLarge: labelLg.copyWith(color: primaryInk),
      labelSmall: labelSm.copyWith(color: secondaryInk),
    );
  }
}

extension TabularTextStyle on TextStyle {
  /// Applies `tabular-nums` font feature for aligned financial numbers and counts.
  TextStyle get tabular => copyWith(
        fontFeatures: const [FontFeature.tabularFigures()],
      );
}
