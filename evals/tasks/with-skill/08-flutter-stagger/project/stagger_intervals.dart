import 'dart:math' as math;

import 'package:flutter/animation.dart';

import 'motion_tokens.dart';

/// One [Interval] per row, all on a single controller that lasts
/// [MotionDurations.staggerCap]. Each row fades for [MotionDurations.base];
/// the gap between rows is the stagger step, shrunk when needed so the last
/// row still finishes inside the cap.
List<Interval> staggerIntervals(int count) {
  const cap = MotionDurations.staggerCap;
  const itemMs = MotionDurations.base;
  final gapMs = count < 2
      ? 0.0
      : math.min(MotionDurations.staggerStep.toDouble(), (cap - itemMs) / (count - 1));
  final curve = Cubic(
    MotionEase.out[0].toDouble(),
    MotionEase.out[1].toDouble(),
    MotionEase.out[2].toDouble(),
    MotionEase.out[3].toDouble(),
  );
  return [
    for (var i = 0; i < count; i++)
      Interval(i * gapMs / cap, (i * gapMs + itemMs) / cap, curve: curve),
  ];
}
