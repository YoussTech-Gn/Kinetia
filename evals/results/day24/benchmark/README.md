# Day 24 competitor benchmark (G5) — stopped at approval gate

Status: **PARTIAL (runner built + dry-run verified; all paid model runs `NOT_TESTED` pending Youssef's cost approval)**

## Cost gate

- Estimated cost (Block B1): ~36 USD unverified estimate (5 tasks × 5 arms × 3 runs = 75 generation runs × 0.48 USD/run from one Day 12 data point, before judging).
- **No paid runs were executed.** Only `--dry-run` (zero API calls) ran to verify arm installation and isolation.

## Frozen Column B checklist

- Frozen and committed before any run: [evals/benchmark_checklist.json](../../../benchmark_checklist.json) (12 yes/no items `B01`–`B12`).
- Columns A (executable, home field), B (neutral 12-item checklist), and C (blind pairwise) are reported separately and never summed.

## Competitor layouts verified by `--dry-run` (2026-12-10, external temp clones, D-22 clean-room)

No competitor files were copied into this repository.

| Arm | Source repo & commit | Path passed to `--arm-dir` | Dry-run result (task `01-dropdown`) | Runtime load in `claude` |
|---|---|---|---|---|
| `baseline` | none | n/a | `installed=[]`, `leak=none`, `files=8` | `NOT_TESTED` (paid gate) |
| `kinetia` | local `skills/kinetia` | default | `installed=[kinetia]`, `leak=none`, `files=43` | `NOT_TESTED` (paid gate) |
| `emil-skills` | `emilkowalski/skills` @ `8191efe` (MIT) | `<temp>/ref-emil-skills/skills` | 22 sub-skills installed, `leak=none`, `files=64` | `NOT_TESTED` (paid gate) |
| `motion-design` | `lottiefiles/motion-design-skill` @ `d77a9fc` (MIT) | `<temp>/ref-lottie-skill/skills/motion-design` | `installed=[motion-design]`, `leak=none`, `files=32` | `NOT_TESTED` (paid gate) |
| `impeccable` | `pbakaus/impeccable` @ `bd7958f` (Apache-2.0) | `<temp>/ref-impeccable/.claude/skills/impeccable` | `installed=[impeccable]`, `leak=none`, `files=77` (note: `run_tasks.mjs` disables shell, so Impeccable uses its documented no-shell fallback) | `NOT_TESTED` (paid gate) |

## Commands (run only after Youssef approves cost)

```bash
node evals/run_tasks.mjs --arm kinetia --only 01-dropdown,02-drawer,03-toasts,04-save-button,05-bottom-sheet --out-dir evals/results/day24/benchmark/kinetia-run1
node evals/run_tasks.mjs --arm emil-skills --arm-dir "<temp>/ref-emil-skills/skills" --only 01-dropdown,02-drawer,03-toasts,04-save-button,05-bottom-sheet --out-dir evals/results/day24/benchmark/emil-skills-run1
node evals/run_tasks.mjs --arm motion-design --arm-dir "<temp>/ref-lottie-skill/skills/motion-design" --only 01-dropdown,02-drawer,03-toasts,04-save-button,05-bottom-sheet --out-dir evals/results/day24/benchmark/motion-design-run1
node evals/run_tasks.mjs --arm impeccable --arm-dir "<temp>/ref-impeccable/.claude/skills/impeccable" --only 01-dropdown,02-drawer,03-toasts,04-save-button,05-bottom-sheet --out-dir evals/results/day24/benchmark/impeccable-run1
```
