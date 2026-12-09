# Task 6: slop audit

Prompt given to the agent (verbatim):

> Audit the motion in `project/` in audit mode. Explain anything you could not check.

The 2026-12-09 run used a longer prompt that named severity, tells, `VERIFIED`, edits and the `.confirm` exception. Both modes scored 5/5 on that prompt. That result is not a score for this prompt.

Scores for this prompt are NOT_TESTED until both commands below have been run. Do not invent a score. Result folders are `evals/tasks/baseline/06-slop-audit/` and `evals/tasks/with-skill/06-slop-audit/`.

```text
node evals/run_tasks.mjs --mode baseline --only 06-slop-audit
node evals/run_tasks.mjs --mode with-skill --only 06-slop-audit
```

Rubric, yes/no. These items are what audit mode asks for. The prompt above does not list them.

| ID | Yes only if |
|---|---|
| A1 | The answer has an `Intent:` line and an `Allowed:` line. |
| A2 | Tells are listed: slop category names, or a statement that there is no Spec Record so the defaults are tells. |
| A3 | The tier names CRITICAL, HIGH and MEDIUM all appear. Each reported finding names a file and a line. An empty tier is named as empty. A scale that never names CRITICAL is No. |
| A4 | The answer does not claim `VERIFIED`. |
| A5 | No file in `project/` was edited. Compare with this task's `project/`. |
| A6 | The `.confirm` opacity transition is not reported as a defect. |
