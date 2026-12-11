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
