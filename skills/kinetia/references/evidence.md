# Evidence ladder

Evidence supports a claim, not a motion in general. Pick the lowest level that can actually observe the claim, then report the status it earns.

| Level | What | Sees | Cannot see |
|---|---|---|---|
| L0 | Reading the code | intent | anything at runtime |
| L1 | Static checks: stylelint, slop lint, analyzers | rule violations in source | runtime behaviour |
| L2 | `scripts/interrupt_probe.mjs` on Chromium | DOM geometry per frame: reversal, reduced motion, RTL | pixels, real devices, compositor jank |
| L3 | Deterministic render: Compose preview, Rive headless screenshot, Lottie filmstrip | states and frames on a virtual clock | real device timing and frame pacing |
| L4 | Real recording analyzed frame by frame (`scripts/analyze_recording.mjs`, see `record.md`) | freeze, stutter, jump, duration on real frames | quality or taste; capture rate limits what is visible; debug builds run slower |

## Claims and levels

| Claim | Lowest level that supports it |
|---|---|
| Tokens used, no `transition: all`, a reduced-motion branch exists | L1 |
| Reversal does not jump, RTL mirrors, reduced motion removes travel (web) | L2 |
| A state looks right at rest or at the final frame | L3 |
| It ran smoothly with no stutter, freeze or jump | L4 |
| It behaves correctly on a real device or emulator | L4 |

A higher level never cancels a failing lower one.

## Status

1. List the checks that ran, with level, result and citation.
2. `VERIFIED` needs every check required for the surface at or above its required level, each `PASS` with a cited measurement, and no `FAIL`.
3. `PARTIAL` means something above L0 passed but the required level did not run, a check was `SKIPPED`, or a `FAIL` is open. List it.
4. `NOT_TESTED` means only L0 ran or nothing citable ran.
5. `UNVALIDATED` is separate: the Intent was not approved by a person. Write it with the evidence status in brackets. It never hides or upgrades the evidence.
6. Always name every check that did not run and why.

## Required level per surface

| Surface | Required for `VERIFIED` |
|---|---|
| Web | L1 and L2 (interrupt, reduced motion, RTL). Add L4 when the claim is about smoothness, stutter or freeze. |
| React Native / Expo | L4 on an emulator or device |
| Jetpack Compose | L4 on an emulator or device; L3 alone is `PARTIAL` |
| Flutter | L4 on an emulator or device; analyzer or widget tests alone are `PARTIAL` |
| Lottie or Rive file | L3 reaches `PARTIAL`; `VERIFIED` needs L4 of the app using it |

## Citations

A cited measurement names a file path, numbers, frame numbers or times. Examples: `record: sheet-open.webm, window 0.41-0.77 s, frames 14-27, still runs: none, jump: none`; `probe: reduced=PASS, reversal=PASS (3 of 3 runs)`. A claim without a citation is `NOT_TESTED`.

## Artifact integrity

Before reading an image or video as evidence, check that the file exists and is not empty, its magic bytes match its extension, and its frame count is what you asked for. Copy tool warnings into the report. A failed integrity check is a `FAIL`.

## Declared holds

A hold declared in `Expect` is a claim the recording must confirm, not a mask. If a pass depended on a hold, the motion stays `PARTIAL` unless the hold names its code location and the analyzer reported `hold_observed`.

## Fixing

Prove a fix by re-running the same repro (same viewport, trigger and tap timing) and comparing the reports. A different repro is not evidence.
