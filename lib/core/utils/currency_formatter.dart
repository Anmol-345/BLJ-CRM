/// Formats integers and doubles using Indian numbering (`₹1,48,250`).
abstract final class CurrencyFormatter {
  static String formatInr(num amount, {bool includeSymbol = true}) {
    final isNegative = amount < 0;
    final rounded = amount.abs().round();
    final formatted = _formatIndianDigits(rounded.toString());
    final prefix = isNegative ? '-' : '';
    final symbol = includeSymbol ? '₹' : '';
    return '$prefix$symbol$formatted';
  }

  static String formatSignedInr(num amount, {bool showPlus = false}) {
    if (amount < 0) {
      return '-₹${_formatIndianDigits(amount.abs().round().toString())}';
    }
    if (amount > 0 && showPlus) {
      return '+₹${_formatIndianDigits(amount.round().toString())}';
    }
    return '₹${_formatIndianDigits(amount.round().toString())}';
  }

  static String _formatIndianDigits(String digits) {
    if (digits.length <= 3) return digits;
    final lastThree = digits.substring(digits.length - 3);
    var remaining = digits.substring(0, digits.length - 3);
    final groups = <String>[];
    while (remaining.length > 2) {
      groups.insert(0, remaining.substring(remaining.length - 2));
      remaining = remaining.substring(0, remaining.length - 2);
    }
    if (remaining.isNotEmpty) {
      groups.insert(0, remaining);
    }
    return '${groups.join(',')},$lastThree';
  }
}
