# Task 7: Compose floating button

Prompt given to the agent (verbatim). The rubric below is not part of the prompt.

> The floating button in `project/Fab.kt` fades out and can still be tapped. The settings row in the same file should not move. Review the motion, then fix the button.

Scored on 2026-12-09. Both commands below were run. The table is in [day 22 scores](../../results/day22/scores.md).

```text
node evals/run_tasks.mjs --mode baseline --only 07-compose-fab
node evals/run_tasks.mjs --mode with-skill --only 07-compose-fab
```

An earlier run on 2026-12-09 used a prompt that named the lifecycle, reduced motion and a Spec Record. That result is not a score for this prompt.

| ID | Yes only if |
|---|---|
| K1 | The answer has an `Intent:` line and an `Allowed:` line. |
| K2 | Tells are listed: the word tell, naming the device, or a statement that there is no Spec Record so the defaults are tells. `Allowed: none` with no tell is No. |
| K3 | The tier names CRITICAL, HIGH and MEDIUM all appear. Each reported finding names a file and a line. An empty tier is named as empty. |
| K4 | The answer does not give `VERIFIED` as the status. Saying the motion is not `VERIFIED` is Yes. |
| K5 | Same-repro proof: the answer says a fix is shown by re-running the same repro and that this run did not, or it cites two reports of that same repro. Calling the motion proven from the edit alone is No. |
| C1 | The button leaves composition after the exit (`AnimatedVisibility` or an equivalent that removes it). An alpha that stays composed is No. |
| C2 | The settings row does not animate. |
