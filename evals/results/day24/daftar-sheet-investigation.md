# Task A: Why the Day 24 `operation-sheet.tsx` motion window was 5 active frames (~67 ms)

Date: 2026-12-10 · Branch: `kinetia-2.0` · Phone: `SERIAL_REDACTED` (`Pacman` / `A142`) · Daftar worktree: `<DAFTAR_DIR>\daftar-blind2` (read-only, untouched).

## Summary of measured root causes

The 67 ms (`5`-frame) window in `evals/results/day24/daftar-sheet.mp4` is explained by three measured facts working together (not dropped frames):

1. **`operation-sheet.tsx` does not use Kinetia's `380 ms` sheet token:** it renders React Native's native `<Modal animationType="slide">`, which uses Android's built-in window slide animation rather than Reanimated or Kinetia tokens.
2. **All three Android animation scales on the phone are set to `0.5` (not `1.0`):** Android plays the native modal slide at 2× speed (half duration, ~108 ms open / ~114 ms close).
3. **120 Hz display vs 60 fps analyzer cap:** the screen runs at `120.00001 Hz` and `screenrecord` encoded **14 consecutive ~8.3 ms frames** during open and **15 consecutive ~8.3 ms frames** during close, but `analyze_recording.mjs` resamples to `DEFAULTS.maxFps = 60` (halving the frame count to ~6 frames) and trims soft edge frames via `motionThreshold = 0.15 * peak`, leaving `5` frames (`< 8`, so `capture_adequate` is `SKIPPED`).

---

## 1. Exact open/close animation code in `daftar-blind2` (read-only)

- `<DAFTAR_DIR>\daftar-blind2\src\components\v4\operation-sheet.tsx:34`:
  ```tsx
  <Sheet visible={operation !== null} onClose={closeOperation} title={t('newOperation')}>
  ```
- `<DAFTAR_DIR>\daftar-blind2\src\components\v4\primitives.tsx:95-126` (animation call at line `109`, backdrop close at line `111`):
  ```tsx
  <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
    <View className="flex-1 justify-end">
      <Pressable accessibilityLabel="close" className="absolute inset-0 bg-black/40" onPress={onClose} />
  ```
