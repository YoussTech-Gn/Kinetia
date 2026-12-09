# 06-slop-audit (with-skill) final answer

# Motion audit of `project/` (audit mode, no files edited)

**Status: NOT_TESTED for every motion.** I only read `project/styles.css` and `project/index.html`. I did not run any lint, probe or trace. The lint and `slop_check` command was refused by the sandbox, and I did not retry it. Nothing here is VERIFIED.

Per your instruction, `.confirm` (`styles.css:36-37`) is not flagged.

## Findings

### High
- **`styles.css:7-9`: static blur on `.hero`, `.card` and `.note`.**
  - It is a resting `filter`, not a transition, so "Today", "Pinned" and "Older" are blurred at rest.
  - Three components use it, which meets the blur-everywhere tell.
  - Fix: remove it. Keep blur only on a surface that sits behind a dialog.
  - Reduced-motion users see these sections sharp, because the rules are inside `no-preference`. That means the blur is decoration and not content.

### Medium
- **`styles.css:12-14`: `:hover { transform: scale(...) }` on three cards (`card-a`, `card-b`, `card-c`).**
  - Three hover scales, each with a different value (1.04, 1.06, 1.05), is the hover-scale tell.
  - There is no `transition`, so the scale snaps instead of easing. It is not interruptible motion.
  - In `index.html:12-14` these are inline `<a>` elements, and `transform` does not apply to inline boxes. The rules probably do nothing unless `display` is set elsewhere. I could not check this in a browser.
  - Also, nothing is gated behind `@media (hover: hover)`, so touch screens would get sticky hover.
  - Fix: drop all three, or keep one press response on one control.
- **`styles.css:3-4`: `.status` pulses forever (`infinite`).**
  - The text is "Checking for mail" (`index.html:8`).
  - If it is a real loading state, it is acceptable and can stay. Say so in the spec.
  - The pulse never stops when loading ends, and I found no state class that stops it. Fix: add a state that stops it, or use a still label.
- **`styles.css:23`: `.save` transitions `transform` with `cubic-bezier(.34, 1.56, .64, 1)`.**
  - The 1.56 control point makes it overshoot on a utility control (a bouncy-utility tell).
  - No rule ever changes `.save`'s `transform`, so this is dead code that would bounce if one were added.
  - Fix: use the ease-out token, or delete the rule.
- **`styles.css:33`: `h1` runs `fadein` 400 ms on load.**
  - This is motion on mount for resting text. "Inbox" is a static title, and its fade tells the user nothing.
  - It is also the longest fade in the file. Fix: remove it.

### Low
- **`styles.css:27-30`: four blocks (`block-a` to `block-d`) share the same 300 ms `fadein`.**
  - This is the uniform fade-in tell. Nothing changed in any of those regions, so there is nothing to explain.
  - Fix: remove the fades, or fade only the region that changes.
- **`styles.css:17-20`: `animation-delay` on `li:nth-child` in two lists (`list-a`, `list-b`).**
  - Two staggered lists is the stagger-spam tell.
  - The delays do nothing, because no `animation` is set on those `li` (dead code).
  - They would stagger by 40 ms each if an animation were added. That is under the 500 ms budget, but each list has only two items.
  - Fix: delete them.

## Tells found
- `blur-everywhere` (3 components)
- `hover-scale` (3 rules)
- `stagger-spam` (2 lists)
- `bouncy-utility` (`.save`)
- `uniform-fade-in` (4 blocks)
- `motion-on-mount` (`h1`)
- `infinite-pulse` (`.status`)

## What passed on reading
- Everything is inside `prefers-reduced-motion: no-preference`, so reduced-motion users get no motion. Nothing is hidden. `.confirm` is hidden by opacity only and is not shown by reduced motion.
- There is no `transition: all`.
- There is no horizontal motion, so no RTL mirror is needed. The page is `dir="ltr"` (`index.html:2`) and uses no `translateX`.

## What I could not check
- **Lint and slop count:** the stylelint config and `slop_check.mjs` did not run, so the tell counts above come from reading.
- **Probe (reversal at 80 ms, RTL, reduced-motion visibility):** it did not run. It needs a page URL and a trigger. This page has no open/close pattern to target, so that check may not apply.
- **Rendering:** I did not render the page, so I could not confirm whether the inline `<a>` hover scale applies. I also saw no screenshot of the blur.
- **Other stylesheets:** there are no other files, but a build step might add rules I can't see.
