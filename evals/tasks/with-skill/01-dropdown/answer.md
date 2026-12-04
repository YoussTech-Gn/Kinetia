# 01-dropdown (with-skill) final answer

I added the open and close motion in `project/src/index.css` and `project/src/Dropdown.tsx`, using CSS transitions and Tailwind only (no new libraries). I haven't run any of it: the stylelint check needed approval this session couldn't get, and `project/` has no `node_modules`, so I couldn't build it or run the browser test for interruption, RTL and reduced motion.

**How it works**
- **Always in the page:** previously the menu was removed as soon as it closed, so it couldn't animate out. Now it stays in the page with `data-state="open|closed"`. When closed it is invisible (`opacity: 0`, `visibility: hidden`), can't be clicked, and `inert` / `aria-hidden` keep it away from keyboard and screen readers.
- **Grows from the button:** the menu scales from 95% to 100%, fades in, and moves 4px away from the button. The point it grows from is the edge touching the button:
  - opening downward: the top inline-start corner;
  - flipped upward: the bottom inline-start corner, and the 4px movement reverses.
- **Arabic:** the menu is aligned with `start-0`, so in RTL that corner switches to the right. I used `:dir(rtl)`, which follows the nearest `dir` attribute, so an LTR section inside an Arabic page also gets the right corner. Nothing moves sideways, so there's nothing else to mirror.
- **Flip direction is measured on click, before opening:** the old code measured after the menu appeared. The direction is now known on the first frame, and it is kept while closing, so the menu shrinks back to the same edge it came from.
- **Timing:**
  - Opening takes 240 ms with an ease-out curve.
  - Closing takes 150 ms, and the menu stays visible until it has finished.
  - If you click again halfway through, the animation reverses from where it is instead of jumping.

  I added a set of standard motion tokens (`--motion-*` variables) to `index.css` and used those instead of hard-coded numbers.
- **Reduced motion:** with `prefers-reduced-motion`, `--motion-travel` becomes 0, so there's no scale or movement and only the fade is left. A closed menu stays hidden in that mode too.

To check it, run `npm install && npm run dev` in `project/`. Then open both buttons (the bottom one flips upward), click twice quickly, and repeat with `dir="rtl"` on `<html>` and with reduced motion turned on.
