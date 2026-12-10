# Kinetia contract with Provenia and Lumeni

This file fixes who owns what across the three YoussTech skills, the shared motion token names and values, the shared status words, and the shared probe JSON shape. Source plan: [PLAN.md](PLAN.md) sections 4 and 6.

Upstream snapshot read on 2026-12-03 (read only, nothing was pushed):

- Provenia `skills/provenia/SKILL.md`, title "PROVENIA v3.3", branch `Master`, commit `ceeea2e`, section **C2. Motion** (lines 200–215).
- Lumeni `scripts/dom_probe.mjs`, branch `main`, commit `f09cc8f`.

## 1. Ownership

| Question | Owner | Notes |
|---|---|---|
| Visual identity, colour, type, layout, the design system | Provenia | Kinetia never picks these. |
| Whether a product has motion at all, and its personality | Provenia (C2) | Kinetia may still decide that one specific motion should be still. |
| Deciding, specifying, implementing and proving one specific motion (interruption, springs, gestures, reduced motion, RTL direction) | **Kinetia** | If a request asks a motion question, it is Kinetia's. |
| Whole-experience UX or WCAG review | Lumeni | Lumeni may suggest Kinetia for a motion fix. |
| Motion numbers (curves, duration bands) | Provenia publishes, Kinetia follows | Kinetia invents no new numbers. |

Provenia never depends on Kinetia: Provenia stays a single self-contained file. When both are installed, Provenia follows C2 as written and Kinetia can run its "prove" step on the result.

## 2. Shared token names and values

Rule: **Kinetia follows Provenia's published numbers.** Curves are copied verbatim from C2; every duration sits inside a C2 band. Files: [`motion-tokens.css`](../skills/kinetia/assets/motion-tokens.css) (web) and [`motion-tokens.ts`](../skills/kinetia/assets/motion-tokens.ts) (Expo / React Native). `tools/check_repo.mjs` fails if the two files disagree.

| CSS token | TS key | Value | Provenia C2 source (verbatim) |
|---|---|---|---|
| `--motion-ease-out` | `motionEase.out` | `cubic-bezier(0.23, 1, 0.32, 1)` | "candidate curves from the brief are `cubic-bezier(0.23, 1, 0.32, 1)` and `cubic-bezier(0.77, 0, 0.175, 1)`" |
| `--motion-ease-in` | `motionEase.easeIn` | `cubic-bezier(0.42, 0, 1, 1)` | Apple Core Animation `easeIn` (K85 in [RESEARCH_LOG.md](RESEARCH_LOG.md); same curve as Shopify Polaris `motion-ease-in`; Provenia has no equivalent; proposed in [upstream/provenia-ease-in-token.md](upstream/provenia-ease-in-token.md)) |
| `--motion-ease-in-out` | `motionEase.inOut` | `cubic-bezier(0.77, 0, 0.175, 1)` | same line |
| `--motion-duration-press` | `motionDurations.press` | `90ms` | "micro-feedback 80–150 ms" (**pending confirmation, see [DECISIONS.md](DECISIONS.md) D-01**) |
| `--motion-duration-fast` | `motionDurations.fast` | `150ms` | "micro-feedback 80–150 ms" (upper edge) |
| `--motion-duration-base` | `motionDurations.base` | `240ms` | "small transitions 180–260 ms" |
| `--motion-duration-slow` | `motionDurations.slow` | `380ms` | "sheets/screens 300–450 ms" |
| `--motion-stagger-step` | `motionDurations.staggerStep` | `30ms` | "sibling offsets around 30–60 ms" |
| `--motion-stagger-cap` | `motionDurations.staggerCap` | `500ms` | Kinetia budget (a default, not a ban); not a Provenia number |
| `--motion-travel` | n/a | `1`, `0` under `prefers-reduced-motion: reduce` | Kinetia mechanism for C2 "Honor reduced motion … with instant changes or restrained nonmoving feedback" |
| `--motion-dir` | `motionDir` | `1` LTR, `-1` RTL (both `[dir]` rules present) | Kinetia mechanism for C3 RTL mirroring |

Springs (`motionSprings.ui`, `.snappy`, `.expressive`) are Kinetia presets. C2 only requires that a spring states its engine, units and stiffness/damping/mass; the TS file does that.

Not adopted from the original spec: curve `cubic-bezier(0.22, 1, 0.36, 1)` and press `70ms` (outside the 80–150 band).

## 3. Shared status words

| Words | Used by | Meaning |
|---|---|---|
| `VERIFIED` / `PARTIAL` / `NOT_TESTED` | Kinetia (per motion), Provenia C3 (RTL record) | VERIFIED needs a rendered or executed check of that motion; PARTIAL needs at least one executed check; a code read alone is NOT_TESTED. |
| `PASS` / `FAIL` / `SKIPPED` / `NOT_APPLICABLE` | Provenia D1, Kinetia probe `checks[].status` | Result of one executed check. |

## 4. Shared probe JSON shape

`interrupt_probe.mjs` writes JSON that keeps Lumeni `dom_probe.mjs`'s top-level keys so a later Lumeni version can read it without a converter:

```json
{
  "schema_version": "1.0",
  "tool": "kinetia interrupt_probe",
  "version": "<kinetia version>",
  "generatedAt": "<ISO time>",
  "target": "<sanitized url>",
  "limits": ["..."],
  "checks": [{ "id": "reduced-motion", "status": "PASS", "evidence": {} }]
}
```

The plan text lists `{ tool, version, url, checks, limits }`; Lumeni's real output uses `target` (not `url`) plus `schema_version` and `generatedAt`. Kinetia follows the real Lumeni keys (see [DECISIONS.md](DECISIONS.md) D-05). Lumeni reading this file automatically is deferred to v1.1.

## 5. Change rule

A change to any shared number happens in Provenia first, then in Kinetia, with a line in both CHANGELOGs. Until D-01 is confirmed by the maintainer, the press value `90ms` is provisional and the same in all three repos.
