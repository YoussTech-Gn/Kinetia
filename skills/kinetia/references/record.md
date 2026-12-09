# Recording

Use a recording when the claim is about smoothness, a freeze, a stutter or a jump. The probe still answers geometry. This page is the path that answers pixels.

Commands:

- Web: [record_web.mjs](../scripts/record_web.mjs), then [analyze_recording.mjs](../scripts/analyze_recording.mjs).
- Android: [record_android.sh](../scripts/record_android.sh), then the same analyzer.

The Playwright MCP cannot record video. `record_web.mjs` uses the Playwright library that already ships with this skill.

## Web

Fixed viewport, no cursor overlay, and no animated chrome in the shot. Changed pixels outside the moving element count as motion.

Leave a quiet pad of at least 300 ms before the trigger and after the motion settles [K80]. The analyzer estimates its noise floor from those pads.

Close the browser context when the shot is done. Playwright finishes the file only then. The script closes the context in a `finally` block so a failed click still finalizes the video.

The sidecar `<video>.events.json` uses video milliseconds:

```json
{ "clock": "video_ms", "events": [{ "name": "trigger", "t": 0 }, { "name": "interrupt", "t": 0 }] }
```

`record_web.mjs` stores `created` as `Date.now()` immediately after `newPage()`. Video time 0 is not that stamp. On 2026-12-09, Playwright 1.65.2 and Chromium 159.0.8154.6, five recordings of a full-screen color change measured the gap [K81]. The offset is `(page Date.now() at the color change) - created - (video timestamp of the first frame of that color)`. A positive value means video time 0 is after `created`. The first video frame was at 0 ms in every run, and the frame step was 40 ms. The first launch read 205 ms on the green change and 231 ms on the red change. The next four launches read 41, 43, 47 and 49 ms on green, and 64, 67, 67 and 70 ms on red. Those runs do not share one millisecond, so the script does not subtract a constant. The sidecar still has `"status": "UNVERIFIED"` because that field means this clip did not measure its own offset. Do not treat the sidecar times as frame-accurate. The analyzer searches around `--interrupt-at` for that reason.

## Android

`adb` must already be on the path. The script does not install it. If `adb` is missing it prints that and exits.

The recording and both taps run in one `adb shell` session. Taps sent from the host while `screenrecord` runs in another session can produce an empty file [K63]. The script checks that the pulled file is non-empty.

The second tap is the interrupt, scheduled 80 ms after the trigger [K80]. That is the same reversal delay the web probe uses. It was not re-timed on a device for this page.

## Gotchas

These figures come from the verify-ui-motion documentation [K63]. They were not re-measured here.

- A `uiautomator dump` takes about 3.5 s [K63]. Do not use it to time a gesture.
- A mobile-MCP recorder at about 10 fps is too coarse to judge a short motion [K63]. The analyzer skips a window with too few frames.
- Metro dev builds run 2 to 4 times slower than a release build [K63]. Do not quote a dev recording as the release duration.
- `window_animation_scale` does not slow JavaScript animations.
- Compare the same repro before and after a fix. A different tap is not evidence.
- Read geometry and frame numbers, not a general impression of the clip.

## Flags

`--holds A-B[@end]` declares a hold in milliseconds from the first moving frame. A hold is a claim. It never deletes a freeze somewhere else. `--hold-source` is the code location. Without it, a result that only passes because of a hold stays short of `PASS`.

`--interrupt-at` is the video time of the second input, in milliseconds. `--window A-B` limits the analysis to one motion, in seconds.

The report's `parameters` object is the value of every tunable default for that run. The starting values live in one `DEFAULTS` object in the script. Motion threshold 0.15 and still factor 0.20 are the figures taken from the same documentation [K63]. The other starting values are unmeasured. The synthetic clips in `tools/analyze_recording.test.mjs` passed without changing them.

## What the tests changed

No `DEFAULTS` value was changed. The synthetic clips passed with the starting values. One variable-rate fixture needed a longer timestamp gap than the design's example, because the first resampled sample is the change and the rest of a short gap stayed under the freeze line. The threshold was not edited. The lengths are in `docs/STATUS.md`.
