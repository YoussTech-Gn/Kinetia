# Daftar operation sheet recording, Day 24 (2026-12-10)

Status: **NOT_TESTED**

## Missing prerequisite

- `adb devices -l` (run on host, 2026-12-10) returned an empty device list (`List of devices attached` with no serials).
- Physical phone `SERIAL_REDACTED` was not connected, no emulator was attached, and no Expo Go session running `operation-sheet.tsx` was reachable.

## Not run

- `record_android.sh` (≥ 3 s clip of `operation-sheet.tsx` opening and closing): `NOT_TESTED`.
- `ffprobe` duration check and `analyze_recording.mjs` (`report.json`, `sheet.png`, `sheet.index.json`): `NOT_TESTED`.
- Reduced-motion execution, RTL execution, and quantity bottom sheet: `NOT_TESTED`.
- Note on Expo Go dev mode: when a device recording is run later, state explicitly whether the clip came from Expo Go dev mode (not a release build), because dev builds can explain stutter and cannot alone prove real or fake jank.
