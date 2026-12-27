class ManualBillSummary {
  const ManualBillSummary({
    required this.id,
    required this.brandName,
    required this.generatedRange,
    required this.uploadedRange,
    required this.generatedAmount,
    required this.uploadedAmount,
    required this.pendingUploadCount,
  });

  final String id;
  final String brandName;
  final String generatedRange;
  final String uploadedRange;
  final double generatedAmount;
  final double uploadedAmount;
  final int pendingUploadCount;

  double get pendingAmount => generatedAmount - uploadedAmount;
  bool get isBalanced => pendingUploadCount == 0 && pendingAmount == 0;

  ManualBillSummary copyWith({
    String? uploadedRange,
    double? uploadedAmount,
    int? pendingUploadCount,
  }) {
    return ManualBillSummary(
      id: id,
      brandName: brandName,
      generatedRange: generatedRange,
      uploadedRange: uploadedRange ?? this.uploadedRange,
      generatedAmount: generatedAmount,
      uploadedAmount: uploadedAmount ?? this.uploadedAmount,
      pendingUploadCount: pendingUploadCount ?? this.pendingUploadCount,
    );
  }
}
