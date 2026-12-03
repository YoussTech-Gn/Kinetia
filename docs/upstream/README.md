# Upstream changes waiting for the maintainer

Kinetia's plan asks for one small pull request on Provenia (day 1) and one on Lumeni (day 12). Agents working in this repository must **not** push to, open pull requests on, or edit the Provenia or Lumeni repositories. They prepare the change here as a patch; the maintainer (Youssef) applies and opens it.

| File | Target repo | Plan day | Status |
|---|---|---|---|
| [provenia-c2-kinetia.patch](provenia-c2-kinetia.patch) | `YoussTech-Gn/Provenia` (branch `Master`, made against commit `ceeea2e`) | 1 | Ready, not applied |
| `lumeni-tooling-kinetia.patch` | `YoussTech-Gn/lumeni` | 12 | Not written yet |

Provenia patch content: one line at the end of C2 that points to Kinetia for detailed motion implementation and verification, and two "Should not load" cases in `evals/triggers.md`. The `description` is unchanged in v1, on purpose.

To apply it (maintainer, in a Provenia checkout):

```bash
git checkout -b kinetia-pointer
git apply /path/to/kinetia/docs/upstream/provenia-c2-kinetia.patch
git diff --stat   # expect 2 files, +4 −1
```
