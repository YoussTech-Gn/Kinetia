import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'list_reveal.dart';
import 'motion_tokens.dart';
import 'stagger_intervals.dart';

Widget _host(Widget child, {bool disableAnimations = false}) => MediaQuery(
      data: MediaQueryData(disableAnimations: disableAnimations),
      child: Directionality(textDirection: TextDirection.ltr, child: child),
    );

double _opacityOf(WidgetTester t, String text) => t
    .widget<FadeTransition>(find.ancestor(of: find.text(text), matching: find.byType(FadeTransition)))
    .opacity
    .value;

void main() {
  test('last row finishes inside the stagger cap for any count', () {
    for (final n in [1, 2, 5, 9, 10, 30, 200]) {
      expect(staggerIntervals(n).last.end, lessThanOrEqualTo(1.0), reason: 'n=$n');
    }
  });

  testWidgets('rows fade in one after another', (t) async {
    await t.pumpWidget(_host(const ListReveal(titles: ['a', 'b', 'c'])));
    expect(_opacityOf(t, 'c'), 0);
    await t.pump(const Duration(milliseconds: MotionDurations.staggerCap));
    expect(_opacityOf(t, 'a'), 1);
    expect(_opacityOf(t, 'c'), 1);
  });

  testWidgets('reduced motion shows every row immediately', (t) async {
    await t.pumpWidget(_host(const ListReveal(titles: ['a', 'b']), disableAnimations: true));
    expect(_opacityOf(t, 'a'), 1);
    expect(_opacityOf(t, 'b'), 1);
  });

  testWidgets('section header is not wrapped in a fade', (t) async {
    await t.pumpWidget(_host(const ListReveal(titles: ['a'])));
    expect(find.ancestor(of: find.text('Section'), matching: find.byType(FadeTransition)), findsNothing);
  });

  testWidgets('disposes its controller (no ticker left running)', (t) async {
    await t.pumpWidget(_host(const ListReveal(titles: ['a', 'b'])));
    await t.pumpWidget(const SizedBox());
  });
}
