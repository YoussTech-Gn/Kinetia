import 'dart:math' as math;

/// Timing for a staggered reveal driven by one controller.
///
/// Total elapsed time is `itemDuration + (count - 1) * gap`, and it never
/// exceeds [cap].
class StaggerSchedule {
  StaggerSchedule({
    required this.count,
    this.itemDuration = const Duration(milliseconds: 240),
    this.step = const Duration(milliseconds: 30),
    this.cap = const Duration(milliseconds: 500),
  }) : gap = _gapFor(count, itemDuration, step, cap);

  final int count;
  final Duration itemDuration;
  final Duration step;
  final Duration cap;

  /// Start offset between two neighbouring rows.
  final Duration gap;

  Duration get total =>
      count == 0 ? Duration.zero : itemDuration + gap * (count - 1);

  /// Fraction of the controller's run at which row [index] starts and ends.
  ({double begin, double end}) intervalFor(int index) {
    final totalUs = total.inMicroseconds;
    if (totalUs == 0) return (begin: 0, end: 1);
    final beginUs = (gap * index).inMicroseconds;
    return (
      begin: beginUs / totalUs,
      end: (beginUs + itemDuration.inMicroseconds) / totalUs,
    );
  }

  static Duration _gapFor(int count, Duration item, Duration step, Duration cap) {
    if (count < 2) return Duration.zero;
    final room = (cap - item).inMicroseconds;
    if (room <= 0) return Duration.zero; // one item already fills the budget
    final fit = room ~/ (count - 1);
    return Duration(microseconds: math.min(step.inMicroseconds, fit));
  }
}
