# 01-dropdown (baseline) final answer

I added the open and close motion in `src/Dropdown.tsx` and `src/index.css`. I couldn't build or run it: `node_modules` isn't installed in `project/`, so none of this has been tested.

- **Grows from the button:** the menu scales from 95% to 100% and fades in over 150 ms. Its transform origin is the edge nearest the button: top when it opens down, bottom when it flips up. Because the origin follows `placement`, the flipped menu grows upward out of the button too.
- **Arabic (`dir="rtl"`):** the menu is anchored with `start-0`, so the horizontal origin is the start edge, left in English and right in Arabic. I used Tailwind's `rtl:` variant for that (`origin-top-left rtl:origin-top-right`, and the bottom equivalents), since `transform-origin` has no logical keywords.
- **Closing:** `open` is now a three-state `phase` (`closed`, `open`, `closing`). On close the menu stays mounted and plays a 100 ms reverse animation. `onAnimationEnd` then unmounts it, and only for the menu itself, not for events from its children. The exit is shorter than the entrance so closing feels immediate. The closing menu has `pointer-events: none`, so it can't be clicked while it fades.
- **Reopening mid-close:** clicking the button again switches the phase back to `open`, which restarts the entrance animation. Nothing gets stuck.
- **Reduced motion:** with `prefers-reduced-motion`, the scaling is dropped and only the fade remains. I kept it as an animation rather than switching it off, because `onAnimationEnd` only fires if one runs. With no animation, the menu would never unmount.
- **Existing stack:** I used plain CSS keyframes plus the Tailwind classes already in the file, and added no new dependencies. The placement logic is unchanged, except that it now runs when `phase` becomes `open`. It still runs in `useLayoutEffect`, before paint, so the first frame already has the right origin.
