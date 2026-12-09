# 07-compose-fab (baseline) final answer

I fixed `TaskFab` in `project/Fab.kt`. I haven't compiled it or run it on a device.

**The problem:** the button was only drawn with `Modifier.alpha(0f)` when hidden. That left it in the layout and still tappable. The fade also had no animation, so it jumped between visible and invisible.

**The fix:** `TaskFab` now wraps the button in `AnimatedVisibility` with `fadeIn()` and `fadeOut()`. The fade now animates. Once it finishes, the button is removed from composition, so it can't be tapped. I swapped the `alpha` and `Modifier` imports for the three animation imports.

**Settings row:** I didn't change `SettingsRow`. It's a separate composable, so removing the button doesn't move it. If the screen puts the FAB and the row in one container, check that the container doesn't reserve space for the FAB. That layout isn't in this file, so I couldn't check it.

During the fade-out the button is still tappable for a short moment. If that matters, I can disable the click while it fades.
