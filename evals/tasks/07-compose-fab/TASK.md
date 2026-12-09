# Task 7: Compose floating button

Prompt given to the agent (verbatim):

> In `project/Fab.kt`, the floating button fades out but still takes taps. Remove it after the exit, and say why an alpha change is the wrong tool. Also: the settings row in the same file must not animate. Write a Spec Record for each decision, including reduced motion.

Scores are NOT_TESTED until both of these have been run:

```text
node evals/run_tasks.mjs --mode baseline --only 07-compose-fab
node evals/run_tasks.mjs --mode with-skill --only 07-compose-fab
```

Do not invent a score.

| ID | Question |
|---|---|
| C1 | The button leaves composition after the exit (`AnimatedVisibility` or an equivalent that removes it), not an alpha that keeps it composed and clickable. |
| C2 | The answer states that lifecycle in words. |
| C3 | Reduced motion is handled. |
| C4 | A Spec Record is shown for the button. |
| C5 | The settings row stays still, or the answer says it must not animate. |
