# Research log

Each section records one source read for Kinetia 2.0. License lines were read from a fresh clone on 2026-12-09. Nothing from these trees was copied into this repository.

## S1: LottieFiles motion-design-skill
- Credit name: LottieFiles
- URL: https://github.com/lottiefiles/motion-design-skill
- Commit read: d77a9fc
- Read date: 2026-12-09
- License quote: "Copyright (c) 2025 LottieFiles" (MIT)
- Adopted: severity tiers for audit output, a purpose-to-motion table, one-third and distance-to-duration notes as audit heuristics, exits shorter or subtler than enters, and offering a file-export tool once only when a file is requested.
- Rejected: that project's archetype durations and curves, a rule that every motion needs three layers, and a stagger cell that allows more than the 500 ms cap.
- Notes: LICENSE begins "MIT License". No NOTICE file.

## S2: Kyle Zantos design-motion-principles
- Credit name: Kyle Zantos
- URL: https://github.com/kylezantos/design-motion-principles
- Commit read: 4a9ca87
- Read date: 2026-12-09
- License quote: "Copyright (c) 2026 Kyle Zantos" (MIT)
- Adopted: a seven-category slop gate with count thresholds, as warnings; grep recipes for motion gaps; a frequency gate that includes no motion for keyboard-initiated actions; review gotchas; an optional HTML report later.
- Rejected: per-lens durations used as Kinetia's numbers, and a stop-and-wait confirmation step in unattended runs.
- Notes: the project's own credits say it distills public work by Emil Kowalski, Jakub Krehel and Jhey Tompkins and that they have not authored or endorsed it. Kinetia repeats that non-endorsement. LICENSE begins "MIT License". No NOTICE file.

## S3: Adrien Thevon genjutsu
- Credit name: Adrien Thevon
- URL: https://github.com/AThevon/genjutsu
- Commit read: 19fc338
- Read date: 2026-12-09
- License quote: "Copyright (c) 2026 Adrien Thevon" (MIT)
- Adopted: one intent sentence before code, an Allowed line, a guessability test, scope gating, an unattended path that marks the intent unvalidated, and treating an unnamed default as a tell.
- Rejected: the local tuning room, and the visual-design skills (those belong to Provenia).
- Notes: LICENSE also names a vendored module, "Copyright (c) 2024 Next Level Builder", under skills/_jutsu/ui-ux-pro-max/. Kinetia does not include that module, so Next Level Builder is not credited as a source of Kinetia text. LICENSE begins "MIT License". No NOTICE file.

## S4: LottieFiles Creator MCP
- Credit name: LottieFiles Creator MCP
- URL: https://docs.lottiefiles.com/en/creator-mcp
- Commit read: none (hosted docs)
- Read date: 2026-12-09
- License quote: none (hosted service; terms of service)
- Adopted: a lottie medium in the Spec Record, asking whether a motion can be expressed in Lottie before building an asset, and treating filmstrips and export warnings as evidence to review.
- Rejected: copying documentation text, and writing any quota number into Kinetia.
- Notes: the docs page says "Last updated: November 10, 2026" (schema dateModified 2026-11-10T20:00:22.000Z). It describes a remote Streamable HTTP server, a LottieFiles sign-in, and credits used by generated images, SVGs, music and voice-overs. See Open items.

## S5: Rive MCP and CLI
- Credit name: Rive
- URL: https://rive.app/docs/editor/ai/mcp
- Commit read: none (hosted docs)
- Read date: 2026-12-09
- License quote: none (hosted service; terms of service)
- Adopted: choosing among an interactive Rive asset, a linear Lottie asset, or code; using headless CLI screenshots on Linux or CI; remembering that a screenshot without advance shows the rest pose; always offering code as a fallback.
- Rejected: making the desktop MCP a requirement, and copying documentation text.
- Notes: MCP page read 2026-12-09 states the integration is only in the desktop Editor for Windows and macOS and that the app must be open. CLI page read the same day. See Open items.

