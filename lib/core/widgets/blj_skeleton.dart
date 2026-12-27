import 'package:flutter/material.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/widgets/blj_card.dart';

class SkeletonBox extends StatefulWidget {
  const SkeletonBox({
    super.key,
    required this.height,
    this.width = double.infinity,
    this.radius = AppRadii.sm,
  });

  final double height;
  final double width;
  final double radius;

  @override
  State<SkeletonBox> createState() => _SkeletonBoxState();
}

class _SkeletonBoxState extends State<SkeletonBox>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 950),
  )..repeat(reverse: true);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return FadeTransition(
      opacity: Tween<double>(begin: 0.45, end: 1.0).animate(
        CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
      ),
      child: Container(
        height: widget.height,
        width: widget.width,
        decoration: BoxDecoration(
          color: c.surfaceContainer,
          borderRadius: BorderRadius.circular(widget.radius),
        ),
      ),
    );
  }
}

class DashboardSkeletonView extends StatelessWidget {
  const DashboardSkeletonView({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: BljCard(
                radius: AppRadii.lg,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: const [
                    SkeletonBox(height: 12, width: 76),
                    SizedBox(height: AppSpacing.md),
                    SkeletonBox(height: 24, width: 112),
                    SizedBox(height: AppSpacing.xs),
                    SkeletonBox(height: 12, width: 84),
                  ],
                ),
              ),
            ),
            const SizedBox(width: AppSpacing.md),
            Expanded(
              child: BljCard(
                radius: AppRadii.lg,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: const [
                    SkeletonBox(height: 12, width: 84),
                    SizedBox(height: AppSpacing.md),
                    SkeletonBox(height: 24, width: 96),
                    SizedBox(height: AppSpacing.xs),
                    SkeletonBox(height: 12, width: 72),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: AppSpacing.md),
        BljCard(
          radius: AppRadii.xl,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: const [
              SkeletonBox(height: 16, width: 140),
              SizedBox(height: AppSpacing.md),
              SkeletonBox(height: 132),
            ],
          ),
        ),
      ],
    );
  }
}
