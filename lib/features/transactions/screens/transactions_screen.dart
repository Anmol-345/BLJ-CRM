import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:provider/provider.dart';
import 'package:blj_business_manager/app/app_state.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/utils/currency_formatter.dart';
import 'package:blj_business_manager/core/utils/date_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_buttons.dart';
import 'package:blj_business_manager/core/widgets/blj_card.dart';
import 'package:blj_business_manager/core/widgets/blj_skeleton.dart';
import 'package:blj_business_manager/features/transactions/widgets/add_transaction_sheet.dart';
import 'package:blj_business_manager/features/transactions/widgets/transaction_icon_helper.dart';
import 'package:blj_business_manager/models/transaction.dart';

class TransactionsScreen extends StatefulWidget {
  const TransactionsScreen({super.key});

  @override
  State<TransactionsScreen> createState() => _TransactionsScreenState();
}

class _TransactionsScreenState extends State<TransactionsScreen> {
  final TextEditingController _searchController = TextEditingController();

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppStateController>();
    final c = context.bljColors;

    if (state.isLoading) {
      return const SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          AppSpacing.pageMargin,
          AppSpacing.lg,
          AppSpacing.pageMargin,
          AppSpacing.navClearance,
        ),
        child: DashboardSkeletonView(),
      );
    }

    if (_searchController.text != state.txSearchQuery) {
      _searchController.value = TextEditingValue(
        text: state.txSearchQuery,
        selection: TextSelection.collapsed(offset: state.txSearchQuery.length),
      );
    }

    final filtered = state.filteredTransactions;
    final availableDates = state.allTransactions
        .map((t) => DateTime(t.date.year, t.date.month, t.date.day))
        .toSet()
        .toList()
      ..sort((a, b) => b.compareTo(a));

    return Stack(
      children: [
        SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(
            AppSpacing.pageMargin,
            AppSpacing.lg,
            AppSpacing.pageMargin,
            AppSpacing.navClearance + 56,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Search field
              Container(
                decoration: BoxDecoration(
                  color: c.cardSurface,
                  borderRadius: BorderRadius.circular(AppRadii.base),
                  boxShadow: [
                    BoxShadow(
                      color: c.cardShadow,
                      blurRadius: 20,
                      spreadRadius: -4,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: TextField(
                  controller: _searchController,
                  onChanged: state.setTxSearch,
                  style: AppTypography.bodyMd.copyWith(color: c.onSurface),
                  decoration: InputDecoration(
                    filled: true,
                    fillColor: c.cardSurface,
                    hintText: 'Search narration, category, or account...',
                    hintStyle: AppTypography.bodyMd
                        .copyWith(color: c.onSurfaceVariant),
                    prefixIcon: Icon(
                      LucideIcons.search,
                      size: 18,
                      color: c.onSurfaceVariant,
                    ),
                    suffixIcon: state.txSearchQuery.isNotEmpty
                        ? IconButton(
                            onPressed: () {
                              _searchController.clear();
                              state.setTxSearch('');
                            },
                            icon: Icon(
                              LucideIcons.x,
                              size: 16,
                              color: c.onSurfaceVariant,
                            ),
                          )
                        : null,
                  ),
                ),
              ),
              const SizedBox(height: AppSpacing.md),

              // Type & Date Filters Row
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: AppSpacing.sm,
                runSpacing: AppSpacing.sm,
                children: [
                  Container(
                    padding: const EdgeInsets.all(4),
                    decoration: BoxDecoration(
                      color: c.cardSurface,
                      borderRadius: BorderRadius.circular(AppRadii.full),
                      border: Border.all(color: c.border),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        _TypePill(
                          label: 'All',
                          selected: state.txTypeFilter == TxTypeFilter.all,
                          onTap: () => state.setTxTypeFilter(TxTypeFilter.all),
                        ),
                        _TypePill(
                          label: 'Income',
                          selected: state.txTypeFilter == TxTypeFilter.income,
                          onTap: () =>
                              state.setTxTypeFilter(TxTypeFilter.income),
                        ),
                        _TypePill(
                          label: 'Expense',
                          selected: state.txTypeFilter == TxTypeFilter.expense,
                          onTap: () =>
                              state.setTxTypeFilter(TxTypeFilter.expense),
                        ),
                      ],
                    ),
                  ),
                  _DateFilterDropdown(
                    selectedDate: state.txDateFilter,
                    availableDates: availableDates,
                    onChanged: state.setTxDateFilter,
                  ),
                ],
              ),
              const SizedBox(height: AppSpacing.md),

              // Horizontal Category Filter Chips
              SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: Row(
                  children: [
                    Padding(
                      padding: const EdgeInsets.only(right: AppSpacing.sm),
                      child: BljFilterChip(
                        label: TransactionCategories.all,
                        selected:
                            state.txCategoryFilter == TransactionCategories.all,
                        onTap: () => state
                            .setTxCategoryFilter(TransactionCategories.all),
                      ),
                    ),
                    for (final cat in TransactionCategories.allCategories)
                      Padding(
                        padding: const EdgeInsets.only(right: AppSpacing.sm),
                        child: BljFilterChip(
                          label: cat,
                          selected: state.txCategoryFilter == cat,
                          onTap: () => state.setTxCategoryFilter(cat),
                        ),
                      ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.lg),

              // List or Empty State
              if (filtered.isEmpty)
                BljCard(
                  radius: AppRadii.xl,
                  padding: const EdgeInsets.all(AppSpacing.xl),
                  child: Column(
                    children: [
                      Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color: c.primaryContainer,
                          shape: BoxShape.circle,
                        ),
                        alignment: Alignment.center,
                        child: Icon(
                          LucideIcons.receiptText,
                          size: 22,
                          color: c.primary,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.md),
                      Text(
                        'No transactions match',
                        style: AppTypography.titleMd.copyWith(color: c.onSurface),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Try clearing your search or category filter.',
                        style: AppTypography.bodySm
                            .copyWith(color: c.onSurfaceVariant),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: AppSpacing.md),
                      InkWell(
                        onTap: () {
                          _searchController.clear();
                          state.clearTxFilters();
                        },
                        borderRadius: BorderRadius.circular(AppRadii.base),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: AppSpacing.lg,
                            vertical: AppSpacing.sm,
                          ),
                          decoration: BoxDecoration(
                            color: c.surfaceContainer,
                            borderRadius: BorderRadius.circular(AppRadii.base),
                          ),
                          child: Text(
                            'Clear Filters',
                            style: AppTypography.labelLg
                                .copyWith(color: c.onSurface),
                          ),
                        ),
                      ),
                    ],
                  ),
                )
              else
                Column(
                  children: [
                    for (var i = 0; i < filtered.length; i++) ...[
                      _TransactionCard(entry: filtered[i]),
                      if (i < filtered.length - 1)
                        const SizedBox(height: AppSpacing.sm),
                    ],
                  ],
                ),
            ],
          ),
        ),

        // Floating Action Button above bottom nav
        Positioned(
          right: AppSpacing.lg,
          bottom: AppSpacing.lg,
          child: BljGradientButton(
            label: 'Add Transaction',
            icon: LucideIcons.plus,
            radius: AppRadii.full,
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 13),
            onPressed: () => AddTransactionSheet.show(context),
          ),
        ),
      ],
    );
  }
}

