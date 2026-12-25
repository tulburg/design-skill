# Baseline function

What any usable screen needs. These apply everywhere and enforce no taste entry. How to run checks and report them: [verify.md](verify.md).

## FUN-1 Text can be read

**must** · measured · enforces baseline · from Baseline; D-4

- **Rule:** Titles, body text and controls reach 4.5:1 contrast, or 3:1 from 24px up. Descriptions, times and authors reach 3:1. Rounded to one decimal, and measured at rest, not on hover.
- **Does not apply:** Disabled controls and logos.
- **Verify:** Script: `FUN-1`. It treats text in the description color as secondary. Confirm that none of it is needed to act or decide: a status, a due date or how long someone has waited is, the time of the last edit is not.
- **Pass:** A 3.4:1 "Edited 2 hours ago".
- **Fail:** A 3.4:1 error message.
- **Fix:** Use the body color, or the supporting text color (T-9) when it should stay quieter. A status under a title moves to its own place in the row, so it is not read as a description (HIE-3). For a real description, use the description color.

## FUN-2 Targets are big enough

**must** · measured · enforces baseline · from Baseline

- **Rule:** Anything clickable is at least 24 by 24px.
- **Does not apply:** Links inside a sentence.
- **Verify:** Script: `FUN-2`.
- **Pass:** A 12px icon in a 24px button.
- **Fail:** A 12px close icon that is its own target.
- **Fix:** Grow the target, not the icon.

## FUN-3 Controls have names

**must** · measured · enforces baseline · from Baseline

- **Rule:** Every button, link and field has a name that a screen reader can say.
- **Does not apply:** Hidden elements.
- **Verify:** Script: `FUN-3`.
- **Pass:** `aria-label="Close"` on an icon button.
- **Fail:** An icon button with no label.
- **Fix:** Add a label.

## FUN-4 The keyboard reaches everything

**must** · measured · enforces baseline · from Baseline

- **Rule:** Everything that can be clicked can be reached and used from the keyboard.
- **Does not apply:** Shortcuts that repeat a reachable action.
- **Verify:** Script: `FUN-4` lists clickable elements that cannot take focus.
- **Pass:** A real `<button>`.
- **Fail:** A `<div>` with a click handler.
- **Fix:** Use a button or a link.

## FUN-5 Nothing is cut off

**must** · measured · enforces baseline · from Baseline

- **Rule:** The page does not scroll sideways, and text is not clipped without an ellipsis or pushed out of its row, button or card.
- **Does not apply:** Tables, boards and canvases that are meant to scroll.
- **Verify:** Script: `FUN-5`. Run it at 1280 wide, and at the narrowest size the project says it supports. If it names none, use 1024 and say so. Run it with long text too (see *States* in [verify.md](verify.md)).
- **Pass:** A long title that ends in an ellipsis.
- **Fail:** A title cut through a letter.
- **Fix:** Let it wrap, or end it with an ellipsis and show it in full on hover.
