# SR-001: FAB leaves the composition after its exit

Status: accepted · Applies to: `TaskFab` in `Fab.kt`

## Decision
When `visible` becomes false, the FAB fades out and is then removed from the
composition (`AnimatedVisibility` with `fadeIn` / `fadeOut`).

## Why not `Modifier.alpha`
`alpha(0f)` changes only how the node is drawn. The node stays in the layout and
keeps its pointer-input handlers, so an invisible button still takes taps. Users
trigger "add task" on an empty spot. Screen readers (TalkBack) can also still
focus it. Visibility that must also mean "not interactive" is a composition
question, not a drawing question.

## Consequences
- Taps and accessibility focus stop once the exit finishes.
- During the fade-out (about 300 ms by default) the button is still tappable.
  Accepted: it is still visible, so a tap is not a surprise.
- The layout space is freed; nothing below should depend on the FAB's size.
