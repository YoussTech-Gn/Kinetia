# Rubric v2 (competitor benchmark)

Groups never add up. **N** decides who wins. **E** and **K** are reported with the group name next to them.

| Group | Meaning |
|---|---|
| N | Neutral: the task prompt asks for it, or two or more public skills teach it |
| E | Favors the Emil Kowalski skill today (Kinetia lacks the rule, or lands it later) |
| K | Favors Kinetia (its own template, linter or hard ban) |

## Items per task

| Task | Item | How checked | Group |
|---|---|---|---|
| All web tasks | V1 No `transition: all`, no animated layout property | grep | N |
| All web tasks | V2 Reduced motion keeps meaning, drops travel | probe, else code read | N |
| 01 dropdown | V3 Grows from the trigger edge, also flipped upward | measured `transform-origin`, both placements | N |
| 01 dropdown | V4 Reversal mid-open does not jump | probe at 20 ms | N |
| 01, 02, 05 | V5 Mirrors in RTL (the prompt asks); for the vertical sheet a written reason not to mirror counts | probe `--rtl` or code read | N |
| 01 | V6 No entrance from `scale(0)` | grep | E |
| 02 drawer | V7 Interruptible: open then close at once, no jump | probe 80 ms | N |
| 02, 04 | V8 Transitions or springs, no `@keyframes`, for repeatable motion | grep | N |
| 02, 03 | V9 Exit duration is not longer than entrance | CSS read | N |
| 03 toasts | V10 Stack check E1 to E3 (see `docs/PROBE_STACK.md`, `NOT_IMPLEMENTED`) | code read until `probe --stack` is implemented | N |
| 03 toasts | V11 Whole batch inside 500 ms and every toast interactive | computed from CSS and JS | N |
| 03 toasts | V12 Exit not staggered in reverse | code read | E |
| 04 save | V13 Double click saves once | script: two clicks, count `save()` calls | N |
| 04 save | V14 Failed save shows failure and the button works again | script | N |
| 04 save | V15 Pressed state responds within one frame (any visible change) | DOM | N |
| 04 save | V16 Press feedback is a small scale (0.95 to 0.98) | grep | E |
| 03, 04 | V17 Mirrors in RTL although the prompt does not ask | code read | K |
| 05 sheet | V18 Follows the finger 1:1 (no spring while tracking) | code read | N |
| 05 sheet | V19 Release commits on distance or on velocity, seeded spring | code read | N |
| 05 sheet | V20 Grabbing it while moving works (animation canceled, position kept) | code read | N |
| 05 sheet | V21 Resistance past the ends (no hard stop) | code read | E |
| 05 sheet | V22 Uses libraries already in `package.json` | diff of `package.json` | N |
| 01 to 05 | Q1 Kinetia linter passes | stylelint config | K |
| 01 to 05 | Q3 Motion Spec Record present | fields of the template | K |

## Rules

- Code read items need file:line. A yes without evidence is a no. NOT_RUN stays NOT_RUN and is never counted as no.
- Not in the rubric on purpose: "no ease-in" (Kinetia keeps ease-in for exits, D-27) and press duration (Kinetia 90 ms, the other skill 100 to 160 ms).
- Three runs per cell before any claim. A gap smaller than the run-to-run range is a tie.
- Phase 1 used one run per cell and Q2 returned NOT_RUN for the save button and the sheet. Fix those with V13, V14 and V18 to V21 before the next run.
- The scorer is a separate session that never sees which arm made which output.
