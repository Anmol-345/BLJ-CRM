/// Formats December 2026 dates to match Stitch UI (`Sun, 27 Dec 2026`, `27 Dec 2026`, `27 Dec`).
abstract final class DateFormatter {
  static const List<String> _weekdays = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
  ];

  static const List<String> _weekdayInitials = [
    'M',
    'T',
    'W',
    'T',
    'F',
    'S',
    'S',
  ];

  static const List<String> _months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];

  static String fullWithWeekday(DateTime date) {
    final wd = _weekdays[date.weekday - 1];
    final m = _months[date.month - 1];
    final d = date.day.toString().padLeft(2, '0');
    return '$wd, $d $m ${date.year}';
  }

  static String medium(DateTime date) {
    final m = _months[date.month - 1];
    final d = date.day.toString().padLeft(2, '0');
    return '$d $m ${date.year}';
  }

  static String shortDayMonth(DateTime date) {
    final m = _months[date.month - 1];
    final d = date.day.toString().padLeft(2, '0');
    return '$d $m';
  }

  static String weekdayInitial(DateTime date) => _weekdayInitials[date.weekday - 1];

  static bool isSameDay(DateTime a, DateTime b) =>
      a.year == b.year && a.month == b.month && a.day == b.day;

  static String isoKey(DateTime date) {
    final m = date.month.toString().padLeft(2, '0');
    final d = date.day.toString().padLeft(2, '0');
    return '${date.year}-$m-$d';
  }
}
