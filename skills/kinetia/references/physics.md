# Physics and budgets

## Pivot

Measure the surface at its final layout size before applying the entrance transform. Use viewport coordinates for both the trigger and surface [K05]. The formula below assumes an axis-aligned, unscaled reference box. A collapsed or already transformed measurement can give the wrong pivot.

Place the transform origin at the point where the triggering control meets the moving surface. If that point in viewport coordinates is `(x, y)` and the surface bounds start at `(left, top)` with dimensions `(width, height)`, use `((x - left) / width * 100%, (y - top) / height * 100%)`. Measure the actual attachment point after placement and flipping; mirror it when the placement mirrors. CSS transform origin percentages refer to the element's bounding box [K01]. Avoid dividing by zero for an unmeasurable surface.

## Springs

For the linear mass-spring-damper model, `ζ = damping / (2 * sqrt(stiffness * mass))`. For a step from rest with `0 < ζ < 1`, peak overshoot is `100 * exp(-π * ζ / sqrt(1 - ζ²))` percent [K02]. These are idealized step-response estimates, not guarantees for gestures with initial velocity, nonlinear behavior or a library's numerical implementation.

| ζ | Estimated overshoot | Meaning |
|---|---|---|
| 0.5 | 16.3% | pronounced bounce |
| 0.7 | 4.6% | expressive |
| 0.8 | 1.5% | restrained |
| 1.0 | 0% | critically damped from rest |

Use the existing presets in [tokens.md](tokens.md); don't mix physical spring parameters with duration-based configuration.

## Stagger

For `n` simultaneous-length items with duration `d` and constant nonnegative start gap `g`, total elapsed time is `d + (n - 1) * g`. For `n > 1`, the project's default budget `B` gives `g <= (B - d) / (n - 1)`. The default `B` is the stagger cap in [tokens.md](tokens.md), not a universal prohibition. If `d > B`, no nonnegative gap meets it; for one item there is no gap. Reduce the number of animated items, group them, or document a reason to exceed the budget.

## Frame intervals

The theoretical interval is `1000 / refresh rate` milliseconds: 60 Hz → 16.67 ms, 90 Hz → 11.11 ms, 120 Hz → 8.33 ms. Browser scheduling and rendering consume part of that interval; it is not an exclusive JavaScript budget [K03]. Measure actual performance on target devices.
