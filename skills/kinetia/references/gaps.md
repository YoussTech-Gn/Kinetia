# Motion gaps

A gap is a state change that drops a spatial link: something appears, swaps, or moves in the layout with no transition from where it was. Finding a gap is not an order to animate it. `still` is valid when the instant change is clearer [K57].

Search the project. Then decide per hit. Do not add motion to every match.

## Web

Conditional render with no exit. In React, look for a condition that mounts or unmounts a panel:

```text
rg "&&\\s*[(<]|\\?\\s*[(<]" src
```

If the element is gone on the next frame, there is no exit to reverse. Note the file and line. Ask whether the person needs to see where it went.

A ternary that swaps two components:

```text
rg "\\?\\s*<\\w+[^>]*>\\s*:\\s*<\\w+" src
```

Two different trees in one expression replace each other. That is a gap only when the person loses track of which object moved.

Dynamic style with no transition. A style object or a CSS declaration that changes `transform`, `opacity`, or a position on state, while the same rule has no `transition` and no animation library:

```text
rg "style=\\{\\{" src
```

Read the rule that paints the changed property. A missing transition is a gap only when the change is spatial. A colour change can stay instant.

List insert or remove with no layout motion. Look for a mapped list whose items appear or disappear by key, with no layout animation and no exit:

```text
rg "\\.map\\(" src
```

One list is enough to inspect. Do not stagger it just because it is a list. See [slop-audit.md](slop-audit.md).

## Expo and React Native

The same four shapes, in the components that render the screen:

- A condition that returns `null` or omits a sheet, with no exiting animation on that component.
- A ternary that swaps two screens or two rows in place.
- An animated style that writes a new `transform` or `opacity` from a value that jumps, with no timing or spring on that write.
- A `FlatList` or mapped list that inserts rows with no layout transition.

For each hit, write the file and line, what spatial link is lost, and whether the decision is `animate`, `still` or `reduce`. A gap left as `still` needs the reason in the Spec Record.
