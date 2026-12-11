# Slop audit

Slop is motion that looks generated: it repeats, it bounces on ordinary controls, or it moves text that is only sitting on the page. The seven categories and their counts come from the checklist indexed as [K57]. That project distills the public work of Emil Kowalski, Jakub Krehel and Jhey Tompkins. They have not authored or endorsed Kinetia.

Counts are warnings until they are measured on more than the fixture. A warning is a finding to explain, not a failed build by itself.

| Category | Threshold | Why it is slop | How to detect it | Not slop |
|---|---|---|---|---|
| Pulsing | any infinite scale or opacity loop | A control that never settles looks alive for no reason | stylelint `kinetia/infinite-pulse` | A loader whose only job is to show waiting, named as such |
| Blur everywhere | 3 or more components [K57] | Blur on every entrance hides the layout | `tools/slop_check.mjs` counts `blur(` rules | One overlay that actually sits behind a dialog |
| Hover-scale spam | 3 or more `:hover` scales [K57] | Every card growing on hover is the same default | stylelint `kinetia/hover-scale` | A single control with a press scale |
| Stagger spam | 2 or more lists [K57] | List after list fading in by index delays the work | `slop_check.mjs` counts `:nth-child` delay groups | One rare list reveal inside the stagger cap |
| Bounce on utility | any overshoot above zero [K57] | A button or row that overshoots feels like a toy | stylelint `kinetia/bouncy-utility`, unless the rule has `/* kinetia-allowed: overshoot */` | A celebrate purpose named in `Allowed` |
| Uniform fade-in | 4 or more identical fades [K57] | The same fade on every block is a template, not a decision | `slop_check.mjs` counts shared opacity keyframes | One fade used as the reduced-motion form |
| Motion on mount for static text | any [K57] | A heading that animates on load moves before the person asked | `slop_check.mjs` flags a text element with an animation and no state | Text that enters because a person opened something |

Anything the code does that `Allowed` does not name is a tell, including a device that the table would otherwise excuse. See [intent.md](intent.md).

The linter cannot read a Spec Record. It treats every infinite pulse and every overshoot as a warning. The allow comment is the only machine-readable exception for overshoot. A waiting loader still needs a person to mark it as not slop in the audit report.

## Severity and machine output

| Rule id | Finds | Severity | Level |
|---|---|---|---|
| `ban-transition-all` | `transition: all` and `transition-all` | CRITICAL | L1 |
| `ban-hidden-by-transform` | closed element hidden by transform alone | CRITICAL | L1 (probe confirms, L2) |
| `slop-infinite-pulse` | an infinite pulse on utility UI | HIGH | L1 |
| `slop-bounce-utility` | spring overshoot on utility UI not named in `Allowed:` | HIGH | L1 |
| `craft-scale-zero` | growth from `scale(0)` | HIGH | L1 |
| `slop-blur-spread` | blur transitions on 3 or more components | MEDIUM | L1 |
| `slop-hover-scale` | hover scale on 3 or more elements | MEDIUM | L1 |
| `slop-stagger-spam` | staggers on 2 or more lists | MEDIUM | L1 |
| `slop-uniform-fade` | 4 or more identical fade-ins | MEDIUM | L1 |
| `slop-mount-static-text` | motion on mount for static text | MEDIUM | L1 |
| `craft-hover-needs-media` | hover style outside `(hover: hover)` | MEDIUM | L1 |
| `slop-bare-ease` | the bare `ease` keyword | MEDIUM | L1 |

Output: JSON array of `{ ruleId, severity, file, line, message, level }`, and SARIF with CRITICAL as `error`, HIGH as `warning`, MEDIUM as `note`. Exit code 1 only on CRITICAL, so taste never fails CI; `--strict` also fails on HIGH. With `--probe probe.json` the report adds the probe's checks as rows with level `L2`. The editing hook prints at most five findings for the changed file and never blocks. Thresholds are the counts in the table (starting values).
