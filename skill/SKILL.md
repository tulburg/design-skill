---
name: design-skill
description: The owner's personal taste for tools and web apps, with 63 checks to verify a design and a workflow to refactor any design into that taste. Use whenever building, reviewing, polishing, restyling, redesigning or refactoring the interface of an app, tool, dashboard, editor, admin panel, settings page, form, table, dialog or component, in code, in a screenshot or in Spill, and when asked "does this look right", "check this design", "make this look good" or "make this mine". Also use when the owner corrects a design, to turn the correction into a check. Not for landing pages, marketing sites, slides, logos or brand work.
---

# Design skill

One person's taste for tools and web apps, written so an agent can apply it and check it.

## What matters most

1. **Everything on screen has a job.** If it only decorates, remove it.
2. **Compact and even.** Tight spacing, matching sides, equal gaps.
3. **One place to look first**, and one primary action.
4. **Every state is designed**: hover, focus, pressed, disabled, loading, empty, error.
5. **A title and its description differ clearly in color.** Color otherwise appears only where it means something.

When two rules pull apart, the earlier one wins.

## Pick the workflow

| Asked to | Do |
|---|---|
| Review, check or critique | [references/verify.md](references/verify.md). Report only; change nothing. |
| Refactor, polish, restyle or redesign | [references/refactor.md](references/refactor.md) |
| Build something new | Read [references/taste.md](references/taste.md) first, build to it, then verify and fix before showing it. |
| Correct a design you made, or settle a taste question | [references/learn.md](references/learn.md) |

## Always

- **Read [references/taste.md](references/taste.md) before touching a design.** It has the values and the reasons.
- **Measure, do not guess.** `node scripts/measure.mjs <url | file.html | spill:S-1/ab-2>` reads the real numbers (Node 22 and Chrome; nothing to install).
- **The project keeps its look.** Its design system, or a deliberate style already on the screen, decides fonts, sizes, colors, corners, surfaces, spacing steps, control heights, icons and motion speed. Each is decided separately, and the house values fill what is left. Everything in the list above applies in any style. How to tell: [references/checks.md](references/checks.md#whose-style).
- **This skill stands alone.** Do not combine it with another design skill.
- **Do not invent taste.** Areas marked open in the profile have no answer yet. Say what you chose and offer samples.

## Files

- `references/taste.md`: the profile, 15 entries
- `references/checks.md`: order, levels and the index of all checks. The checks are in `checks-core.md`, `checks-look.md`, `checks-tables-forms.md`, `checks-motion-copy.md` and `checks-function.md`
- `references/verify.md`, `refactor.md`, `learn.md`: the workflows
- `references/changes.md`, `left-out.md`: what changed, and what was left out
- `scripts/measure.mjs`: the measuring script
- `scripts/palette.mjs`: builds a light and dark palette from one brand color
- `CREDITS.md`: sources
