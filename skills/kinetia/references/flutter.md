# Flutter

Pick the smallest widget that expresses the motion. The decision pattern was studied in flutter-animations [K62]. The rules below are written from the Flutter API docs.

## Need to tool

| Need | Smallest tool |
|---|---|
| A property follows a new value | An implicit `Animated*` widget. Do not add a controller for this |
| Play, reverse, stop, or fling | One `AnimationController` [K76] |
| The same child continues onto the next route | `Hero` with the same tag on both routes |
| Stagger | `Interval` curves on that single controller [K78] |
| A spring | `SpringDescription` with the token triple [K69] |

## Constraints

Create the controller in `State.initState` and call `dispose` from `State.dispose`. After `dispose` the controller is not usable, and disposing it twice is an error [K76], [K77]. One controller per motion, not one per row. An `Interval` stays at 0 until `begin` and reaches 1 at `end`, so several intervals share one duration [K78]. Keep that duration inside the stagger cap token.

`timeDilation` slows animations to help during development [K71]. Do not ship a change to it. Use it only as a local slow-down while you record, then restore it before the build you test.

`MediaQuery.disableAnimationsOf` returns `MediaQueryData.disableAnimations`, or false when no `MediaQuery` is above the caller [K70]. When it is true, skip the motion and apply the reduced state. Do not invent a second flag.

`Curves.elasticOut` is an oscillating curve that overshoots its bounds [K79]. Do not use it for utility UI. Use a token curve or a spring preset. An overshoot is allowed only when the Intent names it.

## Springs

`SpringDescription` takes mass, stiffness and damping. That damping is the coefficient, not zeta. The mapping onto the shared triple is in [tokens.md](tokens.md) [K69]. Do not add a new number.

## What to run, and what you did not see

Run `dart format`, `flutter analyze` and the project tests when the Flutter SDK is available. A command that did not run is `NOT_TESTED`. State what is visually unverified: a green analyzer is not a recording of the motion.
