# Examples

Seven screens refactored with the skill. The first three had no style of their own, so they got the house look. The fourth is shown in two project styles, and keeps both. The fifth is about motion, the last two about wide tables and long forms. Open `before.html` and `after.html` in a browser; both work. The "before" screens were written for this test, with common faults on purpose.

They are built for a desktop window. In a narrow one they stack, so nothing is cut off, but phone layouts are still an open question in the taste profile.

Every function below was used in a browser after the change.

## Deploys

| Before | After |
|---|---|
| ![](deploys/before.png) | ![](deploys/after.png) |

- **Removed:** the greeting and tagline, the gradients and glows, the emoji, and the notes on the numbers ("Blazing fast", "+12%!"), because none of them helps anyone act. The failed count went too, since the failed deploy is now open at the top.
- **Flow:** reading why a deploy failed took a click and a dialog. Now the failed one is already open, with Retry beside it. Other rows open in place.
- **Kept:** see deploys and their status, read the log, retry, roll back with a confirmation, average time, uptime, today's count.

## Team settings

| Before | After |
|---|---|
| ![](team/before.png) | ![](team/after.png) |

- **Removed:** the tagline, the "NEW" badge, the lines that repeat their headings, and the initials.
- **Flow:** inviting took three screens (email, role, confirm). Now it is one row, with undo. Changing a role was a link that cycled through the options; now you pick one. Removing asked in a browser dialog; now it happens at once, with undo.
- **Kept:** rename the team, invite with a role, change a role, remove someone.

## Support inbox

| Before | After |
|---|---|
| ![](inbox/before.png) | ![](inbox/after.png) |

- **Removed:** the slogan, the emoji, the colored tag on every fact, and "normal" priority (only high and low are worth saying).
- **Flow:** opening a ticket pushed the list around. Now the list stays and the ticket opens beside it. The message shows when its ticket is open, not in the list. A half-written reply is kept when you look at another ticket.
- **Kept:** three mailboxes, search, refresh, read, reply, assign, resolve, reopen.

## Repairs, in two styles

The same app and the same faults, in two projects that look different.

**Paper** has a clear style that was never written down: its typefaces, colors, square corners and 36px controls are used all over the screen. All four stay. Spacing, surfaces, icons and motion come from the house values.

| Before | After |
|---|---|
| ![](repairs/paper-before.png) | ![](repairs/paper-after.png) |

**Teal** defines only colors as tokens, and the rest was never chosen: 16px text, five different corners, 46 and 48px controls. The colors stay, and everything else gets the house values. A dark theme was added to suit its colors.

| Before | After |
|---|---|
| ![](repairs/teal-before.png) | ![](repairs/teal-after.png) |

- **Removed:** the slogan, the line that explains the form, and the two number cards, whose counts moved into the filter.
- **Flow:** three buttons per job, two of them always disabled, became the one step that comes next, with undo.
- **Kept:** add a job, filter by status, see what is due, start, mark ready, hand over.
- **Fixed in both:** uneven padding and gaps, five filled buttons competing with "Add job", customer names in the same color as the bike, no hover or focus, and an "Error" box that did not say what was wrong.

`paper-style.json` and `teal-style.json` are the values passed to the script with `--style`.

## Work orders, for motion

![](orders/after.png)

Open `orders/before.html` and `orders/after.html` in a browser. They are the same app and look the same; only the motion differs. Try each of these in both, slowly and then as fast as you can:

| Do this | Before | After |
|---|---|---|
| Remove an order, then undo | The list goes dead for over a second while every row arrives one by one | The row fades and the others close the gap in 180ms. Undo plays it back. |
| Mark an order as done | The whole list plays its entrance again | The order appears among the finished ones, and the rest make room |
| Open and close "New order" | It grows by pushing the page, and closes slower than it opens | A short fade over the details. Closing is quicker. |
| Press a filter | Every row animates, every time | Instant |
| Approve a quote | Nothing says it is working for the first moment, then the list animates | The button says "Sending approval" once the wait is long enough to notice, then the new status is tinted for a moment |

Undo brings back the last change only.

## Parts, a wide table

![](parts/after.png)

Nine columns. Before: striped rows, centered headings over left-aligned numbers, every column in the same black, and headings that sort but cannot be reached from the keyboard. After: thin lines, numbers that line up on the right, quiet part numbers and suppliers, and low parts first with the amount to order on the button.

## New supplier, a long form

![](supplier/after.png)

Fourteen fields. Before: labels above, four field widths, no groups, and "Save" at the top. After: labels beside the fields, one width, four groups, and errors under the field they are about.
