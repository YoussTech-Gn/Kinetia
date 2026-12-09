import 'dart:math' as math;

import 'package:flutter/material.dart';

// Token values from Kinetia motion tokens (base, staggerStep, staggerCap, ease-out).
const _itemMs = 240;
const _stepMs = 30;
const _capMs = 500;
const _easeOut = Cubic(0.23, 1, 0.32, 1);

class ListReveal extends StatefulWidget {
  const ListReveal({super.key, required this.titles});
  final List<String> titles;

  @override
  State<ListReveal> createState() => _ListRevealState();
}

class _ListRevealState extends State<ListReveal> with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final int _gapMs;
  late final List<Animation<double>> _opacities;
  bool _started = false;

  @override
  void initState() {
    super.initState();
    final count = widget.titles.length;
    // Keep the whole stagger inside the cap, however long the list is.
    _gapMs = count > 1 ? math.min(_stepMs, (_capMs - _itemMs) ~/ (count - 1)) : 0;
    final totalMs = _itemMs + _gapMs * math.max(count - 1, 0);
    _controller = AnimationController(vsync: this, duration: Duration(milliseconds: totalMs));
    _opacities = [
      for (var i = 0; i < count; i++)
        CurvedAnimation(
          parent: _controller,
          curve: Interval((i * _gapMs) / totalMs, (i * _gapMs + _itemMs) / totalMs, curve: _easeOut),
        ),
    ];
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    // Reduced motion: show the rows at once, nothing is hidden.
    if (MediaQuery.disableAnimationsOf(context)) {
      _controller.value = 1;
    } else {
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
    return Column(
      children: [
        // Outside the animation on purpose: the header never moves or fades.
        const Text('Section'),
        for (var i = 0; i < widget.titles.length; i++)
          FadeTransition(opacity: _opacities[i], child: Text(widget.titles[i])),
      ],
    );
  }
}
