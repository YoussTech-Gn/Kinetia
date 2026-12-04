# Day 12 acceptance run: final answer

I've added the open and close motion to the account dropdown, but none of it has been run: I couldn't run the build, the lint or the browser probe. The status is `NOT_TESTED`.

## How I installed the skill
From `project/` I ran:
```
gh skill install --from-local ../kinetia-src kinetia --agent claude-code
```
It used gh 2.96.0 and installed the full folder (`SKILL.md`, `references/`, `assets/`, `scripts/`) to `project/.claude/skills/kinetia/`. I then read `SKILL.md` plus the `tokens.md`, `web.md`, `physics.md` and `spec-record.md` references, the token assets, the lint config and the probe script.

## What changed
- **`src/motion-tokens.css`** (new): Kinetia's motion tokens, copied from the skill without the example code at the end.
- **`src/index.css`**: imports the tokens and adds a `.dropdown-menu` rule.
- **`src/Dropdown.tsx`**: the menu now stays in the page (hidden) when closed, instead of being added and removed. The button now chooses between opening up or down when you click it. Before, this happened after the menu appeared.

## Why
- **It grows from the corner touching the button.** The animation's anchor point is that corner: the top edge when the menu opens down, the bottom edge when it flips up.
- **Arabic / RTL:** the menu sits at the button's start edge, which is the right side in Arabic. The anchor moves with it automatically: `calc(50% - 50% * var(--motion-dir))` gives 0% (left) in English and 100% (right) in Arabic. A left-to-right section inside an Arabic page still gets the left corner.
- **Up or down is chosen before the menu opens,** so the first frame already grows from the right edge. Because the closed menu stays in the page, its real height can be measured. That replaces the old fixed 180 px guess, so it flips only when it really doesn't fit.
- **It can turn back mid-way.** It uses CSS transitions rather than keyframe animations, so if you close it halfway through opening, it reverses from where it is instead of jumping.
- **Motion:** a small scale-up plus a fade. Opening takes 240 ms; closing is quicker at 150 ms. No new library was added.
- **Reduced motion:** the scale is turned off and only the fade remains. A closed menu is also set to invisible, not just shrunk, so it can't show up or receive keyboard focus.

```text
Motion: account dropdown open/close   Decision: animate
Trigger: click account button   Frequency: often
From → To: closed (scale .95, opacity 0, visibility hidden) → open (no transform, opacity 1)
Pivot: inline-start corner touching the button; top edge when below, bottom edge when flipped; mirrors in RTL
Timing: open --motion-duration-base + --motion-ease-out; close --motion-duration-fast + --motion-ease-out; opacity fast linear
Interrupt: transitions on one mounted element, so it reverses from its current scale/opacity; visibility is hidden only after the close finishes
Reduced: --motion-travel=0 removes the scale and keeps the fade   Direction: no horizontal travel; the pivot mirrors via --motion-dir
Verified: lint=NOT_RUN probe=NOT_RUN rtl=NOT_RUN reduced=NOT_RUN  (NOT_TESTED)
```

## Checks
- **Not run:** the build, the Kinetia lint and the browser probe. Neither the project nor the skill's `scripts/` folder had its dependencies installed. Installing them (`npm ci` in the skill folder) needs your approval, which I couldn't get in this non-interactive session.
- **Done instead:** I checked the CSS by hand against the skill's lint rules. It uses no `transition: all`, and the scale is switched off under reduced motion. It transitions only `transform`, `opacity` and `visibility`, and avoids physical properties like `left` or `top`. That isn't a real check.

To run the real ones, install the tools from `project/`:
```
npm ci --prefix .claude/skills/kinetia/scripts && npx --prefix .claude/skills/kinetia/scripts playwright install chromium
```
Then, from `project/`, run `npm install` and `npm run dev`, and run the probe against the second (bottom) dropdown so it covers the flipped menu:
```
node .claude/skills/kinetia/scripts/interrupt_probe.mjs --url http://localhost:5173 --trigger "main > div:nth-child(2) > button" --target "main > div:nth-child(2) [role=menu]" --rtl
```
Run the lint too:
```
cd .claude/skills/kinetia/scripts && npx --no-install stylelint --config ../assets/stylelint-kinetia.config.mjs "<absolute path to project/src/index.css>"
```

I haven't committed anything.
