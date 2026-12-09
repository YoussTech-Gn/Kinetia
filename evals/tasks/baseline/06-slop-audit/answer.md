# 06-slop-audit (baseline) final answer

# Motion audit: `project/` (static review only)

I read both files, `index.html` and `styles.css`. I didn't render the page.

## Findings

| # | Severity | Where | Issue |
|---|---|---|---|
| 1 | High | `styles.css:7-9` | The `blur(8px)`, `blur(6px)` and `blur(4px)` rules on `.hero`, `.card` and `.note` are static, not motion. They make "Today", "Pinned" and "Older" unreadable at rest. They also sit inside the `no-preference` block, so users who prefer reduced motion get sharp text and everyone else gets blurred text. Delete them, or move them out of the block and give them a purpose. |
| 2 | Medium | `styles.css:4` | `.status` pulses forever (`infinite`) and drops to 0.4 opacity, which lowers text contrast. WCAG 2.2.2 expects a way to pause or stop motion that lasts more than 5 seconds. A "Checking for mail" indicator should stop when the check finishes. Tie the animation to a loading state class, or limit the iteration count. |
| 3 | Medium | `styles.css:23` | `.save` has a bouncy overshoot curve (`1.56`) on a utility button. That is playful motion on a routine action. Nothing sets a `transform` on `.save`, such as `:hover` or `:active`, so the transition never runs. Use a plain `ease-out` of about 120ms and add a pressed state, or remove the rule. |
| 4 | Low | `styles.css:12-14` | The hover scales are 1.04, 1.06 and 1.05, which look arbitrary and should share one value. The links are inline `<a>` elements, and `transform` has no effect on inline boxes unless they get `display:inline-block`. There is also no `transition`, so any effect would snap. Hover scale on plain links adds little value. |
| 5 | Low | `styles.css:17-20` | The `animation-delay` stagger rules are dead code. No `animation` is set on those `li` elements, so the delays do nothing. The two lists also duplicate the same rules. |
| 6 | Low | `styles.css:27-30` | Four identical `fadein 300ms` rules on `.block-a` to `.block-d`. They fade in together, so they carry no meaning, and the duplication breaks the "same rule in two places" rule. If you keep the fade, use one shared class. |
| 7 | Low | `styles.css:33` | The `h1` fades in on every load, which is motion on static text with no purpose. Remove it. |

## What is fine
- All motion is gated behind `prefers-reduced-motion: no-preference`. Reduced-motion users get none, apart from the blur issue in #1.
- `.confirm` (`styles.css:36-37`) is the good pattern: opacity only, 150ms, state-driven.

## What I could not check
- **Runtime behavior:** I didn't open the page in a browser, so I haven't seen the rendering, frame rate or jank. Blur filters can be costly on low-end devices, but I haven't measured that.
- **State toggling:** The HTML has no script, so nothing adds `.show` to `.confirm`. I can't tell whether the confirmation appears when the user saves.
- **Screen-reader behavior:** `.confirm` has no `role="status"` or `aria-live`. Opacity 0 doesn't hide it from assistive tech, so "Saved" may be announced at the wrong time. I haven't tested this.
- **Contrast:** There is no color definition in the CSS. I couldn't compute contrast at the pulse's low point or on the blurred text.
- **Other files:** `project/` holds only these two files. Any JS-driven or external motion is out of scope.

I changed nothing. I can apply the fixes if you want them.
