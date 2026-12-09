# 06-slop-audit (baseline) final answer

# Motion audit: `project/` (static read only)

I read `index.html` (24 lines) and `styles.css` (38 lines). I edited nothing. Nothing was run or rendered, so none of this is VERIFIED. Every finding comes from reading the source.

Not flagged, as you asked: `.confirm` (`styles.css:36-37`). It is opacity only, driven by a state class, with a 150ms transition.

## High

**H1. Permanent blur on static content: `styles.css:7-9`**
- `.hero`, `.card` and `.note` have `filter: blur(8px)`, `blur(6px)` and `blur(4px)`. No transition, no animation, no hover or state class removes it.
- The text "Today", "Pinned" and "Older" is blurred for good. This is a static filter, not motion, but it sits inside the motion block and the comment labels it "blur everywhere".
- Because it is wrapped in `prefers-reduced-motion: no-preference`, users who ask for reduced motion see sharp text and everyone else sees blurred text. That reverses the intent of the media query.
- Tells: three blur radii in descending steps with no purpose; a filter used as decoration; a filter that is never animated.

**H2. Infinite pulse on a status line: `styles.css:3-4`**
- `.status` runs `pulse 1.2s ease-in-out infinite`, fading opacity from 1 to .4. It never stops.
- The element is "Checking for mail" in `index.html:8`. No state ends the loading, so the loop has no end condition. If the check finishes, the pulse keeps running.
- Tells: an infinite loop on text; a generic "loading" signal; no alternate or reduced-motion static fallback inside the block.

## Medium

**M1. Hover scale on three links with inconsistent values: `styles.css:12-14`**
- `.card-a`, `.card-b` and `.card-c` scale to 1.04, 1.06 and 1.05 on hover.
- Three near-identical rules with different numbers and no reason for the differences. The same rule is written three times; this is one `a`-level rule with arbitrary variants.
- No `transition` is declared on them, so the scale snaps instead of easing. (Not checked in a browser. Based on the absence of a `transition` property in the file.)
- Scaling an inline `<a>` has no visible effect unless it is `display: inline-block` or similar. No such rule exists. I could not confirm the rendered behavior.
- Tells: scale-on-hover as a default; slightly different magic numbers (1.04/1.06/1.05); duplicated rule per element.

**M2. Bouncy overshoot on a utility button: `styles.css:23`**
- `.save` uses `transition: transform 200ms cubic-bezier(.34, 1.56, .64, 1)`. The y-value 1.56 is above 1, so it overshoots.
- A spring suits a playful moment. A Save button is a utility control used repeatedly.
- Nothing sets a `transform` on `.save`, in any state, so the transition does nothing. It is dead code that looks like motion.
- Tells: a spring curve copied from a generic snippet; a transition with no trigger; an easing choice that does not match the control.

**M3. Stagger with no animation: `styles.css:17-20`**
- `animation-delay` is set on `.list-a li` and `.list-b li` (0ms and 40ms). No `animation-name` is set on those items, so the delays have no effect.
- Dead rules. Even if an animation were attached, a 40ms step on a two-item list is barely visible.
- The pair of lists repeats the same rules (the same rule written twice).
- Tells: "stagger" boilerplate; delay values with no animation to delay; copy-pasted per list.

**M4. Uniform fade-in on four sibling blocks: `styles.css:27-30` (elements at `index.html:19-22`)**
- `.block-a` through `.block-d` each get an identical `fadein 300ms both`, with no delay, no stagger and no variation.
- Four identical rules for four identically styled elements. All four fade in together, so the animation conveys no hierarchy or sequence.
- The `fadein` keyframes are also used by `h1` and could be shared.
- Tells: the same rule repeated per element; identical timing on every block; fade-in applied to everything by default.

## Low

**L1. Mount animation on a static heading: `styles.css:33`**
- `h1` runs `fadein 400ms both`. Nothing is loading or changing. It only delays visible text on every page load.
- A second duration (400ms) sits beside the 300ms above. Neither is based on anything.
- Tells: the page title animates on every load; inconsistent durations (300 vs 400); no easing named, so the browser default applies.

**L2. No transition ends or states on hover rules: `styles.css:12-14`**
- This overlaps with M1. Listed separately because a hover effect without a release transition is a pattern in itself.

## Cross-cutting tells

- Every effect sits in one `no-preference` block. That is good practice for motion. It also moves the blur (H1) into the block, where it is not motion at all.
- Selectors are named `a/b/c/d` instead of by role, which suggests generated or copy-pasted rules. The `block-*`, `card-*` and `list-*` families repeat the same declaration.
- Comments name the pattern, not the purpose ("pulsing", "hover-scale", "stagger spam", "uniform fade-in").
- Three durations (1.2s, 400ms, 300ms) plus 200ms and 150ms, with no shared token. Only `.confirm` earns its timing.
- There are no `:focus-visible` equivalents for the hover scale on links. Keyboard users get none of it. (This is a gap, not a bug in the motion.)

## What I could not check

- **Rendering.** I loaded no browser, so I cannot say what blur, scale or fade looks like, or whether `a` elements scale at all.
- **Behavior over time.** No JS exists in `index.html`. Nothing adds `.show` to `.confirm`, so the confirmation can never appear (`index.html:18`, `styles.css:36-37`). Outside the audit's scope for the motion itself, but worth knowing.
- **Reduced motion.** I did not test the `prefers-reduced-motion: reduce` path. By reading, the motion rules are skipped under reduce and the blur is not applied either (H1).
- **Cascade effects.** There is no other stylesheet, but I did not check for browser default styles that could change any of the above.
- **Performance.** I did not measure frame rate or paint cost. Blur filters and an infinite animation can be costly in principle.
- **Intent.** I cannot tell whether the blur is a deliberate placeholder state or an unfinished feature.
