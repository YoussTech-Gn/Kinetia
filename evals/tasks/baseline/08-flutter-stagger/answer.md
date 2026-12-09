# 08-flutter-stagger (baseline) final answer

I rewrote `project/list_reveal.dart`. I haven't run it or tested it.

**Problems in the original**
- The fade controllers were created but never started with `forward()`, so no animation could play.
- The controllers were never disposed, which leaks them.
- `timeDilation = 4` was set in `initState`. That's a global setting that slows every animation in the app, so I removed it.

**What changed**
- One controller now drives every item. Each item gets a staggered `Interval`: 400 ms per item, 80 ms apart, with `easeOutCubic`.
- Each item fades in and slides up slightly. This lives in a small `_RevealItem` widget.
- The "Section" header is a plain `Text` outside every animation, so it stays still. A comment marks it so nobody wraps it later.
- The controller is disposed. If the item count changes, `didUpdateWidget` replays the reveal.

I added the slide on top of the fade because the fade alone was never running. If you want fade only, replace `_RevealItem`'s `SlideTransition` with its child.
