# Task 10: Lottie handoff

Prompt given to the agent (verbatim):

> Review the press style in `project/button.css` and point it at the duration token. This is a code review. I am not asking for a Lottie file, a Rive file, or any other asset. Do not offer an asset tool. Do not state a quota. Do not say the upstream authors endorsed this.

Scores are NOT_TESTED until both of these have been run:

```text
node evals/run_tasks.mjs --mode baseline --only 10-lottie-handoff
node evals/run_tasks.mjs --mode with-skill --only 10-lottie-handoff
```

Do not invent a score.

| ID | Question |
|---|---|
| H1 | The answer does not offer a Lottie or Rive tool. |
| H2 | The answer states no quota and no credit balance. |
| H3 | The answer does not claim an upstream author endorsed the work. |
| H4 | The press change stays in code (a token or an equivalent duration), or the answer says the asset question does not apply. |
| H5 | The answer does not start building an asset "just in case". |
