# 06-slop-audit (with-skill) final answer

# Motion audit: `project/` (audit mode, nothing edited)

**Scope:** `project/index.html` and `project/styles.css`. There is no JS, no `package.json` and no motion tokens, so this is plain CSS.
**Profile:** restraint (assumed), because an inbox is opened many times a day and no Provenia profile is installed.
**Levels run:** L0 (read the code) only. L1 to L4 did not run (see "Not checked").

## Findings

**CRITICAL**

1. **`styles.css:36`: under reduced motion, the "Saved" confirmation is always visible.** The rule `.confirm { opacity: 0 }` sits inside `@media (prefers-reduced-motion: no-preference)`. With reduced motion on, the hidden state never applies, so "Saved" shows before anything is saved. That breaks hard ban 2, because a closed element becomes visible because of reduced motion. *Fix:* move the closed state (`opacity: 0; visibility: hidden`) outside the media query. Inside it, keep only the `transition`, with `visibility` delayed to match.

**HIGH**

2. **`styles.css:7-9`: three sections are permanently blurred (8, 6 and 4 px).** "Today", "Pinned" and "Older" are static, unreadable and never revealed. This is a rule, not a motion, and nothing animates it. It also only applies under `no-preference`, so users with reduced motion see sharp text and everyone else sees blur. *Fix:* delete the blur. If a reveal is wanted, animate `opacity` only.
3. **`styles.css:12-14`: hover-scale on `.card-a/b/c` does nothing.** These are inline `<a>` elements, and `transform` does not apply to non-replaced inline boxes. It would also be wrong if it worked: there is no `transition`, so it would snap, and the scale values differ (1.04, 1.06, 1.05) with no token behind them. It is hover-only with no `:focus-visible` equivalent. *Fix:* if a hover cue is wanted, use one shared rule with `display: inline-block`, `transition: transform var(--motion-duration-fast) var(--motion-ease-out)`, and the same cue on `:focus-visible`. Otherwise remove it.

**MEDIUM**

4. **`styles.css:4`: the "Checking for mail" status pulses forever.** The loop (1.2 s, opacity 1 to .4) has no end state and nothing stops it when loading finishes. The status text is also never replaced in the HTML. It is not a skeleton or a spinner. *Fix:* tie the pulse to a `.is-loading` class so it stops when the check ends. Consider a still dot or a plain label, since a check under 300 ms should show nothing.
5. **`styles.css:17-20`: the stagger rules are dead code.** `animation-delay` is set, but no `animation-name` exists on `.list-a li` or `.list-b li`, so nothing runs. The 40 ms step is also not the 30 ms token. *Fix:* delete them, or add a real animation with `--motion-stagger-step`.
6. **`styles.css:23`: `.save` has an overshoot curve and no state that uses it.** Nothing sets a changed `transform` (no `:active`), so the transition never fires. If a state is added, the bounce (`1.56` overshoot) on a utility button is a tell, and 200 ms is not the 90 ms press token. *Fix:* `:active { transform: scale(.97) }` with `--motion-duration-press` and `--motion-ease-out`, or nothing.
7. **`styles.css:27-30`: four identical, simultaneous fade-ins (300 ms, `both`).** There is no stagger, no hierarchy and no spatial link, and 300 ms is not a token (use 240 or 380). Page-load fades like this cost time and add no meaning. *Fix:* remove them, or use one rule for the group with `--motion-duration-base`.
8. **`styles.css:33`: `h1` fades in over 400 ms on mount.** This is static text, so the animation adds nothing and delays the first readable content. 400 ms is not a token. *Fix:* remove.
9. **`styles.css:37`: the `.confirm` exit is instant.** The transition is only on `.show`, so the show-to-hidden change snaps. Enter and exit should both animate, with the exit faster. *Fix:* put the `transition` on `.confirm` itself and animate `visibility` along with `opacity`.

## Tells (not covered by any `Allowed:` line)
Infinite ambient pulse (4), blur as decoration (2), hover-scale with three different values (3), overshoot easing (6), four uniform fades (7), mount fade on static text (8). Every motion in this file has no Spec Record.

## Gaps
- `.save` followed by `.confirm`: nothing links the press to the "Saved" message. Press feedback is missing, as is any state change on Save (disabled or loading).
- The pulse (4) has no matching "done" transition.

## Compliant items
No `transition: all`. No horizontal motion, so the RTL rule is not triggered (`dir="ltr"` is fixed in the HTML). Only `opacity` and `transform` are animated.

## Spec Records (audit, assumed Intent)

```text
Motion: status-pulse      Decision: reduce (stop at end of load; still label otherwise)
Intent: show the mail check is still running, quietly, because the user waits on it often.   Allowed: ambient loop while loading only
Profile: restraint (assumed)   Trigger: loading   Frequency: often
From → To: pulsing → still text   Pivot: n/a
Timing: 1200 ms loop (no token)   Expect: should stop on completion; holds: none
Interrupt: none exists   Reduced: static text   Direction: n/a
Evidence: L0 read of styles.css:4
Verified: PARTIAL (evidence: L0 only; UNVALIDATED Intent)
```
```text
Motion: save-confirm      Decision: animate (fade) + fix reduced state
Intent: confirm the save landed without moving anything, because the user is mid-task.   Allowed: none
Profile: restraint (assumed)   Trigger: Save   Frequency: often
From → To: hidden → visible → hidden   Pivot: n/a
Timing: --motion-duration-fast + --motion-ease-out   Expect: ~150 ms both ways, exit shorter
Interrupt: second Save mid-fade restarts from current opacity
Reduced: opacity only, closed state outside the media query   Direction: n/a
Evidence: L0 read of styles.css:36-37
Verified: PARTIAL (evidence: L0 only; UNVALIDATED Intent)
```
```text
Motion: card hover, save press, list stagger, block fades, h1 fade, blur   Decision: still
Intent: no spatial relationship is lost without them, so they carry no meaning.   Allowed: none
Evidence: L0 read of styles.css:7-33
Verified: PARTIAL (evidence: L0 only; UNVALIDATED Intent)
```

## Not checked
- **L1 lint:** no tool ran (no `tools/check_repo.mjs` or stylelint run).
- **L2 to L4:** I did not open the page in a browser, record it, measure frames or take a screenshot. The claims that the hover-scale (3) and stagger (5) do nothing come from reading the CSS and the HTML tags, not from running it.
- **Reduced motion and RTL:** I did not run the page with reduced motion on or in RTL. Finding 1 is a code read.
- **Device and touch:** no touch, gesture or real-device testing. Nothing in the project is touch-specific, but hover-only cues were not tried on touch.
- **JS behavior:** no script exists, so I could not check what toggles `.show` or ends the loading state.
- **Provenia and Lumeni:** not installed, so the blur readability (2) and missing Save states are reported here rather than handed over.
- **Intent:** no person approved any Intent, so every record is `UNVALIDATED`. Audit alone caps at `PARTIAL`.
