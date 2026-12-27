import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:blj_business_manager/models/transaction.dart';

IconData iconForCategory(String category) {
  return switch (category) {
    TransactionCategories.hospitality => LucideIcons.coffee,
    TransactionCategories.rent => LucideIcons.building2,
    TransactionCategories.printingStationery => LucideIcons.printer,
    TransactionCategories.housekeeping => LucideIcons.sparkles,
    TransactionCategories.electricity => LucideIcons.zap,
    TransactionCategories.repairsMaintenance => LucideIcons.wrench,
    TransactionCategories.conveyance => LucideIcons.truck,
    TransactionCategories.miscExpenses => LucideIcons.receipt,
    TransactionCategories.staffWelfare => LucideIcons.users,
    TransactionCategories.alteration => LucideIcons.scissors,
    TransactionCategories.miscReceipts => LucideIcons.banknote,
    TransactionCategories.billShort => LucideIcons.alertTriangle,
    _ => LucideIcons.receipt,
  };
}
