# Learn from Emil: why his skill beat ours in the blind Phase 2 run

Status: analysis plus **PROPOSED** text. Nothing in `skills/` was edited. Source repo for Emil: `emilkowalski/skills` @ `8191efe` (MIT; the same commit the benchmark used). Arm mapping comes from `evals/results/day24/competitors/phase2/key.json`, opened after the blind scoring was finished. File:line references for Emil are to that commit (`skills/<name>/SKILL.md`); references for outputs are to `evals/results/day24/competitors/phase2/blind/<code>/`.

## 0. Scores being explained (scores-blind.md, N group)

| Task | Emil | Kinetia | Baseline |
|---|---|---|---|
| 03 toasts | `B-d7485a7e` 4/5 | `B-538e49ec` 2/5 | `B-98a88331` 2/5 |
| 04 save button | `B-bb2aac6b` 6/6 | `B-c7824671` 5/6 | `B-84f404ff` 4/6 |
| 01 dropdown | `B-e7cafae1` 3/3 (V3, V4 NOT_RUN) | `B-ec934a5b` 3/3 (V3, V4 NOT_RUN) | `B-04025e90` 3/3 (V3, V4 NOT_RUN) |

Dropdown cannot explain anything: all three arms pass every N item that ran, and V3/V4 are `NOT_RUN` (missing `project/node_modules` and a Vite build). The whole gap is toasts (3 items) and the save button (1 item). On the K group Kinetia is ahead (Q1, Q3, V17), so nothing below should cost us that.

## 1. How Emil's skills were actually used in the runs (facts from `run.json`)

- Emil is **22 separate skills** (`preflight-emil-skills.json`), not one. The model picked exactly one per task by description: `bench-motion:choreograph` for toasts, `bench-motion:animate` for save button, dropdown and drawer (`phase1/emil-skills/*/run*/run.json`, `skill_use`).
- In those four runs the model read **no reference file at all**. `tool_accesses` is: one `Skill` call, then `Glob`, project `Read`s and `Write`s. `RECIPES.md` was never opened. So every rule that mattered sat in the body of one `SKILL.md`: `animate` is 1,853 words, `choreograph` 2,601 words (`wc -w`).
- Kinetia's toasts run: `Skill` call, then `tokens.md`, `choreography.md`, `motion-tokens.css`, a `Grep` for `stack|queue|toast` in `web.md`, then `web.md` (`phase2/kinetia/03-toasts/run1/run.json`). 14 turns, 0.355 USD, against Emil's 10 turns, 0.269 USD. It did **not** read `craft.md`, where our exit rule lives.
- Limit: `run.json` stores which files were read, not the transcript or which lines. "Followed" below is inferred from the code and the answer text, not from reasoning logs. NOT_RUN: model transcript.

## 2. Question 3: was our new toast rule loaded and read?

**Yes, loaded, read, and obeyed. It is the cause of the failure, not something the model ignored.**

- Pointer worked: `SKILL.md:75` says "Stacks and queues ... see `references/web.md`"; the model then grepped and read `web.md` (`run.json` above). The rule is `references/web.md:144-159`.
- Rule 1 (`web.md:152`, "wrapper ... `grid-template-rows: 0fr → 1fr`") became `styles.css:29,34,43` of `B-538e49ec`. `SKILL.md:94` independently endorses the same property. RUBRIC_V2 V1 forbids "animated layout property". Result: **V1 FAIL**, by following our own text.
- Rule 2 (`web.md:153`, "Fade the item, collapse its space") became a fade, then a delayed collapse: `styles.css:53` `transition-delay: 0s, 0s, var(--motion-duration-fast)`, total ≈ 300 ms (`answer.md:34`) against a 150 ms entrance. Result: **V9 FAIL**.
- Rule 5 (`web.md:156`, "Cap the stack ... queue the rest") became `maxVisible()` and a queue (`toasts.js:13-15,35-37`). Queued toasts wait for the 4 s display time, so the batch does not fit in 500 ms and not every toast is interactive. Result: **V11 FAIL**. The answer even flags it as "one behaviour change you didn't ask for" (`answer.md:3`).
- V10 (stack E1-E3) and V12 passed, so the rule did help there. Baseline also scored 2/5, so net effect on N: we traded V10 gains for three rule-induced fails.
- Our exit rule that would have helped, `craft.md:24` (exits together, shorter, never staggered), was in a file this run never opened. The code staggers exits (`toasts.js:46-47`, comment "a batch also leaves in sequence"). V12 still passed because the order is forward, not reversed.

## 3. Differences ranked by impact

### D1. Our toast rule teaches the three things the rubric penalises (explains V1, V9, V11)

Emil's toast output avoids all three: it animates siblings with FLIP on `transform` (`B-d7485a7e/project/toasts.js:27-45`), exits in 180 ms against a 260 ms entrance (`styles.css:14,17`), and adds all 12 toasts at once with only the fade staggered (`toasts.js:69`). It only lost V11 because 300 ms stagger plus 260 ms is 560 ms (`answer.md:1`).

What in Emil's text produces that:
- `choreograph/SKILL.md:68`: a leaving element must stop taking space at the moment of removal so siblings close the gap while it fades (together, not after).
- `choreograph/SKILL.md:110`: exits are simultaneous, shorter, simpler; no reverse stagger.
- `choreograph/SKILL.md:74`: product UI stagger 30 to 80 ms, whole thing under about 300 ms; stagger only the first handful of a long list.
- `animate/SKILL.md:85`: `transform` and `opacity` only; height tolerated for accordions only.
- `animate/SKILL.md:81`: toasts are a component. It sends the model to a library instead of hand-rolling (not used here; the task forbids it).

