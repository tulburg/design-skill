# Purpose, spacing, hierarchy and states

The core. These apply in every project, whatever its style. Only the steps in SPC-4 are the project's to set. How to run checks and report them: [verify.md](verify.md).

## PUR-1 Every element has a job

**must** · judged · enforces T-1 · from Owner

- **Rule:** Each element helps the user decide, act, or know the state of something.
- **Does not apply:** Never skipped.
- **Verify:** Go through the script's inventory in order. For each element finish "Without this, the user could not ...". Write the job in a few words. "Looks good" or "fills the space" is not a job.
- **Pass:** "3 failed" next to a build name: the user knows to open it.
- **Fail:** A line under the page title reading "Manage everything in one place".
- **Fix:** Remove it, and report nothing else about it. If part of it was useful, move that part to where it is needed.

## PUR-2 Nothing is said twice

**must** · judged · enforces T-1 · from Owner

- **Rule:** The same fact, label or action appears once in a view.
- **Does not apply:** A total and its breakdown. A list and the details of the item selected in it. A second way to do something that is quicker or easier to reach, such as a shortcut or a menu item. The heading of a dialog or form that repeats the button that opened it. A short line that confirms what the user just did. The next step in an empty state (STA-6), even if the header has the same button.
- **Verify:** Compare the inventory with itself: equal text, equal numbers, two controls that do the same thing.
- **Pass:** The count is in the tab only.
- **Fail:** "12 invoices" in the title, in the tab and above the table.
- **Fix:** Keep the one nearest to where it is used.

## SPC-1 Matching sides match

**must** · measured · enforces T-2 · from Owner

- **Rule:** Left and right padding are equal, and top and bottom padding are equal.
- **Does not apply:** A control with an icon or key on one side may be up to 4px tighter on that side. A scroll area may have extra space at its end.
- **Verify:** Script: `SPC-1`. For each hit, look at it. If it is one of the exceptions, say which.
- **Pass:** A card with 12px on all sides.
- **Fail:** A card with 12px left, 16px right.
- **Fix:** Set all sides to one step: 12px for a card, or the project's own card padding if it is 16px or less.

## SPC-2 Siblings are evenly spaced

**must** · measured · enforces T-2 · from Owner

- **Rule:** Items of the same kind in a row, column or list have the same gap.
- **Does not apply:** A larger gap that starts a new group, when the group is labeled or clearly different.
- **Verify:** Script: `SPC-2`.
- **Pass:** Six rows, 4px between each.
- **Fail:** Gaps of 8, 8, 14 and 8px in one list.
- **Fix:** Put the gap on the container and remove margins from the items.

## SPC-3 One component, one size

**must** · measured · enforces T-2 · from Owner; unslop

- **Rule:** The same component has the same padding, height and corner everywhere on the screen.
- **Does not apply:** Named sizes, such as a small and a normal button, used on purpose.
- **Verify:** Script: `SPC-3`.
- **Pass:** Every row is 36px high.
- **Fail:** Three cards with 12, 14 and 16px padding.
- **Fix:** Use the most common value for all of them.

## SPC-4 Spacing is on the steps

**should** · measured · enforces T-6 · from Spill

- **Rule:** Padding, margins and gaps use the profile's steps, or the project's own.
- **Does not apply:** Values that come from centering or filling space.
- **Verify:** Script: `SPC-4`.
- **Pass:** 8px gap, 12px padding.
- **Fail:** 13px padding, 7px gap.
- **Fix:** Move to the nearest step, the smaller one when it is a tie.

## SPC-5 Space does something

**should** · judged · enforces T-2 · from D-2

- **Rule:** Empty space groups or separates things. There is no band of space that does neither.
- **Does not apply:** The free area of a canvas, map or editor.
- **Verify:** Look at the largest empty areas. Name what each one separates.
- **Pass:** 16px between two groups with 6px inside each.
- **Fail:** A 96px band above a table with nothing in it.
- **Fix:** Close it up. Give the room to the content.

## HIE-1 One thing to look at first

**must** · judged · enforces T-3 · from D-2

- **Rule:** One element stands out, and it is what the user came for.
- **Does not apply:** A screen that is only a list or an editor: the content is the focus.
- **Verify:** Shrink or blur the screenshot. Leave the buttons aside (HIE-2 covers them). Name the content that stands out most and what the user came for. They must match.
- **Pass:** The failing build stands out in a list of passing ones.
- **Fail:** Four equal cards, and the task sits in the third.
- **Fix:** Mute the others before making the main one louder.

## HIE-2 One primary action

**must** · measured · enforces T-3 · from D-2

- **Rule:** At most one filled primary button shows at a time, and it is the main task. The page and the panels on it are one view; an open dialog is its own.
- **Does not apply:** Lists where every row repeats the same action: use outlined buttons there.
- **Verify:** Script: `HIE-2` counts the filled buttons. Even when it passes, confirm that the filled one is the main task. Everything about which button is filled is reported here, not under HIE-1.
- **Pass:** "Send" filled, "Save draft" outlined.
- **Fail:** "Export", "Share" and "Save" all filled.
- **Fix:** Keep the main task filled and outline the rest.

