import 'package:flutter/material.dart';

import 'stagger_schedule.dart';

/// Fades the rows in one after another. The section header is static.
class ListReveal extends StatefulWidget {
  const ListReveal({super.key, required this.titles});
  final List<String> titles;

  @override
  State<ListReveal> createState() => _ListRevealState();
}

class _ListRevealState extends State<ListReveal>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller = AnimationController(vsync: this);
  late StaggerSchedule _schedule;
  bool _started = false;

  @override
  void initState() {
    super.initState();
    _schedule = StaggerSchedule(count: widget.titles.length);
    _controller.duration = _schedule.total;
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.value = 1; // rows are simply visible
    } else if (!_started) {
      _started = true;
      _controller.forward();
    }
  }

  @override
  void didUpdateWidget(ListReveal oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.titles.length != widget.titles.length) {
      _schedule = StaggerSchedule(count: widget.titles.length);
      _controller.duration = _schedule.total;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Animation<double> _opacityFor(int index) {
    final interval = _schedule.intervalFor(index);
    // drive() adds no listeners, so rebuilding needs no per-row disposal.
    return _controller.drive(CurveTween(
      curve: Interval(interval.begin, interval.end, curve: Curves.easeOut),
    ));
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const Text('Section'),
        for (var i = 0; i < widget.titles.length; i++)
          FadeTransition(opacity: _opacityFor(i), child: Text(widget.titles[i])),
      ],
    );
  }
}