**PROPOSED adoption (our words), in `references/web.md` "Stacks and queues", replacing rules 1, 2 and 5:**
> 1. Siblings move by FLIP: measure before and after the change, then transition `transform` from the difference to zero. Do not animate the item's height or grid rows in a stack. 2. An item leaving frees its space at the start of its exit. Fade and gap closing run together, and the whole exit is shorter than the entrance. 5. Never queue a visible item. If the stack would pass the viewport, fold the overflow into one "+N" item that appears with the batch.

**PROPOSED, `SKILL.md:94` default 2 (+12 words):** "Animate `transform` and `opacity`. Move an item's siblings with FLIP, never by animating size. Use `grid-template-rows: 0fr → 1fr` or `interpolate-size` (inside `@supports`) for one disclosure only."

Decision needed from the maintainer: either keep `grid-template-rows` and relax RUBRIC V1 for it, or keep V1 and change the skill. The skill and the rubric disagree today; as written, an agent that follows the skill fails the rubric.

### D2. Everything decisive lives in the body, nothing depends on a reference being opened (explains the toast exit, and risk everywhere)

Emil: 1,853 and 2,601 words of rules in the one file the model is guaranteed to load, no reference reads needed. Ours: 1,158 words of router plus rules, and the toast run opened four other files but not the one with the exit rule. A rule in a reference is a rule that applies only if the model happens to open that file.

**PROPOSED (+16 words), `SKILL.md:75`:** "Stacks and queues: adding or removing an item never restarts or jumps its siblings, exits start together and finish sooner than entrances, and no visible item waits in a queue; see `references/web.md`."

Not proposed: growing SKILL.md toward Emil's size. We have 42 words; the point is to move three one-line rules up, not to copy structure.

### D3. A hard "never" for keyframes on repeatable feedback, plus a sanctioned alternative (explains V8, save button 5/6)

Kinetia's save button used `@keyframes save-shake` (`B-c7824671/project/styles.css:84-90`) and failed V8. Our text is soft: `SKILL.md:46` says "Prefer transitions and springs over paired `@keyframes`". Emil's text is a rule and a replacement: `animate/SKILL.md:145` ("Transitions, not keyframes, for anything triggered rapidly"), the "Never Ship" row at `:190`, and WAAPI in the tool ladder at `:76`. His output shakes with `button.animate()` (`B-bb2aac6b/project/save.js:25-34`) and passes V8.

**PROPOSED (+9 words), `SKILL.md:46`:** "Repeatable feedback (shake, pulse, stacked items) uses transitions or WAAPI, never `@keyframes`; spinners are the exception."

### D4. A budget check before code, as a table (explains V9 and V11 indirectly)

Emil's choreograph forces a timeline table with start, duration, role and relationship, checked against the budget before coding (`choreograph/SKILL.md:142,148-158`). Ours has `Expect:` in the Spec Record (`SKILL.md:59`), but nothing compares it to the 500 ms cap. In `B-538e49ec` the record says "7 visible ≈ 330 ms" (`answer.md:20`) while 12 toasts were sent.

**PROPOSED, `references/choreography.md` (no SKILL.md words):** "Before code, list every moving element with start and duration. If the last one ends after the cap, shorten, group or cut, and write the number in `Expect:`. A queue does not count as meeting the cap."

### D5. Tell the model its own habit (cheap, unproven)

Emil opens each skill with the typical agent mistake: `choreograph/SKILL.md:20` ("Agents choreograph by adding ..."), `animate/SKILL.md:22-25` (two failure modes, animating what should not animate and wrong ingredients). Ours has no such paragraph. No rubric item isolates this effect, so impact is **not measured**. **PROPOSED (references only):** one sentence at the top of `choreography.md`: "The usual mistake is adding a delay per item and animating the container and its children. Cut movers first, then run what is left together." (our wording; no SKILL.md cost).

### D6. Narrow skills with trigger-word descriptions (not proven to matter)

`choreograph` description lists trigger phrases ("stagger", "feels mechanical", "element leaving while siblings close the gap", `choreograph/SKILL.md:3`) and the model chose it for toasts. Ours is one broad 698-char description. We saw no routing failure (our skill was invoked 5/5), so **no change proposed**; this is the one place where splitting would be a product decision, not a fix.

## 4. What not to copy

- "Never `ease-in`" (`animate/SKILL.md:110`): rejected, see D-27. Emil's own toast output uses an ease-in exit anyway (`B-d7485a7e/project/styles.css:11,17`).
- No RTL, no Motion Spec Record, no linter in Emil's output (Q1, Q3, V17 fails). Keep them.
- Do not paste his text. Proposals above are our wording; numbers (0.97, 300 ms) remain tied to our own sources `[K..]` before they enter `references/`.

## 5. Word budget (SKILL.md body limit 1,200, now 1,158, margin 42)

D1 default 2: +12. D3 line 46: +9. D2 line 75: +16. Total **+37**, margin left 5. `check_repo.mjs` will confirm when Claude applies them.

## 6. NOT_RUN

- Model transcripts of both toast runs (only tool-access logs exist), so "why the model chose X" is inferred.
- Bottom-sheet (task 05) and drawer comparison: not analysed here; drawer is 6/6 for all.
- V3, V4 (dropdown) and `probe --stack`: need `project/node_modules` + Vite build, and the stack probe is `NOT_IMPLEMENTED`.
- Effect of any proposal: untested. Needs a new Phase 3 run of tasks 03 and 04 after the text is applied; n=1 per cell today.
