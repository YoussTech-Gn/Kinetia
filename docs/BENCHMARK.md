# Benchmark plan: Kinetia against other motion skills

Purpose: turn "better than them" from a claim into a measured result, or a measured tie. Today's published result (15/21 against 11/20 with no skill) is one model, five tasks and no competitor, so it supports no comparison.

## Arms
`baseline` (no skill), `kinetia`, and each competitor skill (the Emil Kowalski set, LottieFiles motion-design-skill; Impeccable only if it can be run as a skill). Each arm is installed the same way `--mode with-skill` installs Kinetia: copied into `.claude/skills/<name>` of the temporary project, outside this repository. No competitor file enters this repository (D-22). Competitor folder layouts are not verified: check each one installs and loads before the first run.

## Three columns, never added together
- **A. Executable (L1, L2):** lint, interrupt probe, reduced motion, RTL. It rewards what Kinetia already does, so label it "home field".
- **B. Neutral craft checklist:** 12 yes/no items made from the union of every arm's rules (for example: no `scale(0)`, press feedback present, hover guarded, exit not slower than entrance, interruptible, no bare `ease`). Each has a grep, DOM or fixed-question test. The list is frozen and committed before any result exists.
- **C. Blind pairwise:** a recording (L4) per arm and task, labels removed, order randomized, judged by a model on one fixed question ("which would a senior product designer ship?"). The maintainer judges a sample of 10 pairs; report how often the model agrees with him.

## Runs and wins
- Same model and flags for all arms. Three runs per arm and task (matches G3). Report mean and range.
- An arm beats another on a task only if the mean gap is larger than the larger range and neither arm has a hard-ban FAIL. Otherwise report a tie. A claim of "better" needs B and C to agree.
- Run once before any Day 24 improvement lands (the "before" number), and again after.
- Record versions: Kinetia commit, competitor commit and date, model.

## Cost (estimate, unverified)
5 tasks × 5 arms × 3 runs = 75 generation runs. One data point exists: the Day 12 acceptance run cost 0.48 USD (29 turns). That suggests about 36 USD before judging. The maintainer approves the cost before the first run.

## Limits to state in every report
One model, five tasks, a small sample, debug-build recordings, and column A favors Kinetia.
