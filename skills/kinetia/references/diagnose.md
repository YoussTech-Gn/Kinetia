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
| A flipped menu jumps while closing | The placement (above or below) is recomputed or reset when the close starts. | Freeze the placement for the whole exit; recompute on the next open. | Open the flipped menu, close and reopen within 100 ms; run the probe on it. |
| A colour shows behind a closed row | The row surface is translucent over its hidden action. | Add an opaque backing with the row's radius; reveal the action only with travel. | Drag the row the other way and inspect the exposed area. |
| A menu grows from the wrong corner in RTL, only in the production build | The build rewrote `:dir(rtl)` to `:lang(...)` selectors [K55], so the rule follows `lang`, not `dir`. | Mirror the pivot with `--motion-dir` ([web.md](web.md#pivots-and-direction-prefer-the-token-to-dir)). | Search the built CSS for `:lang(`; run the probe with `--rtl` on the build. |
| The list stops when a scroll starts on a row | The row's horizontal pan activates on a short or diagonal drag, also toward a side with no action. | Raise the horizontal threshold (about 24 pt) and switch off the direction with no action while the row is closed [K43] [K45]. | Scroll from a row, straight and diagonal; compare finger travel with list travel. |
| A tap or drag on a row opens its page while another row is open | The row's press handler sees the touch before the open row closes, and a long sideways drag inside the row still ends as a press. | Let the first touch only close the open row; claim any clearly sideways move so the press is cancelled. | Open a row, tap another; drag a closed row sideways and release. |
| Buttons collapse into one line after adding a pressed style | NativeWind v4 drops a function `style` on `Pressable` [K47]. | Keep layout in a static style; put the pressed look on a child. | Open each screen that uses the control and look at it at rest. |
| The tail of a list feels slow | Each sibling adds an uncapped delay. | Bound the gap using the [stagger budget](physics.md#stagger) or animate a smaller group. | Compare the first start with the last finish on a long list. |
| A button pulses forever | An opacity or scale loop is set to infinite on a control that is not waiting. | Remove the loop, or keep it only on a loader and say so [K57]. | stylelint `kinetia/infinite-pulse`. |
| Everything blurs in | Blur is applied on 3 or more components [K57]. | Blur only the one surface that sits behind a dialog. | `tools/slop_check.mjs` count for `blur-everywhere`. |
| Every card grows on hover | 3 or more `:hover` rules use `scale` [K57]. | Keep a press response on one control. | stylelint `kinetia/hover-scale`. |
| Two lists stagger in | 2 or more lists delay children with `:nth-child` [K57]. | Stagger one rare reveal, or leave the second list still. | `slop_check.mjs` count for `stagger-spam`. |
| A utility control bounces | The easing's control point leaves the 0 to 1 range [K57]. | Use the ease-out token, or mark a celebrate with `/* kinetia-allowed: overshoot */`. | stylelint `kinetia/bouncy-utility`. |
| The same fade repeats | 4 or more blocks share one opacity keyframe [K57]. | Fade the one region that changed. | `slop_check.mjs` count for `uniform-fade-in`. |
| Static text moves on load | A heading or paragraph has an animation and no state class [K57]. | Leave resting text still. Animate it only when a person opens it. | `slop_check.mjs` count for `motion-on-mount`. |

## Review protocol

1. Record the original interaction and note platform, direction, motion preference and build type.
2. Reverse midway, then trigger the same action rapidly. Check the final state, focus and duplicate side effects. A correct endpoint alone cannot rule out a jump.
3. Resize or rotate during motion. Verify the new bounds, attachment and hit targets. Repeat in RTL.
4. Enable reduced motion, restart if the runtime reads it at launch [K35], and repeat. Confirm that meaning and controls survive.
5. Change one cause and replay the same sequence. Save observations separately from hypotheses. Mark missing runs `NOT_TESTED` and report any remaining failure.

## Performance ladder

Use it when motion exists and stutters. Go in order; stop at the first step that explains it, change one thing, then repeat the same recording.

1. **Reproduce on the target build.** Debug builds and dev servers are slower than release; a stutter seen only there is `PARTIAL` evidence.
2. **Measure, do not feel.** Record the run (L4) or take a performance trace. Note frame intervals against the table in [physics.md](physics.md#frame-intervals).
3. **Name what animates.** `transform` and `opacity` are cheap; layout and paint properties are not.
4. **Check the other thread.** During the motion, is JavaScript (or the main thread) busy with a rerender, a layout read or a timer? The animation must not wait for it.
5. **Cut the work.** Fewer animated items, smaller layers, no blur or large shadows animating, no `will-change` left on.
6. **Move it off the busy thread.** Compositor properties on web; UI-thread worklets on React Native.
7. **Repeat the recording** with the same trigger and viewport and compare. A different repro is not evidence.

This ladder is Kinetia's own ordering from general practice; it is not copied from another skill.
