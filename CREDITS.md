# Credits

## Acknowledgments

Kinetia 2.0 was designed after studying nine open projects and services that each solve one part
of the "AI agents are blind to motion" problem. We built this based on people like:

Taste
- LottieFiles - motion-design-skill (MIT, (c) 2025 LottieFiles): severity tiers, the one-third rules,
  and the rule to offer a file-export tool once.
- Kyle Zantos - design-motion-principles (MIT, (c) 2026 Kyle Zantos): the frequency gate, motion-gap
  analysis and the AI-slop checklist. That project distills the public work of Emil Kowalski,
  Jakub Krehel and Jhey Tompkins, who have not authored or endorsed Kinetia.
- Adrien Thevon - genjutsu (MIT, (c) 2026 Adrien Thevon): the one-sentence intent before code,
  the "Allowed patterns" line, and handling of unattended runs.

Execution
- Chris Banes - skills / compose-animations (Apache-2.0): the "smallest API that expresses the motion
  and its lifecycle" decision pattern for Jetpack Compose.
- Stanislav Chernyshev (MADTeacher) - mad-agents-skills / flutter-animations (MIT, (c) 2026 Stanislav
  Chernyshev): the implicit-to-explicit decision guide and lifecycle constraints for Flutter.
- LottieFiles Creator MCP and Rive (MCP and CLI): tools Kinetia can hand off to. No code or
  documentation is copied; terms belong to their owners.

Eyes
- Henry Castro - agent-artifacts / verify-ui-motion (MIT, (c) 2026 Henry Castro): recording real
  interactions, constant-rate frame differences, contact sheets, and claims that cite frame numbers.
- yschimke - skills / compose-preview (Apache-2.0): deterministic animated previews, hash-gated
  observation and artifact integrity checks.

Craft, gestures and benchmark references (Day 24, D-22)
- Emil Kowalski - skills (MIT, (c) 2026 Emil Kowalski): craft defaults studied as starting values
  (press scale, non-zero enter scale, blur cap, tooltip delay, hover media guard, rubber-band
  resistance, velocity-aware gesture release) and review table framing. Kinetia keeps contextual
  `ease-in` for exits (Apple Core Animation `easeIn`, `cubic-bezier(0.42, 0, 1, 1)`) instead of
  adopting a blanket ease-in ban.
- Paul Bakaus - impeccable (Apache-2.0, Copyright 2025 Paul Bakaus): studied as a benchmark
  reference and for motion review comparisons. Nothing is copied.
- Apple Human Interface Guidelines (Motion and Playing haptics): primary platform guidance on
  optional motion and complementary haptic feedback. Nothing is copied.
- Apple Core Animation (`CAMediaTimingFunctionName.easeIn`): primary timing-function control points
  `cubic-bezier(0.42, 0, 1, 1)` adopted for `--motion-ease-in` (G15). Nothing is copied.

Unless THIRD_PARTY_NOTICES.md lists a file, no text or code from these projects is copied: Kinetia
re-expresses their ideas, and every number is traced to a primary source in
skills/kinetia/references/sources.md. Names are used to credit, not to imply endorsement.
