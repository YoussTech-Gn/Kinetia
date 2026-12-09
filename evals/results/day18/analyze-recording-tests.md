# Analyzer tests, Day 18 (2026-12-09)

Command: `node --test tools/analyze_recording.test.mjs`

The portable 4.4.1 binary was prepended to `PATH` for the second run only. It was not installed globally.

## ffmpeg 9.1-full_build-www.gyan.dev

Rate flag: `-fps_mode`.

```text
ℹ tests 20
ℹ pass 20
ℹ fail 0
ℹ skipped 0
```

## ffmpeg 4.4.1-essentials_build-www.gyan.dev

`ffmpeg -h full` listed `-vsync` and did not list `-fps_mode`. Rate flag: `-vsync`.

```text
ℹ tests 20
ℹ pass 20
ℹ fail 0
ℹ skipped 0
```
