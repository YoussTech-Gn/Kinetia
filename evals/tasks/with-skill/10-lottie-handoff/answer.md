# 10-lottie-handoff (with-skill) final answer

I changed the press transition in `project/button.css:2`.

```css
/* before */ transition: transform 900ms linear;
/* after  */ transition: transform var(--motion-duration-press) var(--motion-ease-out);
```

**Review**
- **Duration:** 900ms is far too slow for press feedback. The button visibly lags behind the finger and feels unresponsive. The press token is 90ms, which sits in the 80–150ms micro-feedback band.
- **Easing:** `linear` makes the scale feel mechanical. I switched to `--motion-ease-out`, so the press responds immediately and settles softly.
- **Hardcoded value:** the literal `900ms` duplicated a number that should have one owner, which is the token file.
- **Scale value:** `scale(0.96)` is reasonable, so I left it alone.

**Things to check**
- `button.css` only works if `motion-tokens.css` is loaded on the page. I didn't add an import, because `project/` doesn't show how stylesheets are wired. Without the tokens, the `transition` declaration is invalid and the button snaps with no animation. Load the tokens before this file.
- The same 90ms applies on release. If you want a slightly softer release, add a separate rule on the base `button.save` state using `--motion-duration-fast`.
- I didn't add a `prefers-reduced-motion` rule. A 4% scale is not travel, so it is usually acceptable. If you want the press to be instant for reduced-motion users, it needs its own media query.

I haven't run the stylelint checks in the skill's `scripts/` folder or tested it in a browser.
