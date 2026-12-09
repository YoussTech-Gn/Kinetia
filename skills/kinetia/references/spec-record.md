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
Interrupt: <what happens if the user reverses mid-way>
Reduced: <still alternative or crossfade>   Direction: <mirrors in RTL? yes/no + why>
Verified: lint=<..> probe=<..> rtl=<..> reduced=<..>  (VERIFIED | PARTIAL | NOT_TESTED)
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
