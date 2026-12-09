# Video-clock offset (2026-12-09)

Playwright 1.65.2, Chromium 159.0.8154.6. Same order as `record_web.mjs`: `newContext` with `recordVideo` at 1280×720, then `created = Date.now()` immediately after `newPage()`.

The page turned black, then green at 500 ms, then red at 1000 ms. Offset = `(page Date.now() at the color) - created - (video timestamp of the first frame of that color)`. The first frame in every file was at 0 ms. The frame step was 40 ms.

## Runs

Cold launch, then four more in the same process pattern (a new browser each run).

| Run | Green host ms | Green video ms | Green offset ms | Red host ms | Red video ms | Red offset ms |
|---|---|---|---|---|---|---|
| 1 | 525 | 320 | 205 | 1031 | 800 | 231 |
| 2 | 523 | 480 | 43 | 1027 | 960 | 67 |
| 3 | 527 | 480 | 47 | 1027 | 960 | 67 |
| 4 | 521 | 480 | 41 | 1024 | 960 | 64 |
| 5 | 529 | 480 | 49 | 1030 | 960 | 70 |

Raw lines are the measurement script's stdout. Runs 4 and 5 were a second invocation, so their `run` field restarts at 1.

```text
{"run":1,"firstFrame":{"tMs":0,"label":"black"},"marks":[{"name":"black","hostFromCreate":23},{"name":"green","hostFromCreate":525},{"name":"red","hostFromCreate":1031}],"summary":{"green":{"hostFromCreate":525,"videoMs":320,"videoZeroMinusCreate":205},"red":{"hostFromCreate":1031,"videoMs":800,"videoZeroMinusCreate":231}}}
{"run":2,"firstFrame":{"tMs":0,"label":"black"},"summary":{"green":{"hostFromCreate":523,"videoMs":480,"videoZeroMinusCreate":43},"red":{"hostFromCreate":1027,"videoMs":960,"videoZeroMinusCreate":67}}}
{"run":3,"firstFrame":{"tMs":0,"label":"black"},"summary":{"green":{"hostFromCreate":527,"videoMs":480,"videoZeroMinusCreate":47},"red":{"hostFromCreate":1027,"videoMs":960,"videoZeroMinusCreate":67}}}
{"run":1,"firstFrame":{"tMs":0,"label":"black"},"summary":{"green":{"hostFromCreate":521,"videoMs":480,"videoZeroMinusCreate":41},"red":{"hostFromCreate":1024,"videoMs":960,"videoZeroMinusCreate":64}}}
{"run":2,"firstFrame":{"tMs":0,"label":"black"},"summary":{"green":{"hostFromCreate":529,"videoMs":480,"videoZeroMinusCreate":49},"red":{"hostFromCreate":1030,"videoMs":960,"videoZeroMinusCreate":70}}}
```
