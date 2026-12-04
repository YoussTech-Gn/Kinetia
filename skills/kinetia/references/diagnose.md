# Diagnose motion

Record the trigger, starting state, expected destination and actual result before changing timing. Use the [spec record](spec-record.md) to keep the same test across revisions.

| Symptom | Before | After | How to check |
|---|---|---|---|
| Too much bounce | A loose spring drives a frequent control. | Try the existing snappy preset for a non-bouncing step from rest [K34]. | Record the first peak, then repeat with release velocity. |
| Unrelated elements fade | A parent opacity change dims the entire screen. | Keep persistent content mounted. Fade only the changed label, or change it immediately. | Compare unchanged regions frame by frame. |
| A panel jumps when reversed | A close animation restarts from the fully open pose. | Retarget the existing transition or spring from its current value [K34] [K38]. | Reverse during entry and compare consecutive positions. |
| A menu grows from the wrong edge | Its origin stays at the top after placement flips. | Measure the attachment before transforming the final layout [K05]. | Flip placement and test both text directions. |
| A closed drawer remains reachable | Only translation hides it, so removing travel reveals it. | Bind visibility, interaction and accessibility to the closed state. Keep focus on a visible control. | Enable reduced motion and navigate past the closed drawer. |
| A disabled button looks active | A press animation writes `opacity: 1` on the same view and overrides the static disabled opacity. | Dim the disabled state on a plain parent view, outside the animated style. | Compare the enabled and disabled frames at rest. |
| Two list rows stay open | Each swipeable row keeps its own state. | Keep one open row; close it when another opens or the list scrolls [K43]. | Open two rows in a row and count open rows. |
| A colour shows behind a closed row | The row surface is translucent over its hidden action. | Add an opaque backing with the row's radius; reveal the action only with travel. | Drag the row the other way and inspect the exposed area. |
| The tail of a list feels slow | Each sibling adds an uncapped delay. | Bound the gap using the [stagger budget](physics.md#stagger) or animate a smaller group. | Compare the first start with the last finish on a long list. |

## Review protocol

1. Record the original interaction and note platform, direction, motion preference and build type.
2. Reverse midway, then trigger the same action rapidly. Check the final state, focus and duplicate side effects. A correct endpoint alone cannot rule out a jump.
3. Resize or rotate during motion. Verify the new bounds, attachment and hit targets. Repeat in RTL.
4. Enable reduced motion, restart if the runtime reads it at launch [K35], and repeat. Confirm that meaning and controls survive.
5. Change one cause and replay the same sequence. Save observations separately from hypotheses. Mark missing runs `NOT_TESTED` and report any remaining failure.
