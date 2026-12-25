# Tables and forms

For tables of five columns or more and forms of eight fields or more. The script also reads tables built from lists and grids. How to run checks and report them: [verify.md](verify.md).

## TAB-1 Columns line up

**should** · measured · enforces T-14 · from D-11

- **Rule:** Numbers are right-aligned, and every heading lines up with its column.
- **Does not apply:** Numbers that are names, such as a phone number or an ID.
- **Verify:** Script: `TAB-1`.
- **Pass:** Stock counts and "In stock" share a right edge.
- **Fail:** Centered headings over left-aligned numbers.
- **Fix:** Right-align number columns and their headings. Left-align the rest.

## TAB-2 Rows are lines of one height

**should** · measured · enforces T-14 · from D-11

- **Rule:** Rows have one height and a thin line between them.
- **Does not apply:** A row the user opened. A project style with another way to separate rows, used in every table.
- **Verify:** Script: `TAB-2`.
- **Pass:** 36px rows with a 1px line.
- **Fail:** Striped rows, some taller because a name wrapped.
- **Fix:** Set one height, end long text with an ellipsis, and use lines.

## TAB-3 One column leads

**should** · measured · enforces T-14 · from D-11

- **Rule:** The name stands out, and columns that only identify are quiet.
- **Does not apply:** A table of only numbers.
- **Verify:** Script: `TAB-3` finds tables where every column looks the same. Otherwise ask which column the eye starts in.
- **Pass:** A weight 500 name, a gray supplier, dark counts.
- **Fail:** Nine columns in the same black.
- **Fix:** Weight 500 on the name, description gray on IDs and other quiet columns.

## TAB-4 A long table keeps its headings

**should** · judged · enforces T-14 · from Baseline

- **Rule:** When rows scroll, the headings stay. When columns scroll, the leading column stays.
- **Does not apply:** A table that always fits its window.
- **Verify:** Scroll to the last row, then narrow the window to 1024 and scroll sideways.
- **Pass:** A sticky heading row.
- **Fail:** Row 40 with nine unlabeled numbers.
- **Fix:** `position: sticky` on the heading row and the first column, inside the scrolling card.

## FRM-1 Labels sit beside the fields

**should** · measured · enforces T-15 · from D-12

- **Rule:** In a long form, labels sit to the left of their fields.
- **Does not apply:** Forms narrower than about 480px, and forms of seven fields or fewer. A project style with labels above, used in every form.
- **Verify:** Script: `FRM-1`.
- **Pass:** A 120px label column, then the fields.
- **Fail:** Thirteen labels above thirteen fields.
- **Fix:** Lay out each field as a row: label, then field.

## FRM-2 Fields share an edge and a width

**should** · measured · enforces T-15 · from D-12

- **Rule:** Fields start at one edge and have one width.
- **Does not apply:** Fields that are one thing together, such as a start and an end date. Checkboxes and switches.
- **Verify:** Script: `FRM-2`.
- **Pass:** Eleven fields, one left edge, one right edge.
- **Fail:** Four different widths down the page.
- **Fix:** Give the field column one width.

## FRM-3 Long forms are grouped

**should** · measured · enforces T-15 · from D-12

- **Rule:** Eight fields or more are split into named groups of two to five.
- **Does not apply:** A form that shows one step at a time.
- **Verify:** Script: `FRM-3`.
- **Pass:** "Company", "Delivery address", "Payment".
- **Fail:** Thirteen fields in one run.
- **Fix:** Group by what the fields are about. Do not add a line that explains the title.

## FRM-4 The main button follows the last field

**should** · measured · enforces T-15 · from D-12

- **Rule:** The main button comes after the last field, at the left edge of the form or of its fields.
- **Does not apply:** A bar that stays in view while the form scrolls.
- **Verify:** Script: `FRM-4`.
- **Pass:** "Add supplier" under the last field, at the left.
- **Fail:** "Save" at the top right.
- **Fix:** Move it to the end and align it left.
