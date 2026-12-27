/// Design system spacing rhythm (4px base) and corner radii.
abstract final class AppSpacing {
  static const double xs = 4;
  static const double sm = 8;
  static const double md = 12;
  static const double lg = 16;
  static const double section = 20;
  static const double xl = 24;
  static const double pageMargin = 16;
  static const double navClearance = 92;
}

abstract final class AppRadii {
  static const double sm = 8;
  static const double base = 12;
  static const double md = 14;
  static const double lg = 18;
  static const double xl = 22;
  static const double full = 9999;
}

abstract final class AppDurations {
  static const Duration stateChange = Duration(milliseconds: 120);
  static const Duration surfaceEnter = Duration(milliseconds: 240);
  static const Duration surfaceExit = Duration(milliseconds: 160);
}