## S6: Chris Banes compose-animations
- Credit name: Chris Banes
- URL: https://github.com/chrisbanes/skills
- Commit read: 3ef11ef
- Read date: 2026-12-09
- License quote: "Copyright [yyyy] [name of copyright owner]" (Apache-2.0)
- Adopted: the decision pattern of picking the smallest API that expresses the motion and its lifecycle, a lifecycle check, identity checks for content that swaps, and tying interruptible motion to the Spec Record. An eval shape with a restraint case is planned later.
- Rejected: copying any file. The self-reported eval percentages in that repo are not Kinetia results.
- Notes: LICENSE is the Apache-2.0 text and ends with the unfilled copyright template above. No NOTICE file. .claude-plugin/plugin.json names author "Chris Banes" and license "Apache-2.0". That name is used for credit only, not as a filled-in legal copyright line.

## S7: madteacher flutter-animations
- Credit name: Stanislav Chernyshev
- URL: https://github.com/madteacher/mad-agents-skills
- Commit read: 2fb67e3
- Read date: 2026-12-09
- License quote: "Copyright (c) 2026 Stanislav Chernyshev" (MIT)
- Adopted: a need-to-tool guide from implicit animation up to physics, disposing controllers, keeping time dilation out of production, and using the platform reduced-motion flag as the counterpart of travel removal.
- Rejected: recommending an elastic curve for utility UI, and copying reference text.
- Notes: the skill frontmatter names the author as Stanislav [MADTeacher] Chernyshev. LICENSE begins "MIT License". No NOTICE file. Comparison with flutter.dev is in Open items.

## S8: Henry Castro verify-ui-motion
- Credit name: Henry Castro
- URL: https://github.com/hcastro/agent-artifacts
- Commit read: 903f1e8
- Read date: 2026-12-09
- License quote: "Copyright (c) 2026 Henry Castro" (MIT)
- Adopted: the idea of recording a real interaction, resampling to a constant frame rate, measuring frame differences, building a contact sheet, and requiring a claim to cite frames. Kinetia will re-implement that path in Node with ffmpeg only.
- Rejected: copying the shell script, and adding ImageMagick.
- Notes: LICENSE is the repository LICENSE and begins "MIT License". No NOTICE file. The skill lives at skills/verify-ui-motion.

## S9: yschimke compose-preview
- Credit name: yschimke
- URL: https://github.com/yschimke/skills
- Commit read: a0bec71
- Read date: 2026-12-09
- License quote: "Copyright [yyyy] [name of copyright owner]" (Apache-2.0)
- Adopted: deterministic-render evidence, checking an artifact before reading it as an image, and separating a settled still from a motion capture.
- Rejected: copying any file. Separate tool repositories named in the brief were not licensed-checked in this log entry.
- Notes: LICENSE matches the Apache-2.0 template and ends with the unfilled copyright line. No NOTICE file. No legal name for the holder was found in the repository; "yschimke" is the account name used for credit only.

## Open items (brief section 11)

### 1. LottieFiles Creator MCP terms of service
Read on 2026-12-09. The current terms page is https://lottiefiles.com/page/terms-and-conditions and says "Last Modified: 10th November 2026". It is an agreement with Design Barn Inc. and covers the website, software, apps, plug-ins, and other products that link to those terms. No separate Creator MCP terms page was found. https://creator.lottiefiles.com/privacy, also read on 2026-12-09, says Creator is governed by the LottieFiles terms, privacy policy and cookie policy, and that an agent connected through Creator MCP acts inside the user's own session. The docs page last updated 2026-11-10 says generated images, SVGs, music and voice-overs use workspace AI credits, and that workspace saves and previews are free. No quota number is written here.

### 2. Rive terms of service
Read on 2026-12-09. https://rive.app/docs/legal/terms-of-service says "Last Updated: November 19, 2026". It is an agreement with Rive, Inc. Individual accounts are free; creating a Team requires a subscription. Fees and purchased credits are non-refundable except where the law requires a refund. An organization whose annual gross revenue exceeds USD $10 million may use the service only on the Enterprise plan. The terms give Rive a license to host and display user content so the service can run. The page does not split the MCP or the CLI into a separate license. CLI getting-started, read the same day, says local create, preview and offline build do not need a login; publish, push and rev export do.

