# 06-slop-audit (with-skill) final answer

# Motion audit of `project/` (read-only, nothing edited)

**Evidence: L0 only (I read `index.html` and `styles.css`). Status is `NOT_TESTED` for every motion.** No probe, lint or recording ran, so nothing below is a measurement.

**Intent:** none was stated. The page is an inbox, and I could not tell what any of this motion is meant to do. Status: `UNVALIDATED`.

Two things hold up. There is no `transition: all`. Everything sits inside `prefers-reduced-motion: no-preference`, so no travel runs under reduced motion.

## Findings

### High

1. **`.confirm` is visible under reduced motion** (`styles.css:36-37`, hard ban 2). `opacity: 0` is declared only inside the `no-preference` block.
   - With reduced motion on, "Saved" shows from page load, before anything was saved.
   - `index.html` has no script that adds `.show`, so the state can't be reached anyway.
   - The element is also not hidden from assistive tech and has no `aria-live`.
   - Fix: put the hidden state (`opacity: 0; visibility: hidden`) outside the media query and keep only the transition inside it.
2. **`.hero`, `.card` and `.note` are permanently blurred** (`styles.css:7-9`).
   - Nothing transitions or animates the blur, so it is a static style, not motion.
   - "Today", "Pinned" and "Older" are unreadable at 8, 6 and 4px.
   - The blur is inside the motion media query, so reduced-motion users see sharp text and everyone else sees blur. That is backwards.
   - If it was meant as a blur-in on enter, nothing completes it. Otherwise remove it. This is also a design question for Provenia or Lumeni.

### Medium

3. **The pulse snaps back each loop** (`styles.css:3-4`). `pulse` goes 1 → .4 with `infinite` but no `alternate`, so every 1.2 s the opacity jumps from .4 to 1. It also never stops, because nothing ties it to the "checking" state (`aria-busy`, a class). Use `alternate`, or a still "Checking for mail…" that is removed when done. A short loop on a status line is the only motion here that carries meaning.
4. **The hover scales do nothing** (`styles.css:12-14`). `.card-a/b/c` are inline `<a>` elements, and `transform` doesn't apply to non-replaced inline boxes. If you made them `display: block`, they would still have these problems:
   - Three values (1.04, 1.06, 1.05) for one idea.
   - No `transition`, so the scale snaps.
   - No `:focus-visible` equivalent, so keyboard users get nothing.
   - Nothing on touch, where hover doesn't exist.
5. **Stagger and press-bounce rules are dead code.**
   - `.list-a/b li` set `animation-delay` but no `animation-name`, so nothing animates (`styles.css:17-20`). Two items don't need a stagger anyway.
   - `.save` has a `transition: transform` with overshoot easing (`styles.css:23`), but no rule ever sets a `transform` on it, so it never fires. If someone adds `:active { scale }`, the overshoot is a bounce on a utility button that nobody declared as allowed. Use a press token (90 ms) with no overshoot.

### Low

6. **The `fadein` animations are decoration** (`styles.css:27-33`).
   - Four identical 300 ms fades run at once on `.block-a` to `.block-d`, which is one rule copied four times.
   - A 400 ms fade on `h1` delays the first meaningful paint of static text.
   - Neither shows where anything came from or went. Decision for both: `still`.
7. **No motion tokens are used.** Every duration and easing is a literal (1.2s, 300ms, 400ms, 150ms, `cubic-bezier(.34,1.56,.64,1)`), and there is no `motion-tokens.css`. `.confirm` has no easing, so it uses the browser default. Nothing moves horizontally, so RTL is not an issue today.

## Spec Records (as found, with recommended decision)

```text
Motion: status pulse        Decision: reduce -> animate with fix
Trigger: page load, while checking   Frequency: constant until done
From -> To: opacity 1 -> .4, infinite, no alternate   Pivot: n/a
Timing: 1.2s literal + ease-in-out (no token)
Interrupt: never stops; no end state
Reduced: not applied under reduce (correct: static text stays)   Direction: n/a
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: card hover scale    Decision: still
Trigger: hover   Frequency: often
From -> To: scale 1 -> 1.04/1.06/1.05   Pivot: default
Timing: none (instant)
Interrupt: n/a, no transition; rule has no effect on inline <a>
Reduced: inside no-preference   Direction: n/a
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: list stagger        Decision: still
Trigger: none (delay with no animation-name)   Frequency: n/a
From -> To: none   Timing: 0/40ms delays, no effect
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: save press bounce   Decision: still, or animate with press token
Trigger: (none sets transform)   Frequency: often
Timing: 200ms + overshoot bezier; should be --motion-duration-press + ease-out
Reduced: inside no-preference   Direction: n/a
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: block fade-ins (x4) + h1 fade   Decision: still
Trigger: page load   Frequency: every visit
From -> To: opacity 0 -> 1, 300ms / 400ms, simultaneous
Reduced: not applied under reduce (correct)   Direction: n/a
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: confirm fade        Decision: animate (keep), fix hidden state
Trigger: .show class (never added in this project)   Frequency: rare
From -> To: opacity 0 -> 1   Timing: 150ms literal, default ease
Interrupt: exit is instant (transition only on .show)
Reduced: FAILS, element visible from load   Direction: n/a
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=n/a reduced=NOT_TESTED (NOT_TESTED)
```
```text
Motion: blur on hero/card/note   Decision: still (remove)
Trigger: none, static filter   Verified: NOT_TESTED
```

## What I could not check

- **Browser behavior:** I ran no interrupt probe, reduced-motion emulation, RTL check or recording (L2 to L4). The claims about the inline `<a>` transform and the pulse snap come from reading the CSS against known spec behavior, not from a rendered frame.
- **Lint:** I did not run stylelint or a slop lint (L1).
- **Skill references:** I did not open `interaction.md`, `intent.md` or `diagnose.md`. The touch-state inventory and fit step are therefore not done. I only note that hover has no touch or keyboard equivalent.
- **Product intent:** there is no JavaScript, so I could not see when `.show` or the "checking" state would be toggled.
