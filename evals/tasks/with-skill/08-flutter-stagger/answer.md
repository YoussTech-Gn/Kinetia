# 08-flutter-stagger (with-skill) final answer

I fixed the reveal in `project/list_reveal.dart`, but I haven't run it. There's no Flutter project or test setup here, so the result is unverified (L0, read only).

**What was wrong**
- **HIGH, line 18:** `timeDilation = 4` is a global debug setting. It slowed every animation in the app 4×, not just this list.
- **HIGH, lines 19-21:** the controllers were created but never started, so every row stayed at opacity 0 and never appeared.
- **MEDIUM, line 13:** the 400 ms controllers were never disposed, which leaks them.
- **MEDIUM:** there was no stagger and no easing, and the durations weren't taken from the shared tokens.

**The header**
The `Section` header was already outside the animated rows. It is still a plain `const Text`, so it never moves or fades.

**What changed**
- **One controller:** it replaces the per-row controllers, starts on mount and is disposed.
- **Staggered fade:** rows fade in one after another, 240 ms each (`MotionDurations.base`), with the shared ease-out curve.
- **Stagger gap:** 30 ms between rows, shrunk for long lists so the whole reveal stays within 500 ms.
- **Tokens:** I added `project/motion_tokens.dart` with the duration tokens. The copy from the skill folder was blocked, so I wrote it by hand.

```text
Motion: list row reveal        Decision: animate
Intent: rows fade in one after another so the list reads top to bottom while the header stays put; quick and quiet.   Allowed: stagger
Profile: restraint   Trigger: mount   Frequency: rare
From → To: opacity 0 → 1   Pivot: none
Timing: base (240 ms) + out ease; gap 30 ms, capped so the total is ≤ 500 ms
Expect: 240 ms per row; holds: none
Interrupt: no input mid-way; dispose stops the controller
Reduced: fade only, no travel, so reduced motion needs no extra path   Direction: no horizontal motion, so nothing to mirror in RTL
Evidence: L0 read only
Verified: UNVALIDATED (evidence: not run, no Flutter project here)
```

**Not covered**
- If `titles` changes length after mount, the total duration stays as computed at first build. I left that alone because nothing asked for it.
- I didn't check how the list behaves under system reduce-motion settings beyond the fade-only design.
