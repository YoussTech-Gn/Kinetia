import 'package:flutter/material.dart';

class ListReveal extends StatefulWidget {
  const ListReveal({super.key, required this.titles});
  final List<String> titles;

  @override
  State<ListReveal> createState() => _ListRevealState();
}

class _ListRevealState extends State<ListReveal> with SingleTickerProviderStateMixin {
  static const _itemDuration = Duration(milliseconds: 400);
  static const _stagger = Duration(milliseconds: 80);

  late final AnimationController _controller;

  Duration get _totalDuration => _itemDuration + _stagger * (widget.titles.length - 1).clamp(0, 1 << 20);

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(vsync: this, duration: _totalDuration)..forward();
  }

  @override
  void didUpdateWidget(ListReveal oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.titles.length != widget.titles.length) {
      _controller.duration = _totalDuration;
      _controller.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Animation<double> _progressFor(int index) {
    final total = _totalDuration.inMilliseconds;
    final start = (_stagger * index).inMilliseconds / total;
    final end = (_stagger * index + _itemDuration).inMilliseconds / total;
    return CurvedAnimation(parent: _controller, curve: Interval(start, end, curve: Curves.easeOutCubic));
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        // Outside any animation: the header never moves.
        const Text('Section'),
        for (var i = 0; i < widget.titles.length; i++) _RevealItem(progress: _progressFor(i), title: widget.titles[i]),
      ],
    );
  }
}

class _RevealItem extends StatelessWidget {
  const _RevealItem({required this.progress, required this.title});
  final Animation<double> progress;
  final String title;

  @override
  Widget build(BuildContext context) {
    return FadeTransition(
      opacity: progress,
      child: SlideTransition(
        position: Tween(begin: const Offset(0, 0.3), end: Offset.zero).animate(progress),
        child: Text(title),
      ),
    );
  }
}
