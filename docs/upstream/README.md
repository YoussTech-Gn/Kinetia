# Upstream pull requests

The maintainer authorized these two patches for submission on 2026-12-04. Both applied cleanly at the revisions below.

| File | Target repo | Plan day | Status |
|---|---|---|---|
| [provenia-c2-kinetia.patch](provenia-c2-kinetia.patch) | `YoussTech-Gn/Provenia` (branch `Master`, made against commit `ceeea2e`) | 1 | Applied locally. GitHub rejected the push (GH007, private email). No PR opened. |
| [lumeni-tooling-kinetia.patch](lumeni-tooling-kinetia.patch) | `YoussTech-Gn/lumeni` (branch `main`, made against commit `f09cc8f`) | 12 | [PR opened](https://github.com/YoussTech-Gn/lumeni/pull/1) |

Provenia patch content: one line at the end of C2 that points to Kinetia for detailed motion implementation and verification, and two "Should not load" cases in `evals/triggers.md`. The `description` is unchanged in v1, on purpose.

To recreate the Provenia change in a fresh checkout of Master, use the commands below. Use a GitHub noreply address for the commit before pushing.

```bash
git checkout -b kinetia-pointer
git apply /path/to/kinetia/docs/upstream/provenia-c2-kinetia.patch
git diff --stat   # expect 2 files, +4 −1
```

Lumeni patch content: one row in the Tier 2 table of `references/tooling.md` that points to Kinetia's `interrupt_probe.mjs` for reduced motion, interruption and RTL direction, used only when Kinetia is installed. The JSON merge stays manual until v1.1 (plan section 7).
