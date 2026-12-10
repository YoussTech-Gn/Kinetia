# Upstream proposal to Provenia: `--motion-ease-in` token

Target repository: `YoussTech-Gn/Provenia` (read-only here; nothing was pushed or edited in Provenia).
Prepared: 2026-12-10 (Kinetia Day 24, G6; updated in G15 after maintainer decision).

## Summary

Propose adding a third easing curve to Provenia section **C2. Motion** for elements leaving the screen permanently (exits):

- **CSS token:** `--motion-ease-in`
- **TypeScript / Kotlin / Dart key:** `easeIn` (`in` is a reserved keyword in Kotlin and Dart)
- **Proposed value:** `cubic-bezier(0.42, 0, 1, 1)` — Apple Core Animation `CAMediaTimingFunctionName.easeIn` (K85 in [RESEARCH_LOG.md](../RESEARCH_LOG.md); identical to Shopify Polaris `motion-ease-in`, and within a few percent of Material Design 2 `accelerate` `(0.4, 0, 1, 1)` and Material Design 3 `standard.accelerate` `(0.3, 0, 1, 1)`)

## Why

1. Kinetia's contextual easing rule (maintainer decision, 2026-12-10) keeps `ease-in` for elements leaving the screen permanently (one duration token shorter than their entrance), while keeping `ease-out` for entrances, settling, press feedback and hover, and `ease-in-out` for on-screen movement and recallable off-screen panels (side panels, drawers).
2. Previously Provenia C2 published only two curves (`cubic-bezier(0.23, 1, 0.32, 1)` and `cubic-bezier(0.77, 0, 0.175, 1)`), leaving permanent exits without a contract token.
3. Primary-source exit-curve research across seven design systems ([EXIT_CURVE_RESEARCH.md](../../evals/results/day24/EXIT_CURVE_RESEARCH.md)) showed that the earlier derived point-mirror candidate `cubic-bezier(0.68, 0, 0.77, 0)` moved only `0.3%` at 25% of duration and `3.4%` at 50%, making short exits look stalled before snapping off-screen. That candidate was withdrawn.
4. On 2026-12-10 the maintainer chose `cubic-bezier(0.42, 0, 1, 1)` to align with Apple Core Animation `easeIn`. It covers `9.3%` at 25%, `31.5%` at 50%, `62.2%` at 75%, and `83.9%` at 90% of duration (see [ease-in-curve-proof.md](../../evals/results/day24/ease-in-curve-proof.md)).
5. Under the shared contract ([CONTRACT.md](../CONTRACT.md)), shared motion numbers belong to Provenia first. Kinetia carries `cubic-bezier(0.42, 0, 1, 1)` until Provenia decides; if Provenia adopts a different ease-in curve, Kinetia will follow Provenia's value.

## Hardware verification status

Real-device exit playback is currently `NOT_TESTED` (no attached device in `adb devices -l` on 2026-12-10). Confirm feel on hardware before finalizing.
