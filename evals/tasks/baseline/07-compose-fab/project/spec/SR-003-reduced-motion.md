# SR-003: Reduced motion removes the FAB fade

Status: accepted · Applies to: `TaskFab`, `rememberReducedMotion()`

## Decision
When the system animation scale is 0 (user turned animations off or chose
"Remove animations"), the FAB appears and disappears instantly
(`EnterTransition.None` / `ExitTransition.None`). Removal from the composition
(SR-001) still happens, immediately.

## Why
Android has no dedicated reduce-motion flag, so
`Settings.Global.ANIMATOR_DURATION_SCALE == 0` is the closest signal. Only a
value of exactly 0 counts; a slower or faster scale still plays the fade.

## Consequences
- The signal is read once per composition and is not observed live; a change
  in system settings applies on the next recomposition of the host screen.
- The detection lives in `ReducedMotion.kt` so any future animation reuses it.
- No tests yet: the project has no test setup. Add a Compose UI test for
  SR-001 (hidden FAB gets no click) and SR-003 once one exists.
