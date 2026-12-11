# Capturing the user's taste

When the user corrects motion ("too slow", "no bounce here"), offer to keep it as a rule so the next session does not repeat the mistake. Their opinion is input, not truth: check it against the sources first, as in [interaction.md](interaction.md).

## Flow

1. Name the rule in one line and ask: "Save this as a project rule?" Write nothing before a yes.
2. If it conflicts with a hard ban (for example "remove reduced motion"), do not save it. Say which ban and offer the nearest allowed rule.
3. If it conflicts with a default, save it with the reason; the Spec Record cites it as `Allowed:`.
4. Save to `.kinetia/taste.md` in the user's project, never inside the skill folder.

## Entry format

```text
Rule: <one imperative sentence>
Why: <the reason, in the user's context>
Said: "<the user's words, verbatim>"
Date: <YYYY-MM-DD>
Scope: project | screen <name>
Check: <lint rule id | probe check | none (manual)>
```

A rule with a check can be enforced; a rule with `none (manual)` is read-only advice. Priority: hard bans, then the saved taste rules, then Kinetia's defaults. Store no personal data.
