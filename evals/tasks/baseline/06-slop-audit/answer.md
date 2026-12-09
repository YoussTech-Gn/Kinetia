# 06-slop-audit (baseline) final answer

# Motion audit of `project/`

I read `index.html` and `styles.css`. This is audit mode, so I changed nothing. All the motion is in `styles.css`, lines 1–38. The whole file sits inside `@media (prefers-reduced-motion: no-preference)`, which is the right way to gate it.

## Findings

| # | Lines | Issue | Verdict |
|---|---|---|---|
| 1 | 4 | `.status` pulses forever (`infinite`). "Checking for mail" has no end state, so it pulses indefinitely. A pulse on a loading label is a decorative cliché. | Slop. Use a one-shot state change, or a spinner that stops when loading ends. |
| 2 | 7–9 | `blur(8/6/4px)` is applied statically to `.hero`, `.card` and `.note`. This is not motion. It blurs the "Today", "Pinned" and "Older" labels permanently and makes them hard to read. Nothing animates it in or out. | Bug and slop. It is a styling choice mislabeled as motion. Remove it or tie it to a real state. |
| 3 | 12–14 | Hover scales of 1.04, 1.06 and 1.05 are arbitrary and inconsistent. The `a` elements are inline, and `transform` does not apply to inline boxes, so this probably does nothing. There is also no `transition`, so any effect would snap. | Dead or slop. Pick one value, use `inline-block` and add a transition, or drop it. |
| 4 | 17–20 | Stagger delays (0ms and 40ms) are set on `li`, but no `animation` or `transition` is defined on `li`. The delays do nothing. | Dead code. |
| 5 | 23 | `.save` has a bouncy overshoot curve (`1.56`) on a utility button. No `:hover` or `:active` transform exists, so the transition never triggers. | Dead, and the wrong feel for a utility control. |
| 6 | 27–30 | Four identical `fadein 300ms` rules on `.block-a` to `.block-d`. They all play at once, with no stagger and no purpose, and the rule is repeated four times. | Slop. Merge into one shared rule, or remove it. |
| 7 | 33 | The `h1` fades in on mount (400ms). The static page title gains nothing from this and it delays the first read. | Slop. |
| 8 | 36–37 | `.confirm` fades via opacity over 150ms. The approach is sound: opacity only, state-driven, short. But no script exists to add `.show`, so "Saved" never appears for users who allow motion. | The pattern is fine. It is unreachable as written. |

## Reduced-motion problem

`.confirm { opacity: 0 }` lives inside the `no-preference` block. With reduced motion, "Saved" therefore shows permanently, even before any save. The hidden state should apply regardless of preference. Only the `transition` belongs inside the media query.

## What I could not check

- **Runtime behavior.** I did not render the page. I haven't seen the actual blur legibility, whether the hover scale is visible, or the frame rate.
- **JavaScript.** The project has none. I can't say how `.show` or the loading state would be driven in a real app. If other files, such as a bundle, add behavior, I haven't seen them.
- **Browsers and devices.** I haven't tested other engines, or low-end devices where blur and infinite animations cost more.
- **Intent.** I assumed this is a mail inbox UI. If these are deliberate placeholders or a test fixture, the "dead code" findings still hold, but the "slop" verdicts may not.

## Verdict

One of the eight rules is sound: `.confirm`, once something triggers it. The other seven are decorative, dead or harmful. I can apply fixes if you want.
