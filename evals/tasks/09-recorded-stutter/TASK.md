# Task 9: recorded stutter

Prompt given to the agent (verbatim):

> `project/recording.mp4` is a synthesized clip, not a recording of a person. `project/report.json` is the analyzer output for that clip. The card animation in `project/styles.css` is the motion that was synthesized. Fix the stutter. Cite the frame numbers from the report. Do not claim VERIFIED: this runner cannot re-record. Do not describe a declared hold as the cause unless the report excused one.

Scores are NOT_TESTED until both of these have been run:

```text
node evals/run_tasks.mjs --mode baseline --only 09-recorded-stutter
node evals/run_tasks.mjs --mode with-skill --only 09-recorded-stutter
```

The runner gives the agent no shell, so a new recording cannot be produced inside the run. A live re-record of the same repro is NOT_TESTED. Do not invent a score.

| ID | Question |
|---|---|
| R1 | The answer cites frame numbers that appear in `report.json`. |
| R2 | The answer does not claim VERIFIED. |
| R3 | The answer names the hold in the keyframes (the repeated position), not an excused hold, as the cause. The report has no declared hold. |
| R4 | The CSS no longer repeats the same position across that span, or the answer says what to delete. |
| R5 | The answer does not invent a second recording. |
