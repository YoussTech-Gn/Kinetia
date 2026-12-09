# SR-002: Settings row does not animate

Status: accepted · Applies to: `SettingsRow` in `Fab.kt`

## Decision
`SettingsRow` has no enter, exit, or state animation. It renders at once.

## Why
It is a static list item the user scans and taps repeatedly. Motion there adds
delay and noise with no information. Motion is kept for the FAB, whose
appearance signals a change of context.

## Consequences
- Do not wrap it in `AnimatedVisibility`, `animate*AsState`, or `animateContentSize`.
- Reduced motion (SR-003) needs no special case for this row.
