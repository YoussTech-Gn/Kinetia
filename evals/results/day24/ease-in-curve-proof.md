# Ease-in vs ease-out progress table (G15, 2026-12-10)

Curves compared:

- `--motion-ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)` (Provenia C2; entering, settling, press feedback, hover)
- `--motion-ease-in`: `cubic-bezier(0.42, 0, 1, 1)` (Apple Core Animation `easeIn`, K85 in [RESEARCH_LOG.md](../../../docs/RESEARCH_LOG.md), chosen by the maintainer on 2026-12-10; same curve as Shopify Polaris `motion-ease-in`; replaces the withdrawn mirror curve `cubic-bezier(0.68, 0, 0.77, 0)`)

These two curves are **not** point mirrors of each other. Full comparison against seven primary design systems: [EXIT_CURVE_RESEARCH.md](EXIT_CURVE_RESEARCH.md).

## Computed progress table (64-step bisection in Node v26.6.0)

| Elapsed duration | `--motion-ease-out` `(0.23, 1, 0.32, 1)` | `--motion-ease-in` `(0.42, 0, 1, 1)` |
|---|---:|---:|
| `0%` | `0.0%` (`0.0000`) | `0.0%` (`0.0000`) |
| `25%` | `77.5%` (`0.7754`) | `9.3%` (`0.0935`) |
| `50%` | `96.6%` (`0.9660`) | `31.5%` (`0.3154`) |
| `75%` | `99.7%` (`0.9974`) | `62.2%` (`0.6219`) |
| `90%` | `100.0%` (`0.9999`) | `83.9%` (`0.8394`) |
| `100%` | `100.0%` (`1.0000`) | `100.0%` (`1.0000`) |

Final 10% of exit duration (`90% -> 100%`): `16.1%` of total travel (vs `39.8%` on the withdrawn `(0.68, 0, 0.77, 0)` curve).

## Device exit recording

Status: **NOT_TESTED** (reason verified 2026-12-10, Task C: phone `SERIAL_REDACTED` is attached, but no screen in `<DAFTAR_DIR>\daftar-blind2\src` uses `--motion-ease-in` / `easeIn` / Kinetia tokens — `0` grep matches — and Daftar is strictly read-only; proposed a standalone fixture page in Kinetia in [GEMINI_SUGGESTIONS.md](GEMINI_SUGGESTIONS.md) #11 to record exits without touching Daftar). Do not tune the curve without a real-device recording.
