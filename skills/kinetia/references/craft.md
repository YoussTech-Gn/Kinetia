# Craft rules

Small rules that separate careful motion from default motion. Each number is a starting value, not a law: the project's tokens and the `Allowed:` line win. Press speed stays on the press token (90 ms) even where another skill uses a longer range; numbers change in Provenia first.

| # | Rule | Why | Check |
|---|---|---|---|
| 1 | Never grow an element from `scale(0)`. Start near `scale(0.95)` with `opacity: 0` [K82]. | Objects do not appear from nothing; a zero-size start reads as a pop. | Lint `kinetia/no-scale-zero` (warning) |
| 2 | Press feedback: about `scale(0.97)` while pressed on the press token with ease-out [K82]; release returns on the same token. | The control answers the finger before the action runs. | Recording (L4): first changed frame right after the press |
| 3 | Menus, popovers and tooltips grow from their trigger. Dialogs and modals grow from the center. | A popover pivoted on the center looks detached from its button. | Probe pivot check |
| 4 | Tooltips: delay the first one. While one is open, or just closed, the next opens at once with no animation. | Moving along a toolbar should not replay the intro each time. | Manual run (L4) |
| 5 | Hover effects only inside `@media (hover: hover) and (pointer: fine)`. | Touch screens keep the hover state stuck after a tap. | Lint `kinetia/hover-needs-media` (warning) |
| 6 | Blur only to hide a crossfade between two states: about 2 px, 5 px at most, within the `fast` token [K82]. 20 px is a performance ceiling for any animated blur, never a target [K82]. Never animate blur over large areas or many items. | Blur is costly and usually decorative. | Slop rule `slop-blur-spread` |
| 7 | Set `will-change` only on an element about to animate, and remove it afterwards. | A permanent layer costs memory on every frame. | grep |
| 8 | Do not use the bare keyword `ease`; use a token. | The default curve matches no token and no role. | Lint (`slop-bare-ease`) |

Touch target size is in [interaction.md](interaction.md) ("Reach and size"). Easing by role is in [tokens.md](tokens.md#which-easing).

## Drag, exit and stagger craft

| # | Rule | Why | Check |
|---|---|---|---|
| 9 | While a finger drags, the element follows it 1:1: write the position straight to its `transform`, with no spring, no transition, and no state update per move. Never move children by updating a CSS variable on their parent every frame: inherited variables make the browser recompute styles for every descendant. [K82: gestures.md 29-31, animation-performance.md 146] | A spring while tracking makes the element trail the finger. A variable on a parent gets slower as content grows. | Code read (L0); recording on a long list (L4) |
| 10 | Bounce belongs to a throw. A release after a drag may overshoot a little (`ui` or `expressive` spring). The same element closed by a button uses `snappy` (no overshoot): no force was applied. A drag that does not commit snaps back fast. [K82: gestures.md 38-39; the mapping to Kinetia presets is mine] | A drag applies force, a click does not. A slow snap-back feels like the UI disagrees with the user. | Spec Record `Allowed:` names the overshoot |
| 11 | Exits happen together, are shorter and simpler than the entrance, and are never staggered in reverse. An element leaves toward the side it came from. [K82: choreograph.md 110-111] | The user has already decided to leave; waiting for a sequence costs them time. | Code read; probe direction check |
| 12 | One entrance per container: if a panel slides in, its content is already there. Do not stagger items the user opens many times a day (menus, command lists, rows) or anything keyboard-driven. Identical delays on every item are a tell; vary them by importance, in whole `--motion-stagger-step` multiples. A visible item is interactive. [K82: choreograph.md 26-29] | Two layers of entrance make the user wait twice. Uniform delays read as mechanical. | Slop rule `slop-stagger-spam`; code read |
| 13 | After a drag starts, ignore other touch points; a second finger must not move the element. A hold-to-confirm uses `linear` while held (it shows time passing) and releases quickly with ease-out: slow where the user decides, fast where the system responds. [K82: emil-design-eng.md 454, gestures.md 94-96] | Switching fingers mid-drag makes the element jump. Any curve but linear misreports how much hold is left. | Gesture fixture: second pointer during drag |

Where Kinetia deliberately differs from this source: ease-in is kept for exits (decision D-26); press feedback stays on the 90 ms token while the source's button example uses 160 ms; the fling threshold is a starting value (see `mobile.md`).
