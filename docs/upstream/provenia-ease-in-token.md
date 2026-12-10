# Upstream proposal to Provenia: `--motion-ease-in` token

Target repository: `YoussTech-Gn/Provenia` (read-only here; nothing was pushed or edited in Provenia).
Prepared: 2026-12-10 (Kinetia Day 24, G6).

## Summary

Propose adding a third easing curve to Provenia section **C2. Motion** for elements leaving the screen (exits):

- **CSS token:** `--motion-ease-in`
- **TypeScript / Kotlin / Dart key:** `easeIn` (`in` is a reserved keyword in Kotlin and Dart)
- **Proposed value:** `cubic-bezier(0.68, 0, 0.77, 0)` (derived: point mirror of Provenia's ease-out curve `cubic-bezier(0.23, 1, 0.32, 1)`, K-none)

## Why

1. Kinetia's contextual easing rule (maintainer decision, 2026-12-10) keeps `ease-in` for elements leaving the screen (one duration token shorter than their entrance), while keeping `ease-out` for entrances, settling, press feedback and hover, and `ease-in-out` for on-screen movement.
2. Previously Provenia C2 published only two curves (`cubic-bezier(0.23, 1, 0.32, 1)` and `cubic-bezier(0.77, 0, 0.175, 1)`), leaving exits without a contract token.
3. Under the shared contract ([CONTRACT.md](../CONTRACT.md)), shared motion numbers belong to Provenia first. Kinetia carries `cubic-bezier(0.68, 0, 0.77, 0)` provisionally until Provenia decides; if Provenia adopts a different ease-in curve, Kinetia will follow Provenia's value.

## Derivation (point mirror proof)

Reflecting each control point $(x, y)$ of `cubic-bezier(0.23, 1, 0.32, 1)` through $(0.5, 0.5)$ and reversing control-point order gives:

- $P_1' = (1 - 0.32,\ 1 - 1) = (0.68,\ 0)$
- $P_2' = (1 - 0.23,\ 1 - 1) = (0.77,\ 0)$

For every normalized time $x \in [0, 1]$, `easeIn(x) + easeOut(1 - x) = 1.000000` (see [ease-in-curve-proof.md](../../evals/results/day24/ease-in-curve-proof.md)).

## Caution for review on hardware

Because `cubic-bezier(0.23, 1, 0.32, 1)` has a long asymptotic tail (only 3.4% travel in the second half of duration), its exact mirror `cubic-bezier(0.68, 0, 0.77, 0)` places that flat zone at the start of an exit (only 3.4% travel by $x = 0.5$, and 39.8% of total travel in the last 10% of duration). Real-device exit playback is currently `NOT_TESTED` (no attached device). Provenia may choose either this exact mirror or a gentler accelerate curve (such as Material's `cubic-bezier(0.4, 0, 1, 1)` or `cubic-bezier(0.3, 0, 0.8, 0.15)`) after testing on a phone.
