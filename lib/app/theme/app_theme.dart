import 'package:flutter/material.dart';
import 'package:blj_business_manager/app/theme/dark_theme.dart';
import 'package:blj_business_manager/app/theme/light_theme.dart';

abstract final class AppTheme {
  static ThemeData get light => buildLightTheme();
  static ThemeData get dark => buildDarkTheme();
}
