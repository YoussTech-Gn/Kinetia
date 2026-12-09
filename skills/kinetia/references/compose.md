# Jetpack Compose

Pick the smallest API that expresses the motion and what happens to the content afterward. The decision pattern was studied in compose-animations [K61]. The rules below are written from the Android docs.

## Need to API

| Need | Smallest API | What happens to the content |
|---|---|---|
| Show or hide, then leave the tree | `AnimatedVisibility` | Removed and disposed after the exit finishes [K73] |
| One value follows state | `animate*AsState` | Stays composed. An alpha change also keeps the layout slot [K72] |
| Several values share one state | `updateTransition` | They start and finish with that state |
| Only the size changes | `animateContentSize` | The content stays; the size eases |
| Swap one piece of content for another | `AnimatedContent`, or `Crossfade` when a fade is enough | See the identity rules [K74] |
| Reverse from the current value | `Animatable` with a spring spec | See Interrupt [K65] |

## Lifecycle

Changing alpha keeps the composable in composition, still occupying its space. Accessibility services can still treat it as present. `AnimatedVisibility` waits until the built-in and custom exit animations finish, then removes the content from the tree and disposes it [K72], [K73].

`CapturedAnimatedVisibility` is the other shape: the child leaves composition immediately and the exit plays a captured frame, so it does not stay live or receive input [K75]. Use it only when the data must be cleared before the exit ends. Otherwise use `AnimatedVisibility`.

## Identity

`AnimatedContent` looks up the incoming and outgoing content through the content lambda, so that lambda must read `targetState` when it decides what to show [K74]. If many changes of the target should not each start a transition, pass `contentKey`. A transition runs when the key changes. Two targets that share a key do not animate. After the content transform finishes, the outgoing content is disposed [K74].

## Interrupt

The Spec Record `Interrupt` field says what the person sees if they reverse mid-way. Drive that with `Animatable`, and use a spring spec: a spring keeps velocity when the target changes, so the motion continues from the current value instead of restarting [K65].

## Springs and reduced motion

Copy the Kotlin tokens. Compose's `spring` takes a damping ratio and a stiffness and has no mass argument. The mapping onto the shared damping / stiffness / mass triple is in [tokens.md](tokens.md) [K66], [K67]. Do not add a new duration or a new stiffness.

`MotionDurationScale.scaleFactor` of 0 finishes the animation on the next frame [K68]. That page does not document a `Settings.Global` lookup. Do not add one from a secondary article.

Horizontal travel uses `motionDir` from the token file. No new number.
