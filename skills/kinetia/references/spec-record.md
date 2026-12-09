# Motion Spec Record

Fill one record for each motion before implementation, show it with the code, and report only checks actually run.

```text
Motion: <name>        Decision: animate | still | reduce        Medium: code | lottie | rive
Intent: <one sentence: what moves, why, how it feels>
Allowed: <deliberate devices the Intent permits | none>
Profile: restraint | polish | play        (from Provenia C2 if installed; else assumed)
Trigger: <action>  Frequency: <rare | often | constant>
From → To: <first state> → <last state>   Pivot: <origin>
Timing: <token> + <ease token | spring preset>
Expect: <duration near a token; curve family; holds: none | hold A-B ms at <where> (<code location>)>
Interrupt: <what happens if the user reverses mid-way>
Reduced: <still alternative or crossfade>   Direction: <mirrors in RTL? yes/no + why>
Evidence: L1 lint=<..>  L2 probe=<..>  L3 render=<..>  L4 record=<frames cited>  rtl=<..>  reduced=<..>
Verified: VERIFIED | PARTIAL | NOT_TESTED | UNVALIDATED (intent not approved; write the evidence status in brackets)
```

## Save button: illustrative specification

This is a newly constructed example; the original research example was unavailable. It is a specification, not an executed test.

```text
Motion: save-button state feedback    Decision: animate
Trigger: submit save    Frequency: often
From → To: idle → saving → saved or error    Pivot: button center
Timing: press token + ease-out; state feedback uses fast token + ease-out
Interrupt: a second press while saving does not start another request; keep the current saving state. A failed request goes to error, retains the user's changes, and offers retry. Retry starts one new request. Do not indicate success before confirmation.
Reduced: replace scale or travel with immediate state changes or a short opacity change; keep the label and feedback visible.
Direction: no horizontal travel; text and layout follow the document direction.
Verified: lint=SKIPPED probe=SKIPPED rtl=SKIPPED reduced=SKIPPED (NOT_TESTED)
```

| State | Observable behavior |
|---|---|
| Idle | Save is available when there are changes. |
| Saving | Show saving feedback and prevent duplicate submission. |
| Saved | Confirm success only after the request succeeds; allow future edits. |
| Error | Explain that saving failed, preserve edits, and allow retry. |

Ensure status and error feedback are available to assistive technology, and preserve focus when state changes. Actual implementation must test the double press, failure, retry, reduced motion and RTL behavior.

## Field rules (2.0)

- `Intent`: one sentence. Passes the guessability test or is marked default.
- `Allowed`: deliberate devices the Intent permits, or `none`. Anything the code does that is not here is a tell.
- `Profile`: `restraint`, `polish` or `play`. Chooses tokens only. Add `(assumed)` when personality was not read from Provenia.
- `Medium`: `code` unless the user asks for an asset or the motion is an authored interactive or linear asset. `lottie` for linear assets, `rive` for interactive state-machine assets.
- `Expect`: what the recording should show: duration near a token, curve family, and intended holds. Holds are written as `hold A-B ms at <where>` with times counted from the first moving frame. A hold must also name where the code produces it (`keyframes 60%-100% in card.css`). A hold with no code location is not accepted as evidence.
- `Evidence`: one entry per check with its level, result and citation (file path, frame numbers or times). A level that did not run is written `NOT_TESTED`.
- `Verified`: `VERIFIED`, `PARTIAL`, `NOT_TESTED`, or `UNVALIDATED`. Semantics of `UNVALIDATED`: **the Intent was not approved by a person.** It never upgrades or hides evidence. Write it as `UNVALIDATED (evidence: PARTIAL)`. Only a person approving the Intent clears it. (Proposed as D-25; see DECISIONS_D22_D24.md.)
- Old records without the new fields stay valid for `light` scope. For `medium` and `full`, Intent, Allowed and Profile are required.

## Example (illustration, not a run)

```text
Motion: task sheet open       Decision: animate           Medium: code
Intent: The sheet rises from the tapped row so the user keeps their place; it must feel quick and quiet because it opens many times a day.
Allowed: none
Profile: restraint (assumed)
Trigger: tap on row         Frequency: often
From -> To: row at rest -> sheet docked at bottom     Pivot: tapped row
Timing: fast + ease-out token
Expect: duration near the fast token; ease-out family; holds: none
Interrupt: a second tap reverses from the current position, no jump
Reduced: crossfade, no travel      Direction: vertical, does not mirror in RTL
Evidence: L1 lint=NOT_TESTED  L2 probe=NOT_TESTED  L3 render=NOT_TESTED  L4 record=NOT_TESTED  rtl=NOT_TESTED  reduced=NOT_TESTED
Verified: NOT_TESTED
```
This example is a template illustration. It does not describe a real run.
