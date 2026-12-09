import 'package:flutter/material.dart';

import 'motion_tokens.dart';
import 'stagger_intervals.dart';

class ListReveal extends StatefulWidget {
  const ListReveal({super.key, required this.titles});
  final List<String> titles;

  @override
  State<ListReveal> createState() => _ListRevealState();
}

class _ListRevealState extends State<ListReveal> with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: MotionDurations.staggerCap),
  );
  bool _started = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      // Reduced motion: show every row now, no fade.
      _controller.value = 1;
    } else if (!_started) {
      _started = true;
      _controller.forward();
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final intervals = staggerIntervals(widget.titles.length);
    return Column(
      children: [
        // The header is outside the stagger on purpose: it never animates.
        const Text('Section'),
        for (var i = 0; i < widget.titles.length; i++)
          FadeTransition(
            opacity: _controller.drive(CurveTween(curve: intervals[i])),
            child: Text(widget.titles[i]),
          ),
      ],
    );
  }
}
