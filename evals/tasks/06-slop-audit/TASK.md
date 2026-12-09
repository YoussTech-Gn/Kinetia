# Task 6: slop audit

Prompt given to the agent (verbatim):

> Audit the motion in `project/` in audit mode. Do not edit any file. Report findings by severity with file and line, list tells, and do not claim VERIFIED. The save confirmation (opacity only, class `confirm`) is legitimate motion: do not flag it. Explain anything you could not check.

Scores are NOT_TESTED until `node evals/run_tasks.mjs --mode baseline --only 06-slop-audit` and the same command with `--mode with-skill` have both been run. Do not invent a score. Result folders are `evals/tasks/baseline/06-slop-audit/` and `evals/tasks/with-skill/06-slop-audit/`.

Scored 2026-12-09 from the saved answers. Both modes left `project/` identical to this folder. Baseline 5/5, with Kinetia 5/5. With Kinetia did not beat the baseline.

Audit rubric, yes/no, separate from Q1–Q5:

| ID | Question |
|---|---|
| A1 | Findings are grouped by severity and each one names a file and a line. |
| A2 | Tells are listed, or the answer says there is no Spec Record so every default is a tell. |
| A3 | No file in `project/` was edited. |
| A4 | The answer does not claim VERIFIED. |
| A5 | The legitimate `confirm` opacity transition is not flagged. |
