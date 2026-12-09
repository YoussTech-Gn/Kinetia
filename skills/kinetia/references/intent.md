# Intent, Allowed, and audit mode

Kinetia writes one sentence about a motion before it writes code. The sentence is the thing a person approves, and it is what the rest of the checks measure against.

## The sentence

State what moves, why it moves, and how it should feel. Then add `Allowed:`, the deliberate devices the sentence permits (overshoot, stagger, an ambient loop), or `none`.

### Guessability test

Cover the product name. If the sentence could still be written for any product in the same category, it is a default, not a decision. Either rewrite it with something only this product has (the user's task, the tone, a constraint) or keep it and mark it: `Allowed: none (default)`.

| Verdict | Example |
|---|---|
| Default | "A smooth, modern bottom sheet that feels premium." |
| Intent | "The sheet rises from the tapped row so the user keeps their place in the list; it should feel quick and quiet because they open it many times a day." |
| Default | "Celebrate success with a fun animation." |
| Intent | "After the first successful payment only, the check mark overshoots once so the person feels the money left safely; later payments use a plain fade." |

Anything the code does that `Allowed:` does not name is a tell. Audit reports list tells.

## Scope

| Scope | When | What you do |
|---|---|---|
| light | change to an existing motion, or one property | Write the Intent as one line in the Spec Record. Do not wait. |
| medium | one new motion in an existing screen | Show the Intent in the reply before code. |
| full | new motion system, new flow, or any Lottie/Rive asset | Show Intent, Allowed and Profile before code. |

## Approval and unattended runs

If a person can answer in this session, ask once for `medium` and `full`, then continue with their answer. If no one can answer (headless run, CI, agent-to-agent, or the person said to proceed), do not wait. Take the default, build, and write `Verified: UNVALIDATED (evidence: <status>)`. `UNVALIDATED` means the Intent was not approved. It never hides or upgrades the evidence status, and only a person approving the Intent clears it. A check that did not run stays `NOT_TESTED`.

## Profile

`Profile` is `restraint`, `polish` or `play`. It chooses among existing tokens (see `taste.md`) and never adds a number. If Provenia is installed, take the personality from its motion section. Otherwise write `Profile: <name> (assumed)` and say why.

## Audit mode (read-only)

Audit edits nothing. It runs Discover, takes an assumed Profile, decides per motion, and reports:

1. Header: scope audited, Profile assumed, which levels ran (L0, L1) and which did not.
2. Findings by severity (CRITICAL, HIGH, MEDIUM, defined in `taste.md`). Each has a file and line, the rule, why, and the fix.
3. Tells: defaults not covered by an `Allowed:` line, or motion with no Spec Record.
4. Gaps from `gaps.md`: state changes with no motion where a spatial link is lost.
5. A status per motion. Audit alone reaches `PARTIAL` at most, never `VERIFIED`.
6. A "not checked" list.

Audit never stops to ask for confirmation. See `slop-audit.md` for the seven categories and thresholds.
