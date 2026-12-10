# Daftar operation sheet recording, Day 24 (2026-12-10)

Status: **PARTIAL** (≥ 3 s open + hold + close clip recorded on physical phone and analyzed with contact sheet; Expo Go dev mode — not a release build; reduced-motion, RTL, quantity sheet, and mid-flight reversal are `NOT_TESTED`).

## Device and setup

- **Phone (`adb devices -l`):** `SERIAL_REDACTED` (`product:Pacman`, `model:A142`, `device`, `1084×2412`).
- **App / screen:** Daftar (`<DAFTAR_DIR>\daftar-blind2`, `git status` clean and untouched), home operation sheet `src/components/v4/operation-sheet.tsx` ("Nouvelle opération").
- **Runtime:** **Expo Go 58.0.6 dev mode** connected to local Metro on port `8081` via `adb reverse tcp:8081 tcp:8081` (NOT a release APK).
- **Controls tapped:** Open FAB `Nouvelle opération` at pixel `(976, 2266)`; dimmed backdrop close area at pixel `(540, 200)`. Amount stayed `0 FCFA`; `Valider l'opération` stayed disabled; no ledger row was saved.
- **Privacy note before any future push:** `daftar-sheet.mp4` and `sheet.png` show the shop ledger names and balances behind the sheet (saved locally on `kinetia-2.0`; no push performed).

## Why unmodified `record_android.sh` fell under 3 s

- Unmodified `skills/kinetia/scripts/record_android.sh <out> 976 2266` (run via Git Bash with `MSYS_NO_PATHCONV=1 ANDROID_SERIAL=SERIAL_REDACTED`) exited `0` (`651,346` bytes) but `ffprobe` reported **`0.521256 s`** — **under 3 s, so it does not count for G2**.
- Reason (measured): `record_android.sh` taps the same `(X, Y)` twice 80 ms apart (`input tap $X $Y; sleep 0.08; input tap $X $Y`), which opens `operation-sheet.tsx` once and never taps the backdrop to close it; Android `screenrecord` VFR then stops emitting frames once the screen becomes static.

## Open + hold + close recording (≥ 3 s)

Recorded in one `adb shell` session using the same single-session `screenrecord` pattern (`screenrecord --time-limit 7`, open tap `(976, 2266)` at `0.5 s`, `sleep 3.0`, backdrop close tap `(540, 200)` at `3.5 s`, `sleep 1.2`, `wait $pid`):

- **Video:** `evals/results/day24/daftar-sheet.mp4` (`1,032,617` bytes, `1084×2412`, VFR, `38` encoded frames, `avg_frame_rate = 10.67 fps`)
- **Sidecar events:** `evals/results/day24/daftar-sheet.events.json` (`offset.status = UNVERIFIED`)
- **`ffprobe` duration:** **`3.561689 s`** (≥ 3 s)
- **Contact sheet visually checked (`evals/results/day24/sheet.png`, `1,265,085` bytes, `93` tiles, `sheet.index.json`):**
  - Tile 0 (`frame 27`, `450 ms`): Home screen (`+` FAB visible).
  - Tile 1 (`frame 29`, `483 ms`): `Nouvelle opération` sheet sliding up in frame.
  - Tiles 2–90 (`frames 31–207`, `517–3450 ms`): `Nouvelle opération` sheet visibly open in frame during the `2,950 ms` hold.
  - Tile 91 (`frame 209`, `3483 ms`): `Nouvelle opération` sheet sliding down off-screen.
  - Tile 92 (`frame 211`, `3517 ms`): Home screen restored (`+` FAB visible).

## Analyzer results (`evals/results/day24/report.json`)

Command:
```bash
node skills/kinetia/scripts/analyze_recording.mjs evals/results/day24/daftar-sheet.mp4 --sheet --out evals/results/day24/report.json --out-dir evals/results/day24
```
Exit code: `0`. Stdout:
```text
no freeze or stutter in window 450-3533 ms
```

| Check | Result | Evidence |
|---|---|---|
| `capture_adequate` | `PASS` | `sourceFps: 10.67`, `analysisFps: 60`, `windowFrames: 186` |
| `single_motion` | `SKIPPED` | `PARTIAL mapped to SKIPPED: window spans more than one motion; pass --window A-B for the exact repro` (`longestGapMs: 2950`, the open hold between open and close) |
| `still_runs` | `PASS` | `runs: []`, `isolatedStillFrames: 0` |
| `artifact_integrity` | `PASS` | `sheet.png` (`1,265,085` bytes, `93` tiles, `drawbox: true`) + `sheet.index.json` |
| `interrupt_jump` | `SKIPPED` | `no --interrupt-at` |
| `duration` | `SKIPPED` | `no --expect-ms` |
| `hold_*` | `NOT_APPLICABLE` | no `--holds` |

Sub-window checks (run separately on the same clip, without overwriting `report.json`):
- **Open window (`--window 0.35-0.65`):** `450–517 ms` (`5` active frames: `27–31`, `0` still frames; `single_motion: PASS`, `capture_adequate: SKIPPED` because 5 frames < 8-frame minimum, exit `0`).
- **Close window (`--window 3.40-3.56`):** `3467–3533 ms` (`5` active frames: `208–212`, `0` still frames; `single_motion: PASS`, `capture_adequate: SKIPPED` because 5 frames < 8-frame minimum, exit `0`).

## Expo Go dev-mode note (do not claim jank is real or fake)

- This clip was recorded in **Expo Go 58.0.6 dev mode** (Metro dev bundle, JS warnings active), **not** a release build. Dev mode overhead can explain stutter or timing variation on Android, while the low average VFR frame rate (`10.67 fps` across the clip including the static hold) and 5-frame (`67 ms`) isolated open/close windows mean `capture_adequate` was `SKIPPED` on each isolated sub-window. Therefore this recording neither proves that jank is real nor proves that a release build is jank-free.

## Explicitly `NOT_TESTED`

- **Release APK / production build** recording of `operation-sheet.tsx`: `NOT_TESTED`.
- **Reduced-motion execution** (`TRANSITION_ANIMATION_SCALE=0`): `NOT_TESTED`.
- **RTL execution** (Arabic layout): `NOT_TESTED`.
- **Quantity bottom sheet** (from the Day 21 blind run): `NOT_TESTED`.
- **Mid-flight interruption (`--interrupt-at`)** during open/close: `NOT_TESTED`.
- **Device exit recording for Kinetia `--motion-ease-in` (G6/G15)** and **real-finger gesture release (G8)**: `NOT_TESTED`.
