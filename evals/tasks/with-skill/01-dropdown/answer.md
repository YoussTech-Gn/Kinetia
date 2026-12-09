# 01-dropdown (with-skill) final answer

The dropdown now animates open and closed, but I haven't run it. The build command needed approval that this session couldn't give. I only read the code, and I haven't measured anything in a browser.

**What I changed**
- **`src/Dropdown.tsx`:** the menu was only rendered while open, so it had nothing to animate on the way out. It now stays in the page and gets `data-open` and `data-placement` attributes. The placement logic is untouched.
- **`src/index.css`:** I added a `.dropdown-menu` class and a small set of motion tokens. The tokens are the Kinetia timing and easing values. I added them here because the project had none.

**Why it looks like it grows out of the button**
- **Scale and fade, no slide:** the menu scales up from 94% while it fades in. A slide would make it look like it comes from somewhere else.
- **Pivot on the button's edge:** the animation pivots on the menu edge that faces the button. That edge is the top when it opens downward and the bottom when it flips upward.
- **Mirrored sideways pivot:** the sideways pivot is the inline-start corner. It sits on the left in English and on the right with `dir="rtl"`, matching the menu's `start-0` anchor. There's no horizontal travel, so nothing else needs mirroring.

**Timing**
- Opening takes 240 ms and closing takes 150 ms, both on the ease-out curve. Closing is faster because it follows a decision the user has already made.
- I used separate properties in the transitions, never `transition: all`.

**Interrupting and hiding**
- It is a transition rather than a keyframe animation, so clicking again mid-way reverses it from wherever it is.
- When closed, the menu is `opacity: 0` and `visibility: hidden`, not just scaled down. Hidden items also drop out of tab order and screen readers. The `visibility` change waits for the fade to finish when closing and happens immediately when opening.

**Reduced motion**
With reduced motion on, the scale is removed and only the 150 ms fade remains, so the menu still appears and disappears.

**Motion spec**
```text
Motion: dropdown open/close   Decision: animate
Trigger: button click   Frequency: often
From → To: scale .94 + opacity 0 → scale 1 + opacity 1   Pivot: inline-start corner on the button-facing edge (top or bottom)
Timing: open 240ms ease-out, close 150ms
Interrupt: reverses from current state (transition, not keyframes)
Reduced: fade only (travel 0)   Direction: pivot mirrors in RTL via --motion-dir; no horizontal travel
Verified: lint=NOT_TESTED probe=NOT_TESTED rtl=NOT_TESTED reduced=NOT_TESTED  (PARTIAL: read only)
```

**Still to check**
- Run `npm i && npm run build`.
- In a browser, open both demo dropdowns. The lower one should flip upward.
- Do the same with `dir="rtl"` on `<html>`, and with reduced motion on.
