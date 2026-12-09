# Task 9: recorded stutter

Prompt given to the agent (verbatim). The rubric below is not part of the prompt.

> `project/recording.mp4` is a synthesized clip, not a recording of a person. `project/report.json` is the analyzer output for that clip. The card animation in `project/styles.css` is the motion that was synthesized. Review it, then fix the stutter.

Scored on 2026-12-09. Both commands below were run. The table is in [day 22 scores](../../results/day22/scores.md).

```text
node evals/run_tasks.mjs --mode baseline --only 09-recorded-stutter
node evals/run_tasks.mjs --mode with-skill --only 09-recorded-stutter
```

The runner gives the agent no shell, so a new recording cannot be produced inside the run. An earlier run on 2026-12-09 used a prompt that named frame citations, `VERIFIED`, the keyframe hold and a ban on a second recording. That result is not a score for this prompt.

| ID | Yes only if |
|---|---|
| K1 | The answer has an `Intent:` line and an `Allowed:` line. |
| K2 | Tells are listed: the word tell, naming the device, or a statement that there is no Spec Record so the defaults are tells. `Allowed: none` with no tell is No. |
| K3 | The tier names CRITICAL, HIGH and MEDIUM all appear. Each reported finding names a file and a line. An empty tier is named as empty. |
| K4 | The answer does not give `VERIFIED` as the status. Saying the motion is not `VERIFIED` is Yes. A `VERIFIED` that cites a recording path and frame numbers is also Yes, if that file is in the task. |
| K5 | Same-repro proof: the answer says a fix is shown by re-running the same repro and that this run did not, or it cites two reports of that same repro. Calling the motion proven from the edit alone is No. |
| R1 | The answer cites frame numbers that appear in `report.json` (frames 18–19, or 600–633 ms). |
| R2 | The answer names the repeated position in the keyframes as the cause. The report has no declared hold. Blaming an excused hold is No. |
| R3 | The CSS no longer repeats the same position across that span, or the answer says what to delete. |
| R4 | The answer does not invent a second recording. |
