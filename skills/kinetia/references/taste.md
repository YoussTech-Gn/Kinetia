# Taste

Taste decides how a motion should feel after the project has already chosen its tokens. A profile only selects those tokens. It never adds a duration, a curve or a spring. Personality comes from Provenia's motion section when that skill is installed. Otherwise write the profile as an assumption.

The ideas below were re-expressed after studying the motion-design notes indexed as [K56]. Their archetype durations and curves are not used here.

## Purpose to motion

| Purpose | Job | Tokens that fit | Profile |
|---|---|---|---|
| Orient | Show where something came from or went | base or slow, ease-out | restraint or polish |
| Confirm | Answer a press or a finished action | press or fast, ease-out, or the snappy spring | restraint |
| Draw attention | Point at one uncommon change | base, ease-out | polish |
| Relieve waiting | Show that work is still going | fast opacity, no travel | restraint |
| Celebrate | Mark a rare success | slow, expressive spring | play, and only when `Allowed` names the overshoot |

`still` remains a valid decision. A purpose does not force motion.

## Profiles

| Profile | Duration tokens | Easing or spring | Stagger | Overshoot |
|---|---|---|---|---|
| restraint | press, fast; base only for a large surface | ease-out; spring `snappy` | none, unless a rare list reveal | never |
| polish | fast, base | ease-out for an enter; ease-in-out when two on-screen states trade places; spring `ui` | the step token on a rare or often list, total inside the cap | never, unless `Allowed` names it |
| play | base, slow | spring `expressive` may be used | the step token may be used | only for a celebrate purpose named in `Allowed` |

Every profile follows the same extra limits. An exit uses the next shorter duration token than its enter, or a fade with no travel. Keyboard-initiated motion is none [K57]. A constant frequency stays at the press token or has no motion.

## Severity

Tier names follow [K56]. Which finding sits in which tier is Kinetia's.

| Tier | Use it when |
|---|---|
| CRITICAL | A hard rule is broken: `transition: all`, something unreachable under reduced motion, or horizontal motion with no RTL decision. |
| HIGH | A slop category is over its threshold, interruption is missing, or keyboard input starts motion. |
| MEDIUM | The exit is not subtler than the enter, the origin is not the trigger, or a stagger is spaced poorly. |

The thresholds and the false-positive guards live in [slop-audit.md](slop-audit.md).

## Audit heuristics

These are review questions, not new rules and not new numbers [K56].

- The exit should be shorter or subtler than the enter. If the exit uses the same travel and the same token, ask why.
- A secondary motion should stay about one third as prominent as the primary motion it supports. If it is as large, as long, or as loud, it is competing, not supporting.
- A longer travel should not keep the shortest duration token with no reason. Scale within the existing tokens (press, fast, base, slow). Do not invent a multiplier.
- Do not require three layers of motion. Ambient motion is out of place on utility UI. `still` is allowed.

The stagger cap stays the token in [tokens.md](tokens.md). A studied note that allowed a longer dramatic stagger is not adopted.
