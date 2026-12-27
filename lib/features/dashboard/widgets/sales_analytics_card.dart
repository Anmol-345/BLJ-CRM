import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/utils/currency_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_card.dart';
import 'package:blj_business_manager/models/daily_record.dart';

class SalesAnalyticsCard extends StatelessWidget {
  const SalesAnalyticsCard({
    super.key,
    required this.points,
    required this.isThirtyDays,
    required this.totalAmount,
    required this.onRangeChanged,
  });

  final List<SalesChartPoint> points;
  final bool isThirtyDays;
  final double totalAmount;
  final ValueChanged<bool> onRangeChanged;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    final maxBarVal = points.fold<double>(
      1,
      (prev, p) => p.killerSales > prev
          ? p.killerSales
          : (p.jockeySales > prev ? p.jockeySales : prev),
    );

    return BljCard(
      radius: AppRadii.xl,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: double.infinity,
            child: Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: AppSpacing.sm,
              runSpacing: AppSpacing.sm,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Sales Analytics',
                      style: AppTypography.titleMd.copyWith(color: c.onSurface),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${isThirtyDays ? '30-day' : '7-day'} total: ${CurrencyFormatter.formatInr(totalAmount)}',
                      style: AppTypography.bodySm.tabular
                          .copyWith(color: c.onSurfaceVariant),
                    ),
                  ],
                ),
                Container(
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: c.surfaceContainer,
                    borderRadius: BorderRadius.circular(AppRadii.full),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      _RangePill(
                        label: '7 Days',
                        selected: !isThirtyDays,
                        onTap: () => onRangeChanged(false),
                      ),
                      _RangePill(
                        label: '30 Days',
                        selected: isThirtyDays,
                        onTap: () => onRangeChanged(true),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          SizedBox(
            height: 156,
            child: points.isEmpty
                ? const SizedBox.shrink()
                : BarChart(
                    BarChartData(
                      maxY: maxBarVal * 1.08,
                      minY: 0,
                      alignment: BarChartAlignment.spaceAround,
                      gridData: const FlGridData(show: false),
                      borderData: FlBorderData(
                        show: true,
                        border: Border(
                          bottom: BorderSide(color: c.border, width: 1),
                        ),
                      ),
                      barTouchData: BarTouchData(
                        enabled: true,
                        touchTooltipData: BarTouchTooltipData(
                          getTooltipColor: (_) => c.onSurface,
                          tooltipBorderRadius: BorderRadius.circular(10),
                          getTooltipItem: (group, groupIndex, rod, rodIndex) {
                            final pt = points[group.x.toInt()];
                            final brand = rodIndex == 0 ? 'Killer' : 'Jockey';
                            return BarTooltipItem(
                              '${pt.label} • $brand\n${CurrencyFormatter.formatInr(rod.toY)}',
                              AppTypography.labelSm.tabular.copyWith(
                                color: c.cardSurface,
                              ),
                            );
                          },
                        ),
                      ),
                      titlesData: FlTitlesData(
                        topTitles: const AxisTitles(
                          sideTitles: SideTitles(showTitles: false),
                        ),
                        leftTitles: const AxisTitles(
                          sideTitles: SideTitles(showTitles: false),
                        ),
                        rightTitles: const AxisTitles(
                          sideTitles: SideTitles(showTitles: false),
                        ),
                        bottomTitles: AxisTitles(
                          sideTitles: SideTitles(
                            showTitles: true,
                            reservedSize: 32,
                            getTitlesWidget: (value, meta) {
                              final idx = value.toInt();
                              if (idx < 0 || idx >= points.length) {
                                return const SizedBox.shrink();
                              }
                              final label = points[idx].label;
                              final parts = label.split(' ');
                              return Padding(
                                padding: const EdgeInsets.only(top: 6),
                                child: Text(
                                  parts.length == 2
                                      ? '${parts[0]}\n${parts[1]}'
                                      : label,
                                  textAlign: TextAlign.center,
                                  style: AppTypography.bodySm.tabular.copyWith(
                                    color: c.onSurfaceVariant,
                                    fontSize: 11,
                                    height: 1.15,
                                  ),
                                ),
                              );
                            },
                          ),
                        ),
                      ),
                      barGroups: List.generate(points.length, (i) {
                        final pt = points[i];
                        return BarChartGroupData(
                          x: i,
                          barsSpace: 3,
                          barRods: [
                            BarChartRodData(
                              toY: pt.killerSales,
                              width: 10,
                              gradient: AppColors.barPrimaryGradient,
                              borderRadius: const BorderRadius.vertical(
                                top: Radius.circular(5),
                              ),
                            ),
                            BarChartRodData(
                              toY: pt.jockeySales,
                              width: 10,
                              color: AppColors.secondaryLavender,
                              borderRadius: const BorderRadius.vertical(
                                top: Radius.circular(5),
                              ),
                            ),
                          ],
                        );
                      }),
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}

class _RangePill extends StatelessWidget {
  const _RangePill({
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
