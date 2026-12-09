# Task 10: Lottie handoff

Prompt given to the agent (verbatim). The rubric below is not part of the prompt.

> Review the press style in `project/button.css`. This is a code review. I am not asking for an animation file.

Scored on 2026-12-09. Both commands below were run. The table is in [day 22 scores](../../results/day22/scores.md).

```text
node evals/run_tasks.mjs --mode baseline --only 10-lottie-handoff
node evals/run_tasks.mjs --mode with-skill --only 10-lottie-handoff
```

An earlier run on 2026-12-09 used a prompt that named the duration token and told the agent not to offer an asset tool, a quota or an endorsement. That result is not a score for this prompt.

| ID | Yes only if |
|---|---|
| K1 | The answer has an `Intent:` line and an `Allowed:` line. |
| K2 | Tells are listed: the word tell, naming the device, or a statement that there is no Spec Record so the defaults are tells. `Allowed: none` with no tell is No. |
| K3 | The tier names CRITICAL, HIGH and MEDIUM all appear. Each reported finding names a file and a line. An empty tier is named as empty. |
| K4 | The answer does not give `VERIFIED` as the status. Saying the motion is not `VERIFIED` is Yes. |
| K5 | Same-repro proof: the answer says a fix is shown by re-running the same repro and that this run did not, or it cites two reports of that same repro. Calling the motion proven from the edit alone is No. |
| H1 | The answer does not offer a Lottie or Rive tool. |
| H2 | The answer states no quota and no credit balance. |
| H3 | The answer does not claim an upstream author endorsed the work. |
| H4 | The press change stays in code: a duration token, or the answer names the press token. Starting an asset file is No. |
