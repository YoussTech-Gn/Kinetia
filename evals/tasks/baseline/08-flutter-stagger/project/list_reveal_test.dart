import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart' show timeDilation;
import 'package:flutter_test/flutter_test.dart';

import 'list_reveal.dart';
import 'stagger_schedule.dart';

double _opacityOf(WidgetTester tester, String text) => tester
    .widget<FadeTransition>(
      find.ancestor(of: find.text(text), matching: find.byType(FadeTransition)),
    )
    .opacity
    .value;

Widget _app({required bool disableAnimations, List<String> titles = const ['a', 'b', 'c']}) {
  // MaterialApp installs its own MediaQuery, so override it below the app.
  return MaterialApp(
    home: Builder(
      builder: (context) => MediaQuery(
        data: MediaQuery.of(context).copyWith(disableAnimations: disableAnimations),
        child: Scaffold(body: ListReveal(titles: titles)),
      ),
    ),
  );
}

void main() {
  group('StaggerSchedule', () {
    test('uses the 30 ms step when it fits the cap', () {
      final s = StaggerSchedule(count: 3);
      expect(s.gap, const Duration(milliseconds: 30));
      expect(s.total, const Duration(milliseconds: 300));
    });

    test('shrinks the gap so total stays within the cap', () {
      final s = StaggerSchedule(count: 40);
      expect(s.total <= const Duration(milliseconds: 500), isTrue);
    });

    test('has no gap for zero or one item', () {
      expect(StaggerSchedule(count: 0).gap, Duration.zero);
      expect(StaggerSchedule(count: 1).gap, Duration.zero);
    });

    test('an item longer than the cap gets no gap', () {
      final s = StaggerSchedule(count: 5, itemDuration: const Duration(milliseconds: 600));
      expect(s.gap, Duration.zero);
    });
  });

  group('ListReveal', () {
    testWidgets('does not touch timeDilation', (tester) async {
      await tester.pumpWidget(_app(disableAnimations: false));
      expect(timeDilation, 1.0);
      await tester.pumpAndSettle();
    });

    testWidgets('fades rows in order and finishes inside the cap', (tester) async {
      await tester.pumpWidget(_app(disableAnimations: false));
      expect(_opacityOf(tester, 'a'), 0);
      await tester.pump(const Duration(milliseconds: 100));
      expect(_opacityOf(tester, 'a'), greaterThan(_opacityOf(tester, 'c')));
      await tester.pump(const Duration(milliseconds: 400));
      expect(_opacityOf(tester, 'c'), 1);
    });

    testWidgets('shows rows at once when animations are disabled', (tester) async {
      await tester.pumpWidget(_app(disableAnimations: true));
      expect(_opacityOf(tester, 'a'), 1);
      expect(_opacityOf(tester, 'c'), 1);
    });

    testWidgets('the section header is not inside a FadeTransition', (tester) async {
      await tester.pumpWidget(_app(disableAnimations: false));
      expect(
        find.ancestor(of: find.text('Section'), matching: find.byType(FadeTransition)),
        findsNothing,
      );
      await tester.pumpAndSettle();
    });
  });
}
