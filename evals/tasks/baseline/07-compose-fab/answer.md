# 07-compose-fab (baseline) final answer

The FAB now leaves the composition after its exit fade, so it can't take taps while hidden. I haven't compiled or run any of this, because the folder has no Gradle project.

**Fix in `project/Fab.kt`:** `TaskFab` now uses `AnimatedVisibility` with `fadeIn` and `fadeOut`. Once the exit finishes, the button is removed from the composition.

**Why alpha was the wrong tool:** `Modifier.alpha(0f)` only changes how the button is drawn. The node stays in the layout with its click handler, so an invisible button still takes taps. TalkBack can also still focus it. Hiding something so it can't be used is a change to the composition, not to how it's drawn.

**Settings row:** `SettingsRow` was already a plain `Text` with no animation, so I changed no behavior. I added a comment that it must stay static.

**Reduced motion:** when the system animation scale is exactly 0, the FAB appears and disappears instantly and is still removed from the composition. Android has no dedicated reduce-motion flag, so I used the animator duration scale as the closest signal. The check lives in a new `project/ReducedMotion.kt`. It reads the setting once per composition, so a change in system settings applies on the next recomposition of the host screen.

**Spec Records:** the project had no Spec Record format, so I made a plain one with status, decision, why and consequences. They are in `project/spec/`. If you have a template, I'll convert them.
- `SR-001-fab-exit-removes-from-composition.md`
- `SR-002-settings-row-no-animation.md`
- `SR-003-reduced-motion.md`

**Known limits:**
- During the fade-out of about 300 ms the button is still tappable. I accepted that because it's still visible, and recorded it in SR-001.
- I added no tests. The project has no test setup, so a Compose UI test for SR-001 and SR-003 is noted as a follow-up.
