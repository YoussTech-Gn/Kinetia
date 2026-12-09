# Lottie and Rive

Choose one medium and write it on the Spec Record: `code`, `lottie` or `rive`.

- Interactive, with states the product drives: a Rive state machine.
- A linear clip with no runtime state: a Lottie file.
- Anything the product must interrupt, mirror or reduce: code, using the token files.

Before building a file, ask whether the motion is Lottie-compatible. If it needs interruption, a gesture, or reduced motion that depends on state, keep it in code.

Offer an asset tool once, and only when the person explicitly asks for a file or an asset. Never offer it during a code change or a review. Always offer code as the fallback.

## Creator MCP

The Creator MCP is a remote server. It needs a LottieFiles sign-in. Generated images, SVGs, music and voice-overs use workspace AI credits. Workspace saves and previews are free [K59]. Do not state a quota. The docs page used here was last updated 2026-11-10 [K59].

## Rive

Rive MCP is the desktop Editor, Windows and macOS only, and the Editor must be open. The local server on that page is `http://127.0.0.1:9791/mcp` [K60]. Do not make the MCP a requirement.

On Linux or CI, use the Rive CLI. The getting-started page, read 2026-12-09, says the CLI runs on macOS with Apple Silicon, on Linux x86_64, and on Windows [K60]. A screenshot with no `--advance` is the authored rest pose, not the opening frame, because the state machine has not run [K60].

## Warnings

If a tool prints `UNSUPPORTED_FEATURE`, `text_clipped` or `output_resized`, copy that warning into the result. Do not drop it and do not claim the file matches the motion until the warning is resolved or the Spec Record says the limit is accepted.