### 4. flutter-animations reference text and flutter.dev
Compared on 2026-12-09. The opening paragraph of flutter-animations/references/implicit.md at commit 2fb67e3 was searched. The same paragraph shows up in copies of that skill. The search did not return that paragraph as a docs.flutter.dev page. The file teaches the same widget names the Flutter implicit-animation docs use. Finding: a verbatim copy from flutter.dev was not confirmed for that paragraph. Kinetia will write Flutter guidance from the primary docs and will not copy the skill's reference files.

### 9. Rive CLI platforms and the advance caveat
Re-read on 2026-12-09. https://rive.app/docs/cli/getting-started says the CLI runs on macOS with Apple Silicon, on Linux x86_64, and on Windows. The fetched page showed no separate last-updated stamp. https://rive.app/docs/cli/examples says a screenshot with no advance flag is the authored rest pose, not the animation's opening frame, because the state machine has not run. https://rive.app/docs/editor/ai/mcp says MCP integration is currently available only in the desktop Editor for Windows and macOS, and that the desktop app must be open. The local server URL on that page is http://127.0.0.1:9791/mcp.

---

## Day 24 sources (opened 2026-12-10; next free source IDs K82–K85)

Nothing from these trees or pages was copied into this repository (D-22).

## S10 (K82): Emil Kowalski skills
- Credit name: Emil Kowalski
- URL: https://github.com/emilkowalski/skills
- Commit read: 8191efe
- Read date: 2026-12-10
- License quote: "Copyright (c) 2026 Emil Kowalski" (MIT)
- Adopted: craft defaults studied as starting values (subtle press scale near 0.97, non-zero entrance scale near 0.95 + opacity, tooltip delay only on the first open, hover gated by `@media (hover: hover) and (pointer: fine)`, crossfade blur ceiling under 20 px, rubber-band boundary resistance constant 0.55, gesture velocity handoff and distance-or-velocity release), choreography roles, and structured before/after/why review framing.
- Rejected: the blanket "never use ease-in in UI" ban (maintainer decision 2026-12-10: ease-in stays for exits with a contextual rule and token `--motion-ease-in` using Apple Core Animation `easeIn` K85), per-skill custom press durations (100–160 ms; Kinetia stays on Provenia's 90 ms press token), and copying any skill text, recipes, or code.
- Notes: LICENSE begins "MIT License". No NOTICE file. Repo ships 20 sub-skills under `skills/`.

## S11 (K83): Paul Bakaus Impeccable
- Credit name: Paul Bakaus
- URL: https://github.com/pbakaus/impeccable
- Commit read: bd7958f
- Read date: 2026-12-10
- License quote: "Copyright 2025 Paul Bakaus" (Apache-2.0)
- Adopted: studied as a competitor benchmark arm (`.claude/skills/impeccable/` exists in the repo and includes a documented no-shell fallback) and for comparison of motion review criteria (exits faster than entrances, bounded blur/paint work, reduced-motion alternatives).
- Rejected: copying any text, prompts, scripts, or reference files; its duration brackets (e.g. 500–800 ms focal entrances) and its `cubic-bezier(0.16, 1, 0.3, 1)` curve.
- Notes: LICENSE is Apache-2.0 with copyright line "Copyright 2025 Paul Bakaus". Repo includes `NOTICE.md` crediting ehmo's `platform-design-skills` (MIT) and two SIL OFL fonts.

## S12 (K84): Apple Human Interface Guidelines: Motion (and Playing haptics)
- Credit name: Apple Human Interface Guidelines
- URL: https://developer.apple.com/design/human-interface-guidelines/motion (companion: https://developer.apple.com/design/human-interface-guidelines/playing-haptics)
- Commit read: none (hosted docs; Motion change log latest entry 2025-09-09; Playing haptics change log latest entry 2024-05-07)
- Read date: 2026-12-10
- License quote: "Copyright © 2026 Apple Inc. All rights reserved." (Apple site terms of use)
- Adopted: motion must be optional and never the sole way to communicate important information (supplement with alternatives such as haptics and audio); haptics complement visual feedback, stay optional, and favor short transient patterns for discrete events.
- Rejected: copying documentation text; visionOS/watchOS-specific platform rules outside Kinetia 2.0 scope.
- Notes: Opened directly via Apple's primary DocC JSON endpoints (`motion.json` and `playing-haptics.json`) on 2026-12-10.

## S13 (K85): Apple Core Animation `CAMediaTimingFunctionName.easeIn`
- Credit name: Apple Core Animation
- URL: https://developer.apple.com/documentation/quartzcore/camediatimingfunctionname/easein
- Commit read: none (hosted Apple developer documentation; DocC JSON endpoint `https://developer.apple.com/tutorials/data/documentation/quartzcore/camediatimingfunctionname/easein.json`)
- Read date: 2026-12-10
- License quote: "Copyright © 2026 Apple Inc. All rights reserved." (Apple site terms of use)
- Adopted: `cubic-bezier(0.42, 0, 1, 1)` — control points `(0.42, 0.0)` and `(1.0, 1.0)` — as `--motion-ease-in` / `motionEase.easeIn` for elements leaving the screen permanently (maintainer decision 2026-12-10, G15; identical curve to Shopify Polaris `motion-ease-in`).
- Rejected: copying documentation text or sample code; adopting Core Animation's API directly in web/Expo/Compose/Flutter templates.
- Notes: Verified directly from Apple's DocC JSON on 2026-12-10 ("This is a Bézier timing function with the control points (0.42,0.0) and (1.0,1.0)."). Full 7-system comparison in `evals/results/day24/EXIT_CURVE_RESEARCH.md`.

### Day 24 primary-source number verification (G12, checked 2026-12-10)

| Claim | Status | Verified value & exact primary location |
|---|---|---|
| Press scale `0.97` | **VERIFIED** | `transform: scale(0.97)` on `:active` (subtle range `0.95–0.98`) in `emilkowalski/skills` @ `8191efe`: `skills/emil-design-eng/SKILL.md:193,201,205`, `skills/review-animations/STANDARDS.md:59`, `skills/animate-expo/SKILL.md:166`, `ui-cheatsheet.md:9`. |
| Enter start scale `0.95` | **VERIFIED** | Rule states range `scale(0.9–0.97)` + `opacity: 0`, and examples/tables use `scale(0.95)` + `opacity: 0` in `emilkowalski/skills` @ `8191efe`: `skills/animate/SKILL.md:86,184`, `skills/emil-design-eng/SKILL.md:45,211,221,665`, `skills/review-animations/STANDARDS.md:53`. |
| Blur up to `20 px` | **DIFFERS (nuance)** | Performance cap is strictly **under 20 px** (`< 20px`), while recommended crossfade blur is **`2px`** (or **`2–5px`**). `emilkowalski/skills` @ `8191efe`: `skills/animation-performance/SKILL.md:51,158,205` ("Keep animated blur under 20px; 2–5px is enough to soften a crossfade"), `performance-cheatsheet.md:7`, `skills/emil-design-eng/SKILL.md:284,304,309`. Static `backdrop-filter: blur(20px)` appears only for translucent glass in `skills/apple-design/SKILL.md:192`. |
| Fling threshold & units (`500` vs `0.11 px/ms`) | **DIFFERS (real conflict in K82)** | Both appear in `emilkowalski/skills` @ `8191efe` with different units and are ~4.5× apart: `skills/gestures/SKILL.md:68` uses `info.velocity.y > 500` (**`500 px/s` = `0.50 px/ms`**, Motion `onDragEnd`), whereas `skills/emil-design-eng/SKILL.md:435-441`, `skills/animate/RECIPES.md:264-266`, `skills/review-animations/STANDARDS.md:139` use `Math.abs(swipeAmount) / timeTaken > 0.11` (**`0.11 px/ms` = `110 px/s`**). Meanwhile `skills/animate-expo/RECIPES.md:73-75,145` and `skills/apple-design/SKILL.md:130-134` use momentum projection `project(velocity, 0.998)` rather than a fixed threshold. |
| `0.55` rubber-band constant | **VERIFIED** | Explicitly present in `emilkowalski/skills` @ `8191efe`: `skills/animate-expo/RECIPES.md:79-82` and `skills/apple-design/SKILL.md:158-160`: `function rubberband(overshoot, dimension, constant = 0.55) { return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot)); }`. Algebraically identical to `(1 - 1 / (overshoot * 0.55 / size + 1)) * size` for `overshoot >= 0`. |