## HIE-3 Title and description differ in color

**must** · measured · enforces T-9 · from D-4

- **Rule:** A description, time or author is clearly lighter than the title it belongs to.
- **Does not apply:** A title with no description. A label for the value under it, which only sits near the title.
- **Verify:** Script: `HIE-3`. The title's contrast must be at least 3 times the description's.
- **Pass:** Title `#18181b`, description `#8a8a93`.
- **Fail:** Title and description both near-black, differing only in weight.
- **Fix:** Use the description color from T-9.

## HIE-4 Finished things step back

**should** · judged · enforces T-3 · from Spill

- **Rule:** Done, inactive and old items are muted next to the ones that need the user.
- **Does not apply:** A history or archive, where everything is finished.
- **Verify:** Find items with different status. Compare how strong they look.
- **Pass:** Done rows are gray, the late one has an amber word.
- **Fail:** Done rows with a bright green badge, open ones plain.
- **Fix:** Mute the finished ones: regular weight and the supporting text color, which can still be read (FUN-1). Not the description color for anything needed to find the item.

## HIE-5 Equal weight means equal importance

**should** · judged · enforces T-3 · from unslop

- **Rule:** Blocks of the same size and style really are equally important.
- **Does not apply:** Lists of the same kind of item.
- **Verify:** For each row of equal cards, ask which one matters most. If there is an answer, the layout should show it.
- **Pass:** One wide chart, three small numbers above it.
- **Fail:** Four identical cards, each with its own chart.
- **Fix:** Give the lead item more room or put it first.

## STA-1 Hover shows

**must** · measured · enforces T-4 · from D-2

- **Rule:** Every clickable thing changes a little on hover.
- **Does not apply:** Touch-only screens. The tab or row that is already selected.
- **Verify:** Script: `STA-1` compares styles before and during hover.
- **Pass:** The row background moves one step.
- **Fail:** Nothing changes.
- **Fix:** Change the background or border by one step. Do not move or grow it.

## STA-2 Focus shows

**must** · measured · enforces T-4 · from D-2

- **Rule:** Every control shows a visible ring when reached with the keyboard.
- **Does not apply:** Never skipped.
- **Verify:** Script: `STA-2` compares styles before and during keyboard focus.
- **Pass:** A 3px ring in the focus color.
- **Fail:** `outline: none` and nothing in its place.
- **Fix:** Add the focus ring from T-4.

## STA-3 Press responds

**should** · measured · enforces T-4, T-11 · from Emil Kowalski

- **Rule:** Buttons react at the moment they are pressed.
- **Does not apply:** Text links.
- **Verify:** Script: `STA-3`.
- **Pass:** `scale(0.97)`, or a slight inset.
- **Fail:** No change until the action finishes.
- **Fix:** Add `scale(0.97)` on press, about 120ms.

## STA-4 Disabled explains itself

**must** · judged · enforces T-4 · from Spill

- **Rule:** A disabled control looks disabled, and the reason is written next to it.
- **Does not apply:** Only these: a Save button before anything changed, and a step control at its end.
- **Verify:** Find every disabled control. Quote the words on screen that say why. If there are none, it fails, even if you can work the reason out from a status or another button.
- **Pass:** "Answer Q-3 to build" under the button.
- **Fail:** A gray "Continue" with no hint.
- **Fix:** Add the reason in one short line, or let the button work and explain on click.

## STA-5 Loading is designed

**must** · judged · enforces T-4 · from D-2

- **Rule:** Anything that can take more than about a second shows it is working, without moving the layout.
- **Does not apply:** Screens whose data is always present, and prototypes with no real requests.
- **Verify:** Find where data loads or an action waits. Look for its loading state in the code or by slowing the network.
- **Pass:** Rows keep their height while loading.
- **Fail:** A blank area, then everything jumps in.
- **Fix:** Hold the space and show progress where the result will appear.

## STA-6 Empty is designed

**must** · judged · enforces T-4 · from D-2

- **Rule:** A list, table or search with nothing in it says what belongs there and offers the next step in the same place. A button elsewhere on the screen does not count.
- **Does not apply:** Lists that can never be empty.
- **Verify:** Find each list. Look at zero items for every way to get there: no data at all, each filter, and a search with no match. Combine a filter with a search too. One message that is wrong for its case is a fail.
- **Pass:** "No invoices yet" and a "New invoice" button.
- **Fail:** A table header above nothing.
- **Fix:** One line on what goes here, and the action that adds it.

## STA-7 Errors help

**must** · judged · enforces T-4, T-12 · from D-2

- **Rule:** An error says what went wrong and what to do, next to where it happened.
- **Does not apply:** Screens with nothing that can fail, and prototype actions that make no request. Form fields always apply, and so do local actions that can fail, such as copying.
- **Verify:** Find each action or field that can fail. Read what the user would see, and where: under its own field, or beside the button that failed. A success message that shows without waiting for the result is a fail.
- **Pass:** "That email is already used. Sign in instead?" under the field.
- **Fail:** "Something went wrong" in a corner.
- **Fix:** Say the cause and the way out, beside the cause.
