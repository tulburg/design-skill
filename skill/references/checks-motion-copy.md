# Motion and copy

Motion checks need a running page. On an image, report them as could not verify. How to run checks and report them: [verify.md](verify.md).

## MOT-1 Motion has a job

**should** · judged · enforces T-11 · from Emil Kowalski; Owner

- **Rule:** Each animation shows where something came from or went, that an action registered, or that work is going on. Things done from the keyboard or many times an hour do not animate.
- **Does not apply:** Hover and press feedback. A screen where nothing moves: still is fine, and missing feedback is STA-1 or STA-3.
- **Verify:** List what animates, with `--record` for what an action moves. Say its job, and how often a daily user meets it.
- **Pass:** A finished order slides down to the finished ones.
- **Fail:** Every row fades in each time a filter is pressed.
- **Fix:** Remove the animation, or let it show the change instead.

## MOT-2 Short, and quick to start

**should** · measured · enforces T-11 · from Emil Kowalski; Spill

- **Rule:** Interface motion is 200ms or less and never uses ease-in.
- **Does not apply:** Large sheets, up to 300ms. Progress shown over time. A faint tint that fades after a change, up to a second.
- **Verify:** Script: `MOT-2`.
- **Pass:** 150ms with the profile's curve.
- **Fail:** 500ms ease-in on a menu.
- **Fix:** 120 to 200ms, `cubic-bezier(0.23, 1, 0.32, 1)`.

## MOT-3 Only cheap properties move

**should** · measured · enforces T-11 · from Emil Kowalski

- **Rule:** Transitions name transform, opacity or color. Never `all`, width, height, top, left, margin or padding.
- **Does not apply:** A progress bar's width.
- **Verify:** Script: `MOT-3`. With `--record` it also finds layout moved by JavaScript.
- **Pass:** `transition: background 120ms`
- **Fail:** `transition: all 300ms`
- **Fix:** Name the properties, and move things with transform.

## MOT-4 Loops mean work in progress

**should** · measured · enforces T-11 · from Owner; unslop

- **Rule:** Nothing repeats forever unless something is really happening.
- **Does not apply:** Spinners and live status while live.
- **Verify:** Script: `MOT-4` lists endless animations. Say what each reports.
- **Pass:** A dot that pulses while a build runs.
- **Fail:** A pulsing "New" badge.
- **Fix:** Make it still.

## MOT-5 Reduced motion is respected

**must** · measured · enforces baseline · from Emil Kowalski

- **Rule:** With reduced motion on, nothing slides, scales or loops.
- **Does not apply:** Screens with no movement.
- **Verify:** Script: `MOT-5` turns the setting on and looks again. With `--record` it also plays the same clicks again.
- **Pass:** The sheet fades in place.
- **Fail:** The sheet still slides.
- **Fix:** Add a `prefers-reduced-motion` rule that keeps only fades.

## MOT-6 Things open from their trigger

**should** · judged · enforces T-11 · from Emil Kowalski

- **Rule:** A menu or popover grows from the control that opened it, from 0.95 or more.
- **Does not apply:** Dialogs, which open from the center.
- **Verify:** Open each menu. Read its `transform-origin` and starting scale.
- **Pass:** Origin at the button, starts at 0.97.
- **Fail:** Grows from its own center, starting at 0.
- **Fix:** Set the origin to the trigger and start at 0.95 or more.

## MOT-7 Nobody waits for motion

**must** · measured · enforces T-11 · from Emil Kowalski; Owner

- **Rule:** Controls work while things move, and everything has settled within 400ms of the action.
- **Does not apply:** The button that is busy with the user's own request. A tint that fades.
- **Verify:** Script: `MOT-7`, with `--record`. Then press the same control quickly, five times: nothing jumps back, piles up or is ignored.
- **Pass:** Three orders finished in a second, each sliding away while the next is pressed.
- **Fail:** The list ignores clicks for 600ms while a row collapses.
- **Fix:** Change the data first and animate after. Start from the current position, not from the old end.

## MOT-8 Many things move together

**should** · measured · enforces T-11 · from Baseline

- **Rule:** Items that move because of one action start together.
- **Does not apply:** A first item followed by the ones that make room for it, within 50ms.
- **Verify:** Script: `MOT-8`, with `--record`.
- **Pass:** Fourteen rows close a gap in one move.
- **Fail:** Rows arrive one by one, 60ms apart.
- **Fix:** Remove the delays.

## MOT-9 Closing is quicker than opening

**should** · judged · enforces T-11 · from Emil Kowalski

- **Rule:** Things leave in about two thirds of the time they took to arrive.
- **Does not apply:** Things that close at once.
- **Verify:** Record both: `--click "#open" --click "#close" --record`. Compare the two.
- **Pass:** 160ms in, 110ms out.
- **Fail:** 200ms in, 400ms out.
- **Fix:** Shorten the way out.

## COP-1 Words are plain

**should** · judged · enforces T-12 · from Owner; unslop

- **Rule:** Text names the thing and what happens. No filler, hype, greetings or exclamation marks.
- **Does not apply:** User content.
- **Verify:** Read every string in the inventory aloud. Ask whether it would still fit a different product.
- **Pass:** "Send 3 invoices"
- **Fail:** "Supercharge your workflow!"
- **Fix:** Say what it does, with a verb for buttons.

## COP-2 Changes say compared with what

**should** · judged · enforces T-12 · from unslop

- **Rule:** A change names its comparison.
- **Does not apply:** A chart that shows both values.
- **Verify:** Find every plus, minus, arrow and percent.
- **Pass:** "3 fewer than last month"
- **Fail:** "+12%"
- **Fix:** Add the comparison.

## COP-3 One format per kind of value

**should** · judged · enforces T-12 · from unslop

- **Rule:** Money, dates and counts are written the same way across the screen.
- **Does not apply:** A full date where precision matters.
- **Verify:** List every number and date in the inventory by kind.
- **Pass:** $48,210 and $1,960.
- **Fail:** $48,210 beside $1,960.40.
- **Fix:** Pick the format the task needs and use it throughout.
