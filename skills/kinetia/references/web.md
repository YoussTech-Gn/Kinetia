# Web motion

Load the project's [motion tokens](tokens.md) first. Keep the final UI usable when an animation rule is ignored. Use the [source index](sources.md) for the compatibility evidence.

## Baseline and fallbacks

| Feature | Status | Source | Checked | Fallback |
|---|---|---|---|---|
| `@starting-style` | Baseline 2024 | [K06] | 2026-12-04 | Open immediately in the final style. |
| `transition-behavior` | Web Features lists Baseline 2024 under review. MDN marks the longhand limited. | [K25] [K07] | 2026-12-04 | Keep the opacity transition separate and allow instant close. |
| `overlay` | Limited | [K08] | 2026-12-04 | Let the browser remove the top layer immediately. |
| `animation-timeline` | Baseline 2026 | [K09] | 2026-12-04 | Hide decorative progress. Keep meaningful progress in text. |
| `interpolate-size` | Limited | [K10] | 2026-12-04 | Use the grid pattern below. |
| `grid-template-rows` | Widely available | [K11] | 2026-12-04 | Allow instant expansion if track interpolation is missing. |

## Dialog and popover

Use native open and close methods. Give the dialog an accessible name and a close control. Check native popover support before enhancing an inline disclosure. Apply the popover class only where the native API exists. The opacity fade has no spatial travel and can remain under reduced motion. Do not delay focus restoration or wait for an exit event [K04].

```html
<dialog class="panel" aria-label="Details"><form method="dialog"><button>Close</button></form></dialog>
<button popovertarget="info">Info</button>
<div id="info" class="panel" popover>More information</div>
```

```css
dialog.panel, [popover].panel {
  opacity: 0;
  transition: opacity var(--motion-duration-fast) var(--motion-ease-out);
}
dialog.panel[open], .panel:is(:popover-open) { opacity: 1; }
@starting-style {
  dialog.panel[open], .panel:is(:popover-open) { opacity: 0; }
}
@supports (transition-behavior: allow-discrete) and (overlay: auto) {
  dialog.panel, [popover].panel {
    transition-property: opacity, display, overlay;
    transition-behavior: allow-discrete;
  }
}
```

Place the starting rule after the open styles. The discrete exit needs both display and top-layer retention. Parsing a property alone does not prove the exit renders [K06] [K07] [K08].

## Accordion

```html
<button id="toggle" aria-controls="details" aria-expanded="false">Details</button>
<div class="fold" id="details" inert><div>Accordion content</div></div>
```

On each activation, invert the panel's `inert` state and set the button's `aria-expanded` to its inverse. Move focus to the button before collapsing a panel that contains focus. Keep padding inside the clipped child on a nested wrapper. Where inert is unavailable, toggle `hidden` and use an instant disclosure.

```css
.fold {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--motion-duration-base) var(--motion-ease-out);
}
.fold > div { min-height: 0; overflow: hidden; }
.fold:not([inert]) { grid-template-rows: 1fr; }
@media (prefers-reduced-motion: reduce) {
  .fold { transition: none; }
}
```

## Decorative reading progress

Use `<div class="reading" aria-hidden="true"></div>` on a vertically scrolling document. Set the timeline after the animation shorthand [K09]. The logical start edge follows the nearest direction. Hide this decoration for reduced motion.

```css
.reading { display: none; }
@keyframes read { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@supports (animation-timeline: scroll(root block)) {
  @media (prefers-reduced-motion: no-preference) {
    .reading {
      display: block;
      position: fixed;
      inset: 0 0 auto;
      height: 0.2rem;
      background: currentColor;
      transform-origin: calc(50% - 50% * var(--motion-dir)) 50%; /* start edge, from motion-tokens.css */
      animation: read auto linear both;
      animation-timeline: scroll(root block);
    }
  }
}
```

### Pivots and direction: prefer the token to `:dir()`

Mirror a pivot or a travel with `--motion-dir` from `motion-tokens.css` (set by `[dir]` attributes), for example `transform-origin: calc(50% - 50% * var(--motion-dir)) 0` for the inline-start corner. Do not rely on `:dir(rtl)` in a bundled build: Lightning CSS, which Vite and Tailwind v4 use to minify, rewrites `:dir()` to a list of `:lang()` selectors when the build targets include browsers without `:dir()` [K55]. The rule then follows the page's `lang`, not its `dir`: a page with `dir="rtl"` and no Arabic `lang` keeps the LTR pivot, and an LTR island inside an Arabic page gets the RTL one. Check the built CSS, not the source, and let the probe's direction check confirm it.

## Tailwind v4

The isolated build below scans one file. In an existing application keep its normal source discovery. Include the optional animation import only if installed. Use inline theme resolution for locally scoped easing variables [K12] and pass duration variables directly [K22].

```css
@import "tailwindcss" source(none);
@import "tw-animate-css";
@source "./index.html";
@theme inline {
  --ease-kinetia: var(--motion-ease-out);
}
```

