# Refactor a design

Turn a design into what the owner likes, without losing anything it does.

## 1. Know what it does

Before changing anything:

1. Run [verify.md](verify.md). The fails are the work list, and its *Style* line says what to keep.
2. List every **function**: each thing a user can do or find out here, including ones behind menus, shortcuts, hover and empty or error states. Read the code as well as the screen.
3. Save a screenshot as "before".

Put the design somewhere safe to change:

| Given | Work on |
|---|---|
| A web app | The code, in place, on its own branch. Never the branch it is on now. Not a git project? Copy the files first. |
| An HTML file | A copy beside it. |
| A Spill design | A copy, as a new variant: `spill.design.duplicate` with a `variant` (`spill help spill.design.duplicate`). |
| A screenshot | A working HTML page that rebuilds it. |

## 2. Change it, large to small

Finish each step across the whole screen before the next.

1. **Remove** what has no job (PUR). Keep a list of what went and why.
2. **Flow, layout, focus** (HIE). Put the main task first. Put controls next to what they change.
3. **Spacing and type** (SPC, TYP). Set the gap on containers. Compact, then even.
4. **Color, surfaces, corners** (COL, SUR, CTL, DEC).
5. **States, motion, words** (STA, MOT, COP). Where an action changes a list, opens something or takes time, show the change as in T-11.
6. **Baseline** (FUN).

Use the project's own components and tokens where it has them. Add no new dependency without asking.

### Keeping its style

The result should still look like the same product, only better made.

- In the areas where the project has a style, use its values: move strays to the nearest one it already uses, and add no new ones unless something is missing, such as an error color. Pick that to suit the rest.
- A project with only one or two colors: build the missing ones from its brand color with `scripts/palette.mjs`, instead of mixing its color with the house grays.
- In the other areas, use the house values. Check that the two sit well together: a square project gets square menus too.
- Change a style value only when a check that is always the owner's needs it, and list it in the report.

### Changing the flow

Anything about the design may change, including the steps of a task, without asking first.

- Change a flow to make it shorter or clearer: fewer steps, fewer screens, fewer choices at once. Never for novelty.
- Every function on the list can still be done. Moving it is fine, losing it is not.
- Actions that delete, pay, send or publish keep their confirmation or undo. If one had neither, say so in the report.
- Leave what the app does alone: data, requests and rules stay as they are.

## 3. Check it

1. Verify again, in light and dark, and in every state you touched.
2. Go through the function list and **use** each one in the browser. Reading the code is not enough.
3. Fix what fails and repeat. After three rounds, stop and say what is left and why.

## 4. Report

```
Style: type, corners from the screen; color from theme.css. House: spacing, surfaces, controls, icons, motion.
<Screen>: 11 must fails, now 0. 8 should fails, now 1.
Before: <image>   After: <image>

Removed
- "Welcome back, Sam!": says nothing the user can use.

Flow
- Approving took 3 steps (open, review tab, approve). Now 1: approve from the row, with undo.

Style values changed
- Description gray #b8b0a0 to #8c7f6c: too light to read (FUN-1).

Fixed: PUR-1, SPC-1, SPC-3, HIE-2 ...
Left: CTL-1, the date picker comes from a library.
Functions: 9 before, 9 after, all used in the browser.
```

Say plainly what you did not check. If the owner corrects the result, go to [learn.md](learn.md).
