import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'package:blj_business_manager/app/app_state.dart';
import 'package:blj_business_manager/app/theme/app_colors.dart';
import 'package:blj_business_manager/app/theme/app_typography.dart';
import 'package:blj_business_manager/core/constants/app_spacing.dart';
import 'package:blj_business_manager/core/utils/date_formatter.dart';
import 'package:blj_business_manager/core/widgets/blj_bottom_sheet.dart';
import 'package:blj_business_manager/core/widgets/blj_buttons.dart';
import 'package:blj_business_manager/models/transaction.dart';

class AddTransactionSheet extends StatefulWidget {
  const AddTransactionSheet({
    super.key,
    this.initialType = TransactionType.expense,
  });

  final TransactionType initialType;

  static Future<void> show(
    BuildContext context, {
    TransactionType initialType = TransactionType.expense,
  }) {
    return BljBottomSheet.show<void>(
      context: context,
      title: 'Add Transaction',
      child: AddTransactionSheet(initialType: initialType),
    );
  }

  @override
  State<AddTransactionSheet> createState() => _AddTransactionSheetState();
}

class _AddTransactionSheetState extends State<AddTransactionSheet> {
  final _formKey = GlobalKey<FormState>();
  final _amountController = TextEditingController();
  final _narrationController = TextEditingController();

  late TransactionType _type;
  late String _category;
  String _account = PaymentAccountNames.cashInHand;
  late DateTime _selectedDate;
  bool _submitting = false;

  @override
  void initState() {
    super.initState();
    _type = widget.initialType;
    _category = _type == TransactionType.income
        ? TransactionCategories.miscReceipts
        : TransactionCategories.hospitality;
    _selectedDate = DateTime(2026, 12, 27);
  }

  @override
  void dispose() {
    _amountController.dispose();
    _narrationController.dispose();
    super.dispose();
  }

  Future<void> _pickDate() async {
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate,
      firstDate: DateTime(2026, 12, 1),
      lastDate: DateTime(2026, 12, 31),
    );
    if (picked != null && mounted) {
      setState(() => _selectedDate = picked);
    }
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;
    setState(() => _submitting = true);

    final amount = double.parse(_amountController.text.trim());
    final state = context.read<AppStateController>();
    await state.addTransaction(
      type: _type,
      category: _category,
      amount: amount,
      accountName: _account,
      date: _selectedDate,
      narration: _narrationController.text.trim(),
    );

    if (mounted) {
      Navigator.of(context).pop();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            'Saved ${_type == TransactionType.income ? 'income' : 'expense'} in $_category',
          ),
          behavior: SnackBarBehavior.floating,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;

    return Form(
      key: _formKey,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: _FieldGroup(
                  label: 'Transaction Type',
                  child: DropdownButtonFormField<TransactionType>(
                    initialValue: _type,
                    isExpanded: true,
                    style: AppTypography.bodyMd.copyWith(color: c.onSurface),
                    dropdownColor: c.cardSurface,
                    items: const [
                      DropdownMenuItem(
                        value: TransactionType.expense,
                        child: Text('Expense'),
                      ),
                      DropdownMenuItem(
                        value: TransactionType.income,
                        child: Text('Income'),
                      ),
                    ],
                    onChanged: (v) {
                      if (v == null) return;
                      setState(() {
                        _type = v;
                        if (v == TransactionType.income &&
                            _category == TransactionCategories.hospitality) {
                          _category = TransactionCategories.miscReceipts;
                        }
                      });
                    },
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _FieldGroup(
                  label: 'Amount (₹)',
                  child: TextFormField(
                    controller: _amountController,
                    keyboardType:
                        const TextInputType.numberWithOptions(decimal: true),
                    inputFormatters: [
                      FilteringTextInputFormatter.allow(RegExp(r'^\d*\.?\d{0,2}')),
                    ],
                    style:
                        AppTypography.bodyMd.tabular.copyWith(color: c.onSurface),
                    decoration: const InputDecoration(hintText: '500'),
                    validator: (val) {
                      if (val == null || val.trim().isEmpty) {
                        return 'Enter amount';
                      }
                      final parsed = double.tryParse(val.trim());
                      if (parsed == null || parsed <= 0) {
                        return 'Must be > ₹0';
                      }
                      return null;
                    },
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          _FieldGroup(
            label: 'Category',
            child: DropdownButtonFormField<String>(
              initialValue: _category,
              isExpanded: true,
              style: AppTypography.bodyMd.copyWith(color: c.onSurface),
              dropdownColor: c.cardSurface,
              items: TransactionCategories.allCategories
                  .map(
                    (cat) => DropdownMenuItem(
                      value: cat,
                      child: Text(cat, overflow: TextOverflow.ellipsis),
                    ),
                  )
                  .toList(),
              onChanged: (v) {
                if (v != null) setState(() => _category = v);
              },
            ),
          ),
          const SizedBox(height: AppSpacing.md),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: _FieldGroup(
                  label: 'Payment Method',
                  child: DropdownButtonFormField<String>(
                    initialValue: _account,
                    isExpanded: true,
                    style: AppTypography.bodyMd.copyWith(color: c.onSurface),
                    dropdownColor: c.cardSurface,
                    items: PaymentAccountNames.all
                        .map(
                          (acc) => DropdownMenuItem(
                            value: acc,
                            child: Text(acc, overflow: TextOverflow.ellipsis),
                          ),
                        )
                        .toList(),
                    onChanged: (v) {
                      if (v != null) setState(() => _account = v);
                    },
                  ),
                ),
              ),
              const SizedBox(width: AppSpacing.sm),
              Expanded(
                child: _FieldGroup(
                  label: 'Date',
                  child: InkWell(
                    onTap: _pickDate,
                    borderRadius: BorderRadius.circular(AppRadii.base),
                    child: InputDecorator(
                      decoration: const InputDecoration(),
                      child: Text(
                        DateFormatter.medium(_selectedDate),
                        style: AppTypography.bodyMd.tabular
                            .copyWith(color: c.onSurface),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.md),
          _FieldGroup(
            label: 'Narration',
            child: TextFormField(
              controller: _narrationController,
              textCapitalization: TextCapitalization.sentences,
              style: AppTypography.bodyMd.copyWith(color: c.onSurface),
              decoration: const InputDecoration(
                hintText: 'e.g. Courier dispatch to warehouse',
              ),
              validator: (val) {
                if (val == null || val.trim().isEmpty) {
                  return 'Narration is required';
                }
                return null;
              },
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          BljGradientButton(
            label: _submitting ? 'Saving...' : 'Save Entry',
            onPressed: _submitting ? null : _submit,
          ),
        ],
      ),
    );
  }
}

class _FieldGroup extends StatelessWidget {
  const _FieldGroup({required this.label, required this.child});

  final String label;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final c = context.bljColors;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: AppTypography.labelSm.copyWith(color: c.onSurfaceVariant),
        ),
        const SizedBox(height: AppSpacing.xs),
        child,
      ],
    );
  }
}
