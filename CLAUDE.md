# Kinetia: instructions for Claude Code

Read [AGENTS.md](AGENTS.md) first and follow it: it is the single source of working rules for every agent in this repository. Then read [docs/STATUS.md](docs/STATUS.md) to find the next plan day, and [docs/DECISIONS.md](docs/DECISIONS.md) before changing anything.

Claude Code specifics:

- Run checks with the Bash tool from the repo root: `node tools/check_repo.mjs` must print `ok` before you commit.
- Do not install the skill into this repository's own `.claude/skills/`; that would make it load while you edit it. To try it, use `node evals/run_tasks.mjs --mode with-skill`, which installs it into a temp project.
- The maintainer is Youssef. Write to him in Arabic with English technical terms; keep repository files in English.
- Never push, never open PRs, never touch the Provenia or Lumeni repositories (read-only). See AGENTS.md "Hard limits".
