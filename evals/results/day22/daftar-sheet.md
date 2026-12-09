# Daftar quantity sheet recording (2026-12-09)

`record_android.sh` was not run. `analyze_recording.mjs` was not run. There are no frame numbers.

`adb devices -l` listed one device: `emulator-5554` (`sdk_gphone16k_x86_64`). Serial `SERIAL_REDACTED` from the day 21 note was not in the list. Device Manager showed no Android phone. The USB devices present were a webcam, laptop audio, and Bluetooth.

Reduced-motion execution: NOT_TESTED. RTL execution: NOT_TESTED. The emulator was showing `com.yousstech.focussession.trial`, not the Daftar sheet, and it was not used as a substitute for the phone.

The sheet to record, when the phone is attached, is `QuantityBottomSheet` opened from a fractional-unit goods chip on `src/app/entry/new.tsx` in worktree `<DAFTAR_DIR>\daftar-blind2`, commit `20763c5`.
