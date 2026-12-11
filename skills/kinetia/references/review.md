# Review format

Use this table for every review or audit, in build mode and audit mode.

| # | Severity | Where | Before | After | Why | Evidence |
|---|---|---|---|---|---|---|

- **Severity.** `CRITICAL`: a hard ban is broken, something is unreachable or stuck, or an action can run twice. `HIGH`: a jump on reversal, a missing exit, a gesture that steals scroll, a default broken without a written reason. `MEDIUM`: craft and slop findings (see [craft.md](craft.md)).
- **Where.** `file:line` for code, or screen and element for a device run.
- **Before / After.** One line each: what happens now, what should happen. Name the token or number.
- **Why.** The rule it breaks, with a source ID when one exists.
- **Evidence.** Level, result and citation, as in [evidence.md](evidence.md). A finding only read in code is `L0` and `NOT_TESTED`. An audit alone cannot reach `VERIFIED`.

Order rows by severity, then by how often the user meets the screen. State all three severities in every review, writing `none` for an empty one (for example `HIGH: none`). Under the table add a `Tells:` line listing defaults the `Allowed:` line does not name, or `Tells: none`. End with the checks that did not run and why.
