import 'package:flutter/material.dart';

import 'motion_tokens.dart';

class ListReveal extends StatefulWidget {
  const ListReveal({super.key, required this.titles});
  final List<String> titles;

  @override
  State<ListReveal> createState() => _ListRevealState();
}

class _ListRevealState extends State<ListReveal> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;

  // Gap between rows, shrunk when needed so the whole reveal fits the stagger cap.
  int get _stepMs {
    final count = widget.titles.length;
    if (count < 2) return 0;
    final fit = (MotionDurations.staggerCap - MotionDurations.base) ~/ (count - 1);
    return fit < MotionDurations.staggerStep ? fit : MotionDurations.staggerStep;
  }

  int get _totalMs => MotionDurations.base + _stepMs * (widget.titles.isEmpty ? 0 : widget.titles.length - 1);

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(vsync: this, duration: Duration(milliseconds: _totalMs))..forward();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Animation<double> _rowOpacity(int index) {
    final start = _stepMs * index / _totalMs;
    final end = (_stepMs * index + MotionDurations.base) / _totalMs;
    return CurvedAnimation(
      parent: _controller,
      curve: Interval(start, end, curve: const Cubic(0.23, 1, 0.32, 1)),
    );
  }

  @override
  Widget build(BuildContext context) {
    // The header is outside the animated rows, so it never moves or fades.
    return Column(
      children: [
        const Text('Section'),
        for (var i = 0; i < widget.titles.length; i++)
          FadeTransition(opacity: _rowOpacity(i), child: Text(widget.titles[i])),
      ],
    );
  }
}
