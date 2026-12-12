# Choreography

Use this only when more than one element moves for one cause. One element needs no choreography, and `still` stays valid.

The usual mistake is adding a delay per item and animating the container and its children. Cut movers first, then run what is left together.

## Roles

Give each element one role before you write timing.

| Role | What it is | Rule |
|---|---|---|
| Lead | The element the user's action changed. | One lead per moment. It starts first and is never delayed. |
| Support | Context that explains the change (a backdrop, a neighbour that makes room). | Starts with the lead or at most one `--motion-stagger-step` after it. |
| Decoration | Anything that could be removed without losing meaning. | Never delays something the user must read or act on. Skip it under reduced motion and when frequency is often or constant. |
| Static | Everything that does not change. | Does not move. |

## Relations

- **Together:** same start. Default for lead and support.
- **Overlap:** the next starts before the previous ends, by whole stagger steps only. Use it for lists.
- **Sequence:** the next starts after the previous ends. Only when the order carries meaning (step 1 before step 2). Otherwise it just makes the user wait.
- **Carry:** one object moves through the change instead of two copies cross-fading (the continuity principle).

## Limits

- Delays are whole multiples of `--motion-stagger-step`. Do not add numbers.
- Total time stays inside the stagger cap (500 ms). For product UI a lower target, about 300 ms, is proposed to Provenia and is not a Kinetia rule until Provenia adopts it.
- The control the user touched still answers on the press token, whatever the sequence does later.
- "Every screen needs three layers" is not a rule here. Use the layer idea only to audit a screen that already moves: name the lead; if you cannot, the motion has no purpose.

Before code, list every moving element with start and duration. If the last one ends after the cap, shorten, group or cut, and write the number in `Expect:`. A queue does not count as meeting the cap.

Write the roles into the Spec Record's `Intent:` line, and list each moving element with its role in the final answer.
