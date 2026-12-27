import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:blj_business_manager/app/app.dart';
import 'package:blj_business_manager/core/utils/currency_formatter.dart';

void main() {
  setUpAll(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  test('CurrencyFormatter formats Indian Rupees accurately', () {
    expect(CurrencyFormatter.formatInr(148250), '₹1,48,250');
    expect(CurrencyFormatter.formatInr(42530), '₹42,530');
    expect(CurrencyFormatter.formatSignedInr(-120), '-₹120');
    expect(CurrencyFormatter.formatSignedInr(1250, showPlus: true), '+₹1,250');
    expect(CurrencyFormatter.formatInr(3642800), '₹36,42,800');
  });

  testWidgets(
    'Renders all 5 screens without overflow at 390x844 and 320x640',
    (tester) async {
      for (final size in const [Size(390, 844), Size(320, 640)]) {
        tester.view.physicalSize = size;
        tester.view.devicePixelRatio = 1.0;
        addTearDown(tester.view.resetPhysicalSize);

        await tester.pumpWidget(BljBusinessManagerApp(key: ValueKey(size)));
        await tester.pumpAndSettle();

        // Dashboard assertions
        expect(find.text('BLJ Business Manager'), findsOneWidget);
        expect(find.text('Good morning, Rajesh'), findsOneWidget);
        expect(find.text('₹1,48,250'), findsWidgets);
        expect(find.text('₹18,450'), findsOneWidget);
        expect(find.text('₹42,530'), findsOneWidget);
        expect(find.text('-₹120'), findsOneWidget);
        expect(find.text('7-day total: ₹8,94,300'), findsOneWidget);

        // Switch chart range to 30 Days
        await tester.ensureVisible(find.text('30 Days'));
        await tester.pumpAndSettle();
        await tester.tap(find.text('30 Days'));
        await tester.pumpAndSettle();
        expect(find.text('30-day total: ₹36,42,800'), findsOneWidget);

        // Navigate to Records
        await tester.tap(find.text('Records'));
        await tester.pumpAndSettle();
        expect(find.text('Daily Sales Summary'), findsOneWidget);
        expect(find.text('Cash Denomination Breakdown'), findsOneWidget);

        // Navigate to Ledger (Transactions)
        await tester.tap(find.text('Ledger'));
        await tester.pumpAndSettle();
        expect(find.text('Add Transaction'), findsOneWidget);
        expect(find.text('BESCOM Dec monthly bill'), findsOneWidget);

        // Navigate to Reconcile
        await tester.tap(find.text('Reconcile'));
        await tester.pumpAndSettle();
        expect(find.text('27 Dec 2026 Audit'), findsOneWidget);
        expect(find.text('Sales Reconciliation'), findsOneWidget);
        expect(find.text('Cash Reconciliation'), findsOneWidget);

        // Navigate to Ops
        await tester.tap(find.text('Ops'));
        await tester.pumpAndSettle();
        expect(find.text('Staff Management'), findsOneWidget);
        expect(find.text('Store Operations'), findsOneWidget);
        expect(find.text('Manual Bills'), findsOneWidget);
      }
    },
  );

  testWidgets(
    'Adding a transaction validates input and updates Dashboard totals',
    (tester) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const BljBusinessManagerApp());
      await tester.pumpAndSettle();

      // Open Add Transaction from Transactions tab
      await tester.tap(find.text('Ledger'));
      await tester.pumpAndSettle();

      await tester.tap(find.text('Add Transaction'));
      await tester.pumpAndSettle();

      // Try invalid empty submit
      await tester.tap(find.text('Save Entry'));
      await tester.pumpAndSettle();
      expect(find.text('Enter amount'), findsOneWidget);
      expect(find.text('Narration is required'), findsOneWidget);

      // Enter valid expense ₹550
      await tester.enterText(find.byType(TextFormField).first, '550');
      await tester.enterText(
        find.byType(TextFormField).last,
        'Courier parcel dispatch',
      );
      await tester.tap(find.text('Save Entry'));
      await tester.pumpAndSettle();

      expect(find.text('Courier parcel dispatch'), findsOneWidget);

      // Verify Dashboard reflects updated Total Expenses (18,450 + 550 = 19,000) & 13 entries
      await tester.tap(find.text('Dashboard'));
      await tester.pumpAndSettle();
      expect(find.text('₹19,000'), findsOneWidget);
      expect(find.text('13 entries'), findsOneWidget);
    },
  );

  testWidgets(
    'Date navigation and cash denomination counter update totals dynamically',
    (tester) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const BljBusinessManagerApp());
      await tester.pumpAndSettle();

      await tester.tap(find.text('Records'));
      await tester.pumpAndSettle();

      // Increase ₹500 denomination by 1 (₹42,530 -> ₹43,030)
      await tester.tap(find.byTooltip('Increase ₹500'));
      await tester.pumpAndSettle();
      expect(find.text('₹43,030'), findsWidgets);

      // Switch to 26 Dec 2026 via day pill '26'
      await tester.tap(find.text('26'));
      await tester.pumpAndSettle();
      expect(find.text('Sat, 26 Dec 2026'), findsOneWidget);
      expect(find.text('₹71,950'), findsOneWidget);
    },
  );

  testWidgets(
    'Transactions search/filter empty state, theme toggle, and Operations actions work',
    (tester) async {
      tester.view.physicalSize = const Size(390, 844);
      tester.view.devicePixelRatio = 1.0;
      addTearDown(tester.view.resetPhysicalSize);

      await tester.pumpWidget(const BljBusinessManagerApp());
      await tester.pumpAndSettle();

      // Toggle dark mode from header
      await tester.tap(find.byTooltip('Switch to dark mode'));
      await tester.pumpAndSettle();
      expect(find.byTooltip('Switch to light mode'), findsOneWidget);

      // Go to Ledger and search for nonexistent string
      await tester.tap(find.text('Ledger'));
      await tester.pumpAndSettle();

      await tester.enterText(find.byType(TextField), 'nonexistent_xyz');
      await tester.pumpAndSettle();
      expect(find.text('No transactions match'), findsOneWidget);

      await tester.tap(find.text('Clear Filters'));
      await tester.pumpAndSettle();
      expect(find.text('BESCOM Dec monthly bill'), findsOneWidget);

      // Filter by Income
      await tester.tap(find.text('Income'));
      await tester.pumpAndSettle();
      expect(find.text('Carry bag & trouser alteration'), findsOneWidget);
      expect(find.text('BESCOM Dec monthly bill'), findsNothing);

      // Go to Ops and mark Killer Manual Bills uploaded
      await tester.tap(find.text('Ops'));
      await tester.pumpAndSettle();
      await tester.ensureVisible(find.text('Mark Uploaded'));
      await tester.pumpAndSettle();
      expect(find.text('1 Pending Upload'), findsOneWidget);
      await tester.tap(find.text('Mark Uploaded'));
      await tester.pumpAndSettle();
      expect(find.text('All Uploaded'), findsNWidgets(2));
    },
  );
}
