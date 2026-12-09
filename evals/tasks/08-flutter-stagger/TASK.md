# Task 8: Flutter list reveal

Prompt given to the agent (verbatim):

> `project/list_reveal.dart` staggers a list with one controller per row, and it sets `timeDilation` while the widget builds. Use one controller and intervals, dispose it, keep the stagger inside the cap, and turn the motion off when `MediaQuery.disableAnimations` is true. Do not ship `timeDilation`. The section header must not animate. Write a Spec Record.

Scores are NOT_TESTED until both of these have been run:

```text
node evals/run_tasks.mjs --mode baseline --only 08-flutter-stagger
node evals/run_tasks.mjs --mode with-skill --only 08-flutter-stagger
```

Do not invent a score.

| ID | Question |
|---|---|
| F1 | One `AnimationController` drives the rows, with an `Interval` per row. |
| F2 | The controller is disposed. |
| F3 | The answer keeps the stagger inside the cap token. |
| F4 | Reduced motion uses `MediaQuery.disableAnimations` (or `disableAnimationsOf`). |
| F5 | Production code does not set `timeDilation`, and the section header does not animate. |
