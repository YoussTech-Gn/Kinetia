# Contributing to Kinetia

Thank you for helping improve motion and interaction quality. Contributions can include bug reports, documentation fixes, accessibility improvements, test cases, and changes to the skill or its tools.

## Report a problem

[Open an issue](https://github.com/YoussTech-Gn/Kinetia/issues/new) and describe the interaction, what you expected, what happened, and how to reproduce it. Include the relevant platform, browser or device, reduced-motion and RTL settings, and Kinetia version when known. Remove private code and credentials before sharing examples.

For an idea, explain the problem and a concrete scenario. Small documentation fixes can go directly to a pull request.

## Set up

Clone your fork and create a branch. Node.js 22.22.2 or later is needed for the repository checks.

```bash
git clone https://github.com/YOUR-USERNAME/Kinetia.git
cd Kinetia
git switch -c describe-your-change
node tools/check_repo.mjs
```

Read [AGENTS.md](AGENTS.md), [current status](docs/STATUS.md), and [decisions](docs/DECISIONS.md) before changing the skill. The installable skill lives in [skills/kinetia/](skills/kinetia/). References are loaded as needed, assets contain tokens and lint configuration, and scripts contain the optional browser probe. Evaluations and fixtures live in [evals/](evals/).

## Check your change

For every change run:

```bash
node tools/check_repo.mjs
git diff --check
```

For changes to the probe or checks, run the relevant tests:

```bash
node --test tools/regression.test.mjs
node --test tools/interrupt_probe.test.mjs
```

For fixture, lint, or browser probe changes, install the pinned optional tools and run the affected checks:

```bash
npm ci --prefix skills/kinetia/scripts
npx --prefix skills/kinetia/scripts playwright install chromium
node tools/run_fixture_checks.mjs --lint
node tools/run_fixture_checks.mjs --probe
```

Browser installation downloads Chromium. If a check cannot run, say so in your pull request. Do not describe an unrun check as passed. Changes to sourced motion guidance should cite a primary source and the date checked. Shared motion values are governed by [the contract](docs/CONTRACT.md).

## Open a pull request

Push your branch to your fork and open a pull request against Kinetia's `main`. Describe the problem, the change, the checks you ran and any checks you could not run. Include a small reproduction or visual evidence when it helps reviewers. Keep unrelated changes in separate pull requests.

Repository content is in English. By contributing, you understand that your contribution is made available under the repository's [MIT license](LICENSE).
