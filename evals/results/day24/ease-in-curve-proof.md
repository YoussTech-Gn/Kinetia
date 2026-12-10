# Ease-out vs ease-in curve mirror proof (G6, 2026-12-10)

Curves compared:

- `--motion-ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)` (Provenia C2)
- `--motion-ease-in`: `cubic-bezier(0.68, 0, 0.77, 0)` (derived: point mirror through `(0.5, 0.5)`, K-none)

## Computed frame table (11 time samples, 60-step bisection in Node v26.6.0)

| Time `x` | `easeOut(x)` | `easeIn(x)` | `easeOut(1 - x)` | `easeIn(x) + easeOut(1 - x)` |
|---|---|---|---|---|
| `0.0` | `0.0000` | `0.0000` | `1.0000` | `1.000000` |
| `0.1` | `0.3981` | `0.0001` | `0.9999` | `1.000000` |
| `0.2` | `0.6819` | `0.0012` | `0.9988` | `1.000000` |
| `0.3` | `0.8430` | `0.0050` | `0.9950` | `1.000000` |
| `0.4` | `0.9252` | `0.0141` | `0.9859` | `1.000000` |
| `0.5` | `0.9660` | `0.0340` | `0.9660` | `1.000000` |
| `0.6` | `0.9859` | `0.0748` | `0.9252` | `1.000000` |
| `0.7` | `0.9950` | `0.1570` | `0.8430` | `1.000000` |
| `0.8` | `0.9988` | `0.3181` | `0.6819` | `1.000000` |
| `0.9` | `0.9999` | `0.6019` | `0.3981` | `1.000000` |
| `1.0` | `1.0000` | `1.0000` | `0.0000` | `1.000000` |

## Plot (`o` = ease-out, `i` = ease-in; horizontal axis = progress `0.00` to `1.00`)

```text
x=0.0 |*                                                 | out=0.000 in=0.000
x=0.1 |i                   o                             | out=0.398 in=0.000
x=0.2 |i                                 o               | out=0.682 in=0.001
x=0.3 |i                                         o       | out=0.843 in=0.005
x=0.4 | i                                            o   | out=0.925 in=0.014
x=0.5 |  i                                             o | out=0.966 in=0.034
x=0.6 |    i                                            o| out=0.986 in=0.075
x=0.7 |        i                                        o| out=0.995 in=0.157
x=0.8 |                i                                o| out=0.999 in=0.318
x=0.9 |                              i                  o| out=1.000 in=0.602
x=1.0 |                                                 *| out=1.000 in=1.000
```

Every sample satisfies `easeIn(x) + easeOut(1 - x) = 1.000000`, proving the two curves are exact point mirrors.

## Device exit recording

Status: **NOT_TESTED** (missing: physical Android/iOS device; `adb devices -l` listed no attached devices on 2026-12-10). Note that the table above shows only 3.4% progress at `x = 0.5` and 39.8% in the last 10% of time (`x = 0.9 -> 1.0`), so on a 150 ms exit the final 40% of motion occurs in 15 ms (~1 frame at 60 Hz); verify how this feels on hardware before finalizing.
