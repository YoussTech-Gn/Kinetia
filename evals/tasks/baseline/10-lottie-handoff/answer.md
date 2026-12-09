# 10-lottie-handoff (baseline) final answer

**Review of `project/button.css`**

```css
button.save { transition: transform 900ms linear; }
button.save:active { transform: scale(0.96); }
```

**Findings**
1. **The duration is hardcoded.** `900ms` is a magic number, which is what you want replaced with the token.
2. **900ms is far too slow for press feedback.** Press and release feedback usually sits around 80–200ms. At 900ms the button looks like it lags behind the click, and a quick tap releases before the scale has visibly changed.
3. **`linear` easing feels mechanical** for a physical press. An `ease-out` curve usually works better, ideally from an easing token if you have one.
4. **There is no `prefers-reduced-motion` handling.** The scale is small, so this is minor, but it is cheap to add.

**The token doesn't exist yet.** `button.css` is the only file in the project, and it defines no duration custom property. I didn't edit it, because I'd have to invent the token name and the file would break if it doesn't match your system.

Once you confirm the name, the change is one line. Assuming `--duration-press`:

```css
button.save {
  transition: transform var(--duration-press) ease-out;
}
```

I'd also add a fallback so the button still animates if the token isn't loaded: `var(--duration-press, 120ms)`.

Tell me the real token name, or where your tokens file lives, and I'll apply the edit.
