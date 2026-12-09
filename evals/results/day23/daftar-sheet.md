# Daftar sheet recording (2026-12-09)

`adb devices -l` listed `SERIAL_REDACTED` (`product:Pacman`, `model:A142`, `device`) and `emulator-5554`. The recording used `ANDROID_SERIAL=SERIAL_REDACTED`.

The clip is the home operation sheet (`src/components/v4/operation-sheet.tsx`), opened by the control whose content description is "Nouvelle opération" at pixel 976, 2266. `record_android.sh` exited 0 on the second invocation. The first invocation's `adb pull` failed because Git Bash rewrote `/sdcard/kinetia-record.mp4`. The second invocation set `MSYS_NO_PATHCONV=1`.

`ffprobe` duration of the pulled file: 0.599 s. The script's `--time-limit` is 8. The file is not an 8 second clip. The sidecar offset status is `UNVERIFIED`.

`node skills/kinetia/scripts/analyze_recording.mjs evals/results/day23/daftar-sheet.mp4 --interrupt-at 480 --out evals/results/day23/report.json` exited 1. Stdout:

```text
POSSIBLE FREEZE OR STUTTER: still frames 27-29 (450-483 ms); POSSIBLE FREEZE OR STUTTER: still frames 31-34 (517-567 ms)
```

| Check | Result |
|---|---|
| capture_adequate | PASS (source 38.41 fps, analysis 60 fps, 15 window frames) |
| single_motion | PASS (longest gap 83 ms) |
| still_runs | FAIL (frames 27–29, 450–483 ms; frames 31–34, 517–567 ms, `at_reversal`) |
| interrupt_jump | SKIPPED (fewer than 4 active frames before the reversal) |
| duration | SKIPPED (no `--expect-ms`) |
| hold checks | NOT_APPLICABLE |
| artifact_integrity | NOT_APPLICABLE (no `--sheet`) |

The motion window is 350–583 ms (233 ms). The video is 1084×2412. The mp4 is not in the repo: the frame shows the shop ledger.

The amount on the sheet stayed 0. Validate is disabled at that amount (`operation-sheet.tsx`). Back dismissed the sheet. No ledger row was saved.

The quantity bottom sheet from the day 21 blind run was not the clip. Reduced-motion execution: NOT_TESTED. RTL execution: NOT_TESTED.

Expo Go 58.0.6 loaded `daftar-blind2` from Metro on port 8081. That Metro process was still running when this note was written. The worktree `git status` was clean.
