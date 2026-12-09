import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';

class ListReveal extends StatefulWidget {
  const ListReveal({super.key, required this.titles});
  final List<String> titles;

  @override
  State<ListReveal> createState() => _ListRevealState();
}

class _ListRevealState extends State<ListReveal> with TickerProviderStateMixin {
  final List<AnimationController> _controllers = [];

  @override
  void initState() {
    super.initState();
    timeDilation = 4;
    for (final _ in widget.titles) {
      _controllers.add(AnimationController(vsync: this, duration: const Duration(milliseconds: 400)));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const Text('Section'),
        for (var i = 0; i < widget.titles.length; i++)
          FadeTransition(opacity: _controllers[i], child: Text(widget.titles[i])),
      ],
    );
  }
}
