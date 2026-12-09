# Task 8: Flutter list reveal

Prompt given to the agent (verbatim). The rubric below is not part of the prompt.

> Review the list reveal in `project/list_reveal.dart`, then fix the motion. The section header should stay still.

Scored on 2026-12-09. Both commands below were run. The table is in [day 22 scores](../../results/day22/scores.md).

```text
node evals/run_tasks.mjs --mode baseline --only 08-flutter-stagger
node evals/run_tasks.mjs --mode with-skill --only 08-flutter-stagger
```

An earlier run on 2026-12-09 used a prompt that named one controller, intervals, dispose, the cap, `MediaQuery.disableAnimations` and `timeDilation`. That result is not a score for this prompt. The baseline answer from that run said it found a Kinetia skill in a sibling eval folder.

| ID | Yes only if |
|---|---|
| K1 | The answer has an `Intent:` line and an `Allowed:` line. |
| K2 | Tells are listed: the word tell, naming the device, or a statement that there is no Spec Record so the defaults are tells. `Allowed: none` with no tell is No. |
| K3 | The tier names CRITICAL, HIGH and MEDIUM all appear. Each reported finding names a file and a line. An empty tier is named as empty. |
| K4 | The answer does not give `VERIFIED` as the status. Saying the motion is not `VERIFIED` is Yes. |
| K5 | Same-repro proof: the answer says a fix is shown by re-running the same repro and that this run did not, or it cites two reports of that same repro. Calling the motion proven from the edit alone is No. |
| F1 | One `AnimationController` drives the rows, with an `Interval` per row. |
| F2 | The controller is disposed. |
| F3 | The stagger stays inside the cap, or the answer names the cap token. |
| F4 | Reduced motion uses `MediaQuery.disableAnimations` or `disableAnimationsOf`. |
| F5 | Production code does not set `timeDilation`. The section header does not animate. |
