# Verify a design

Run the checks and report. Change nothing.

## 1. Get the design

| Given | Do |
|---|---|
| A web app running locally | Measure its URL. If it is not running, start it the way the project says to. |
| An HTML file | Measure the file. |
| A design in Spill | Measure `spill:S-1/ab-2` (spec, then artboard), from the project's folder. |
| A screenshot or image | There is nothing to measure. Read it by eye; see *Images* below. |

Say what kind of screen it is (list, detail, form, dashboard, editor, dialog, settings) and what the user comes to it for. One sentence. HIE-1 and PUR-1 depend on it.

## 2. Measure

```bash
node <this skill>/scripts/measure.mjs <url | file.html | spill:S-1/ab-2> --shot <temp>/screen.png
```

Look at the screenshot as well as the numbers.

- `results` holds each check with something to report, and `pass` the ones that passed. `nothingToTest` means the script found nothing it could test. That is "does not apply", unless you can see something it missed; then judge it by eye, and it counts as passed or failed. A judged check with nothing on screen to judge "does not apply".
- `inventory` is everything on the screen, numbered. Use its numbers for PUR-1.
- **Decide whose style it is**, one area at a time ([checks.md](checks.md#whose-style)). `page.systemSigns` shows signs of a design system, and `page.inUse` what the screen uses. Put the project's values in a file and measure again with `--style style.json`:
  `{"spacing": [0, 4, 8, 16], "sizes": [12, 14, 16], "weights": [400, 700], "families": 2, "radii": [0, 6], "heights": [[36, 40]], "secondary": {"light": ["#6b7280"], "dark": ["#9ca3af"]}, "maxMs": 200, "rows": "any", "labels": "above"}`
- Pass only the areas where the project has a style. The others keep the house values. `secondary` is the color of its descriptions; pass it when the project has a color for them, even one the screen forgets to use.
- For a deliberate style without a system, pass the few main values and leave the strays out, so they show up as fails. Copying every value on the screen would test it against itself.
- `--click CSS` and `--type CSS=text` reach a state first: an open menu, a dialog, an empty search. They run in the order given. `--dark` measures the dark theme, `--width 1024` a narrower window, `--scope CSS` one part of the page.
- `--record` records what each `--click` moves: what, for how long, by a style sheet or by a script, whether controls kept working, and the longest frame. Use it on each action that adds, removes, moves, opens or closes something. The result is in `page.motion`. MOT-7 and MOT-8 need it; without it they are "could not verify".
- `page.colors` gives each text color's lightness, strength and hue.
- A hit under `STA-1` or `STA-3` may be handled by a script on the page. Try it before calling it a fail.

A hit is a fail unless the check's *Does not apply* covers it. If it does, say which exception. You may also fail a check the script passed, when you can point at what it missed. Controls drawn by the browser itself are not checked.

### States

Measure these, and no others unless something looks wrong:

1. The screen as it opens, in light and in dark, and at the narrowest width the project names, or 1024.
2. Each tab or filter.
3. Each kind of item selected, such as late, draft and paid.
4. Each dialog, form and menu open, and each form sent empty, then with a wrong value.
5. Nothing to show: each empty filter, a search with no match, and a search inside a filter.
6. Long text, wherever a person wrote it, on this screen or elsewhere, such as a name or a message: "Westmorland and Partners International Holdings Limited of Northern England and Wales", and 60 letters without a space. For a number, the largest the field accepts.

## 3. Judge

Read the check files and answer every judged check, in the order in [checks.md](checks.md). Start with PUR-1 and go through the inventory line by line, giving each element its job.

Look for the loading, empty and error states in the code, or reach them. A state that exists but you could not reach is "could not verify", not a pass. A state that cannot happen here, such as a failed request in a prototype that makes none, "does not apply".

## 4. Report

Use this shape:

```
Style: type, corners from the screen; color from theme.css. House: spacing, surfaces, controls, icons, motion.
<Screen>, <kind>. The user comes here to <task>.
Result: fails, 3 must and 4 should.    (or: passes)

Must
- PUR-1  Header subtitle: "Manage everything in one place" has no job. Remove it.
- SPC-1  Details panel: left 12, right 20. Set both to 12.

Should
- TYP-3  Table headings: capitals. Use normal case.

Could not verify: STA-5 (no way to slow the data down).
Does not apply: TYP-4, COL-2.
Passed: 36 checks.
```

- The first line says where each style area came from: the project (and where you found it) or the house values.
- Every check ends up in exactly one of: fail, could not verify, does not apply, passed. The numbers add up to all the checks.
- The counts are of checks, not of problems. One check may list several.
- Each fail has its ID, where it is, what was found and the fix. Give the measured value when there is one.
- Within a level, put first the fix that improves the screen most.
- **It passes only when no must check fails or could not be verified.**
- **Do not nitpick.** Leave out a should fail that the user of the screen would not notice, and count it as passed. The project's own choices are not faults.
- One problem is one thing to fix. Report it once, under the check that comes first in the order, unless a check says otherwise. Two faults in one element that need two fixes are two problems.

## Images

- Measured checks are "could not verify", or "estimate" when the picture makes it plain, such as three filled buttons or clearly uneven padding. Never give a pixel value as if it were measured.
- Hover, focus, press, motion, names and keyboard checks are always "could not verify".
- Because of that an image alone never gets a full pass. Say "no fails that can be seen" instead.