```html
<div class="transition-opacity duration-(--motion-duration-fast) ease-kinetia starting:opacity-0">Ready</div>
<div class="motion-safe:animate-in motion-safe:fade-in">Saved</div>
```

The first example fades on insertion [K13]. The second uses the optional plugin for one-way feedback [K14]. Prefer reversible transitions for toggles. Keep the underlying label visible when motion is disabled.

## React and animation libraries

- **Motion.** Import `LazyMotion` from `motion/react` and `* as m` from `motion/react-m`. Render `m.div` inside the provider. Use `domAnimation` for simple effects and load features asynchronously when deferral matters. Motion estimates about 43 kB for the full component and just over 5 kB initially for the minimal path [K15]. Measure the production build separately. Use `useReducedMotion()` to remove travel [K23].
- **GSAP.** Scope `useGSAP` from `@gsap/react` to the component root [K16]. Add travel only inside a `gsap.matchMedia()` no-preference callback. Revert the media context on cleanup and keep the resting state visible [K17]. Review Webflow's GSAP Standard License, especially before embedding a visual animation builder [K18].
- **React.** React 19.3 stabilized `<ViewTransition>` [K24]. Wrap the changing child and schedule nonurgent updates with `startTransition` [K19]. Keep urgent feedback immediate and bypass optional transitions for reduced motion. Next.js 15.2 introduced an experimental flag [K20]. Later App Router releases discuss View Transitions separately [K26]. Check the installed router version before copying a flag or promising route animation.

## Browser verification

Use Playwright engines [K21] to check the open, closed and rapidly reopened states. Reverse the accordion mid-transition. Compare scroll progress at the start, midpoint and end in both directions. Repeat with reduced motion and with enhancement rules disabled. Record instant closure separately from animated exit.

## Need to tool

The Implement step points here for web. The cells below were moved unchanged from `SKILL.md`.

| Need | Web |
|---|---|
| State change, hover, open/close | CSS `transition` (with `@starting-style` for entry) |
| Enter/exit of mounted elements in React | Motion (`LazyMotion` + `m`) if installed, else CSS |
| Imperative sequence, timeline | WAAPI, or GSAP if installed |
| Scroll-linked | `animation-timeline` inside `@supports` |
| Gesture with release velocity | Motion drag, or Pointer Events + WAAPI |

## Pointer drag and release

- On `pointerdown`, call `setPointerCapture` so the drag continues outside the element. End on `pointerup` and on `pointercancel`; both must settle to a valid state.
- Set `touch-action` to the axis the browser may keep: `pan-y` for a horizontal drag, `pan-x` for a vertical one, so scrolling across the element still works.
- Measure release velocity from the last 100 ms of moves, not from the whole drag [own heuristic, unverified].
- Use the same commit order, fling threshold and edge resistance as [mobile.md](mobile.md#release-thresholds-starting-values), with units converted to pixels per second.
- Settle with the transition or spring from the current position; never jump.

## Stacks and queues (toasts, chips, list rows)

An item that enters or leaves a stack also moves every sibling. That move is part of the motion and must be animated, from where the siblings are now.

**The defect to avoid.** A toast added at full size with only `opacity` and `transform` transitions takes its space in the first frame, so every sibling jumps by its height. Twelve toasts of about 49 px each jump 588 px at once. In the Phase 1 benchmark all three arms shipped this.

**Rules**

1. **Space is animated.** Wrap each item. Animate the wrapper's size from zero on entry and back to zero on exit (`grid-template-rows: 0fr → 1fr` with a clipped child, as in the fold recipe above), or animate siblings with FLIP: measure before and after, then transition `transform` from the difference to zero.
2. **Exit order.** Fade the item, collapse its space, remove it on `transitionend` for the size property, with a timeout fallback (a canceled transition sends no event).
3. **Retarget, never restart.** Adding or dismissing an item while another is moving only changes target values. Do not recreate elements, re-add the entering class, or use `@keyframes`: transitions pick up from the current value, keyframes restart from zero.
4. **One batch, one frame.** Insert all items of a batch together and stagger with `transition-delay` in whole `--motion-stagger-step` multiples, inside the stagger cap. A visible item is already interactive.
5. **Cap the stack.** A stack taller than the viewport is a finding. Show a fixed number and queue or collapse the rest; the product chooses the number (starting point: what fits in half the viewport) [inferred, not from a source].
6. **Reduced motion.** Space still changes, in one frame; opacity may fade.

**Prove it** by code read (the automated stack probe is `NOT_IMPLEMENTED`): verify that sibling space is animated on add/remove, mid-motion changes retarget without jumping or restarting siblings, remaining items settle within the declared duration plus stagger budget, and reduced motion collapses travel to one frame.

Studies indexed for the notes added after v1.0.0: [K56], [K57], [K58], [K59], [K60], [K61], [K62], [K63], [K64], [K83].