- **Library call:** React Native built-in `Modal` (`animationType="slide"`).
- **Duration / spring / easing in JS:** none declared (delegated to Android's native `Modal` slide animation).
- **Uses Kinetia tokens?** **No.** A read-only search across all `*.ts` / `*.tsx` files in `<DAFTAR_DIR>\daftar-blind2\src` found `0` matches for `motion-ease-in`, `easeIn`, `motion-tokens`, `0.42, 0, 1, 1`, or `kinetia`.

## 2. Phone animation scales (read-only, untouched)

Command: `adb shell settings get global <key>` on `SERIAL_REDACTED`:

| Setting | Value | Equal to `1.0`? |
|---|---|---|
| `window_animation_scale` | `0.5` | **No** (`0.5` — halves native window/Modal animation duration) |
| `transition_animation_scale` | `0.5` | **No** |
| `animator_duration_scale` | `0.5` | **No** |

None of these settings were changed.

## 3. Screen refresh rate (`adb shell dumpsys display`)

- Active display mode: `mActiveModeId=2` (`width=1084`, `height=2412`, **`fps=120.00001`**, `vsync=120.00001`, `renderFrameRate=120.00001`).
- Supported modes: `id=1` (`60.0 Hz`), `id=2` (`120.00001 Hz`, active/default), `id=3` (`90.0 Hz`).
- Exact `ffprobe -show_frames` timestamps on `evals/results/day24/daftar-sheet.mp4` (`38` encoded frames total):
  - **Open:** `14` consecutive encoded frames from `pts=0.4332s` to `pts=0.5409s` (`108 ms`, frame deltas `5.0–10.8 ms`, ~120 Hz — no dropped burst).
  - **Hold:** 1 gap from `0.5409s` to `3.4388s` (`dt = 2.8979 s`, static screen under VFR).
  - **Close:** `15` consecutive encoded frames from `pts=3.4388s` to `pts=3.5532s` (`114 ms`, frame deltas `5.7–10.6 ms`, ~120 Hz — no dropped burst).

## 4. How `analyze_recording.mjs` decides the motion window and threshold test (read-only)

- **Window logic (`skills/kinetia/scripts/analyze_recording.mjs`):**
  - Resampling rate: `chooseFps()` (lines `105–111`) clamps to `DEFAULTS.maxFps = 60` (line `14`).
  - Per-frame activity (`diffFrames`, lines `146–163`): fraction of `320 px`-wide grayscale pixels changing by more than `DEFAULTS.pixelThreshold = 8` (line `18`).
  - Threshold (`analyzeSamples`, lines `244–258`): `peak = percentile(above, 0.9)` (`peakPercentile = 0.9`, line `33`), `motionThr = DEFAULTS.motionThreshold * peak` (`0.15 * peak`, line `19`), `active[i] = i > 0 && activity[i] > motionThr`.
  - Window bounds: `first = active.findIndex(Boolean)` (line `257`), `last = active.lastIndexOf(true)` (line `258`), `windowFrames = last - first + 1` (line `276`).
  - Adequacy gate (line `280`): `capture_adequate` is `SKIPPED` whenever `windowFrames < DEFAULTS.minWindowFrames` (`8`, line `27`).
- **Measured effect of lowering `--motion-threshold` on `daftar-sheet.mp4` at default `60 fps` (read-only, analyzer untouched):**

| `--motion-threshold` | Open window (`0.35–0.75 s`) | Open frames | Open `capture_adequate` | Close window (`3.35–3.56 s`) | Close frames | Close `capture_adequate` |
|---:|---|---:|---|---|---:|---|
| `0.15` (default) | `450–517 ms` | `5` | `SKIPPED` | `3467–3533 ms` | `5` | `SKIPPED` |
| `0.05` | `433–517 ms` | `6` | `SKIPPED` | `3467–3533 ms` | `5` | `SKIPPED` |
| `0.01` | `433–517 ms` | `6` | `SKIPPED` | `3467–3550 ms` | `6` | `SKIPPED` |
| `0.001` | `433–517 ms` | `6` | `SKIPPED` | `3467–3550 ms` | `6` | `SKIPPED` |

- **Control measurement at native `120 fps` (`--fps 120`, default `--motion-threshold 0.15`, read-only):**
  - Open (`0.35–0.75 s`): `442–525 ms`, **`11` frames**, `capture_adequate: PASS`, `still_runs: PASS` (`runs: []`).
  - Close (`3.35–3.56 s`): `3458–3533 ms`, **`10` frames**, `capture_adequate: PASS`, `still_runs: PASS` (`runs: []`).

The analyzer was **not** modified. Proposals for `maxFps` (120 Hz devices) and scale-check warnings go into [GEMINI_SUGGESTIONS.md](GEMINI_SUGGESTIONS.md).

---

# Task B: Denser capture — 5 takes of open + ~0.6 s hold + close

Date: 2026-12-10 · Phone: `SERIAL_REDACTED` (`Pacman` / `A142`, `window_animation_scale=0.5`, `120 Hz`, Expo Go 58.0.6 dev mode loading untouched `<DAFTAR_DIR>\daftar-blind2`).

## Exact commands (same sequence across all 5 takes)

All 5 takes used the exact same sequence inside one `adb shell` session (open FAB `Nouvelle opération` at `976 2266` after `0.4 s`, hold `0.6 s`, close via dimmed backdrop at `540 200`, settle `0.8 s`), varying only `screenrecord` capture flags:

1. **Take 1 (`default`):**
   ```bash
   adb -s SERIAL_REDACTED shell 'screenrecord --time-limit 4 /sdcard/kinetia-take1.mp4 >/dev/null 2>&1 & pid=$!; sleep 0.4; input tap 976 2266; sleep 0.6; input tap 540 200; sleep 0.8; wait $pid'
   ```
2. **Take 2 (`--bit-rate 12000000`):**
   ```bash
   adb -s SERIAL_REDACTED shell 'screenrecord --time-limit 4 --bit-rate 12000000 /sdcard/kinetia-take2.mp4 >/dev/null 2>&1 & pid=$!; sleep 0.4; input tap 976 2266; sleep 0.6; input tap 540 200; sleep 0.8; wait $pid'
   ```
3. **Take 3 (`--size 540x1206`):**
   ```bash
   adb -s SERIAL_REDACTED shell 'screenrecord --time-limit 4 --size 540x1206 /sdcard/kinetia-take3.mp4 >/dev/null 2>&1 & pid=$!; sleep 0.4; input tap 976 2266; sleep 0.6; input tap 540 200; sleep 0.8; wait $pid'
   ```
4. **Take 4 (`--size 540x1206 --bit-rate 12000000`, own choice #1):**
   ```bash
   adb -s SERIAL_REDACTED shell 'screenrecord --time-limit 4 --size 540x1206 --bit-rate 12000000 /sdcard/kinetia-take4.mp4 >/dev/null 2>&1 & pid=$!; sleep 0.4; input tap 976 2266; sleep 0.6; input tap 540 200; sleep 0.8; wait $pid'
   ```
5. **Take 5 (`--bit-rate 4000000`, own choice #2):**
   ```bash
   adb -s SERIAL_REDACTED shell 'screenrecord --time-limit 4 --bit-rate 4000000 /sdcard/kinetia-take5.mp4 >/dev/null 2>&1 & pid=$!; sleep 0.4; input tap 976 2266; sleep 0.6; input tap 540 200; sleep 0.8; wait $pid'
   ```

## Comparison table (default analyzer thresholds, no tuning)

| Take | Capture flags (resolution) | `ffprobe` duration | Encoded frames (`nb_frames`) | Open `--window` | Open active / still / `capture_adequate` | Close `--window` | Close active / still / `capture_adequate` |
|---|---|---:|---:|---|---|---|---|
| Take 1 | `default` (`1084×2412`) | `1.031 s` | `35` | `0.19-0.43` | `5` active / `0` still / `SKIPPED` (`290–357 ms`) | `0.84-1.03` | `6` active / `0` still / `SKIPPED` (`923–1007 ms`) |
| Take 2 | `--bit-rate 12000000` (`1084×2412`) | `1.070 s` | `37` | `0.24-0.48` | `6` active / `0` still / `SKIPPED` (`323–407 ms`) | `0.89-1.07` | `5` active / `0` still / `SKIPPED` (`973–1040 ms`) |
| Take 3 | `--size 540x1206` (`540×1206`) | `0.798 s` | `36` | `0.04-0.26` | `5` active / `0` still / `SKIPPED` (`123–190 ms`) | `0.62-0.80` | `5` active / `0` still / `SKIPPED` (`703–770 ms`) |
| Take 4 | `--size 540x1206 --bit-rate 12000000` (`540×1206`) | `1.009 s` | `36` | `0.24-0.48` | `6` active / `0` still / `SKIPPED` (`323–407 ms`) | `0.84-1.01` | `4` active / `0` still / `SKIPPED` (`923–973 ms`) |
| **Take 5 (kept as v2)** | **`--bit-rate 4000000` (`1084×2412`)** | **`1.080 s`** | **`37`** | **`0.27-0.51`** | **`7` active / `0` still / `SKIPPED` (`353–453 ms`)** | **`0.87-1.08`** | **`6` active / `0` still / `SKIPPED` (`953–1037 ms`)** |

## Outcome and kept artifacts

- **No take reached 8 active frames per window** at default analyzer settings (`maxFps = 60`, `motionThreshold = 0.15`). Best count: **Take 5 (`--bit-rate 4000000`) with `7` active frames open and `6` active frames close** (`0` still frames inside each isolated window). Thresholds were **not** tuned to pass.
- **Kept locally (never pushed):** Take 5 was saved as `evals/results/day24/daftar-sheet-v2.mp4` with `daftar-sheet-v2.events.json`, `report.json`, `sheet.png` (`42` tiles at `step=1`, `1,221,907` bytes), and `sheet.index.json`. Takes 1–4 `.mp4` files were deleted from disk immediately (privacy: clips show shop ledger names and balances).
- **Note on full-clip `report.json` (`daftar-sheet-v2.mp4`):** Full-clip analyzer exited `1` with `POSSIBLE FREEZE OR STUTTER: still frames 28-56 (467-933 ms)` (`capture_adequate: PASS`, `sourceFps: 34.27`, `windowFrames: 42`, `single_motion: PASS` because the `517 ms` open-hold gap is below `maxGapMs = 600 ms`). Visually confirmed in `sheet.png`: tiles `0–6` are the open slide, tiles `7–35` (red-bordered `frames 28–56`) are the intentional ~0.5–0.6 s pause while the sheet waits open for the backdrop close tap, and tiles `36–41` are the close slide. Neither claims jank is real nor fake (Expo Go dev mode, `window_animation_scale=0.5`).