class _TypePill extends StatelessWidget {
  const _TypePill({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: AppDurations.stateChange,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 5),
        decoration: BoxDecoration(
          gradient: selected ? AppColors.primaryGradient : null,
          borderRadius: BorderRadius.circular(AppRadii.full),
        ),
        child: Text(
          label,
          style: AppTypography.labelSm.copyWith(
            color: selected ? AppColors.lightOnPrimary : c.onSurfaceVariant,
          ),
        ),
      ),
    );
  }
}

class _DateFilterDropdown extends StatelessWidget {
  const _DateFilterDropdown({
    required this.selectedDate,
    required this.availableDates,
    required this.onChanged,
  });

  final DateTime? selectedDate;
  final List<DateTime> availableDates;
  final ValueChanged<DateTime?> onChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
      decoration: BoxDecoration(
        color: c.cardSurface,
        borderRadius: BorderRadius.circular(AppRadii.full),
        border: Border.all(color: c.border),
      ),
      child: DropdownButtonHideUnderline(
        child: DropdownButton<String>(
          value: selectedDate == null ? 'all' : DateFormatter.isoKey(selectedDate!),
          isDense: true,
          dropdownColor: c.cardSurface,
          style: AppTypography.labelSm.tabular.copyWith(color: c.onSurface),
          icon: Icon(
            LucideIcons.chevronDown,
            size: 14,
            color: c.onSurfaceVariant,
          ),
          items: [
            const DropdownMenuItem(
              value: 'all',
              child: Text('Dec 2026 (All)'),
            ),
            ...availableDates.map(
              (d) => DropdownMenuItem(
                value: DateFormatter.isoKey(d),
                child: Text(DateFormatter.medium(d)),
              ),
            ),
          ],
          onChanged: (val) {
            if (val == null || val == 'all') {
              onChanged(null);
            } else {
              final parts = val.split('-');
              onChanged(
                DateTime(
                  int.parse(parts[0]),
                  int.parse(parts[1]),
                  int.parse(parts[2]),
                ),
              );
            }
          },
        ),
      ),
    );
  }
}

class _TransactionCard extends StatelessWidget {
  const _TransactionCard({required this.entry});

  final TransactionEntry entry;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final isIncome = entry.type == TransactionType.income;
    final bgColor = isIncome ? AppColors.successTint : c.primaryContainer;
    final fgColor = isIncome ? AppColors.successInk : c.onPrimaryContainer;
    final amountColor = isIncome ? c.successText : c.dangerText;
    final prefix = isIncome ? '+' : '-';

    return BljCard(
      radius: AppRadii.lg,
      padding: const EdgeInsets.all(AppSpacing.md),
      child: Row(
        children: [
          Container(
            width: 40,
            height: 40,
            decoration: BoxDecoration(
              color: bgColor,
              borderRadius: BorderRadius.circular(AppRadii.md),
            ),
            alignment: Alignment.center,
            child: Icon(iconForCategory(entry.category), size: 18, color: fgColor),
          ),
          const SizedBox(width: AppSpacing.md),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  entry.category,
                  style: AppTypography.labelLg.copyWith(color: c.onSurface),
                ),
                Text(
                  entry.narration,
                  style:
                      AppTypography.bodySm.copyWith(color: c.onSurfaceVariant),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
                const SizedBox(height: 2),
                Text(
                  '${DateFormatter.medium(entry.date)} • ${entry.accountName}',
                  style: AppTypography.bodySm.tabular
                      .copyWith(color: c.onSurfaceVariant),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.sm),
          Text(
            '$prefix${CurrencyFormatter.formatInr(entry.amount)}',
            style: AppTypography.titleMd.tabular.copyWith(color: amountColor),
          ),
        ],
      ),
    );
  }
}
