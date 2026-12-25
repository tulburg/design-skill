# Taste profile

How the owner's tools and web apps should look, feel and work. Every check in this skill enforces an entry here.

**Two layers.** The owner's taste decides how a tool works and how its parts relate. The project decides its look.

| Always the owner's | The project's to set |
|---|---|
| T-1 to T-4: purpose, compact and even, one focus, every state | T-5 fonts, sizes, weights |
| T-12 copy, T-13 no decoration | T-6 spacing steps |
| The lines marked **In any style** in T-5 to T-11, T-14 and T-15 | T-7 surfaces and shadows, T-8 corners |
| Baseline function (FUN) | T-9 colors, T-10 control heights and icons, T-11 speed, T-14 and T-15 sizes, lines and label position |

The values in T-5 to T-11, T-14 and T-15 are the **house values**: what an area gets when the project has no style there. How to tell, area by area: [checks.md](checks.md#whose-style).

**When entries pull apart,** the lower number wins. Removing something beats styling it. Even spacing beats a value on the scale.

**Sources.** D-n is a decision the owner made on the project board. "Owner" is something they wrote there or while correcting Spill. Spill is the owner's app, picked as the one that already looks right (D-1). unslop and Emil Kowalski's skill fill gaps (D-8), and lose wherever they disagree with the owner.

---

## T-1 Purpose comes first

Everything on screen has a job: it helps the user decide, act, or know the state of something. Text, labels, counts, badges, icons and boxes that are only there to be seen are removed.

- **Test:** finish the sentence "Without this, the user could not ...". If the only ending is "see it", remove it.
- **Also remove:** anything the screen already says elsewhere, and helper text that explains an obvious control.
- **Why:** each extra thing makes the useful things harder to find.
- **Source:** Owner, who called it the most important check: nothing goes on the UI just for display.

## T-2 Compact and even

Spacing is tight and considered. Matching sides get matching padding, siblings get equal gaps, and one component has one padding everywhere it appears.

- Space inside a group is smaller than space between groups.
- Space is there to group or separate. Space that does neither is waste.
- **Why:** a tool is used all day. Tight layouts show more at once, and even ones read faster.
- **Source:** Owner ("compact", "spacing and padding must be even and well considered"); D-2, which names oversized padding, type and cards.

## T-3 One place to look first

Each screen has one clear focus and one primary action. Finished and inactive things are muted. Strong color is kept for what needs the user.

- **Test:** squint. One thing should still stand out, and it should be the thing the user came for.
- **Why:** when everything is loud, the user has to read the whole screen to find their next step.
- **Source:** D-2 (weak hierarchy); Spill, where finished cards fade and open questions do not.

## T-4 Every state is designed

Hover, focus, pressed, disabled, loading, empty and error each have a deliberate look.

- An empty state says what belongs here and offers the action that fills it.
- An error says what went wrong and what to do about it.
- A disabled control says why, next to it, when the reason is not obvious.
- Focus is a visible 3px ring in the focus color.
- **Why:** a screen with no reaction or no empty state feels broken exactly when the user is unsure.
- **Source:** D-2 (missing states); Spill for the focus ring and for giving the reason beside a disabled button.

## T-5 Type

| Use | Size / line | Weight |
|---|---|---|
| Counts and tight meta | 11 / 16 | 500 |
| Descriptions, meta, pills, section labels | 12 / 16 | 400 to 500 |
| Body, controls, rows | 13 / 18 | 400 to 500 |
| Card and row titles | 14 / 20 | 600 |
| Panel titles | 15 / 20 | 600 |
| Sheet or page title | 24 / 30 | 600 |

- Geist for the interface. Geist Mono for IDs, counts, times and keys. Fall back to the system fonts.
- Use weight and color for importance before using size. Nothing goes above 600.
- Section labels are in normal case, never spaced capitals: 12px, weight 500, `#71717a`.
- Numbers that line up in a column use tabular figures.
- **In any style:** few sizes, weight and color before size, labels quieter than what they label, numbers that line up.
- **Why:** few sizes keep a dense screen calm, and a smaller scale leaves room for the content.
- **Source:** Spill; D-9 for labels, picked from two samples (Spill itself uses capitals); unslop for tabular figures.

## T-6 Spacing steps

2, 4, 6, 8, 10, 12, 16, 20, 24. For page-level space only: 32, 40, 48, 64.

| Use | Value |
|---|---|
| Icon to its label | 6 to 8 |
| Title to its description | 2 |
| Between related items | 4 to 8 |
| Between rows of a card | 10 |
| Card padding, all sides | 12 |
| Sheet padding | 20 to 24 |

- **In any style:** a short list of steps, matching sides, equal gaps, and tight.
- **Why:** a short list of steps is what makes spacing look decided.
- **Source:** Spill, with its stray 3, 5, 7, 9 and 14px values left out; Owner ("reduce the spacing", padding that did not match the component defaults).

## T-7 Surfaces

| Role | Light | Dark |
|---|---|---|
| Canvas | `#f6f6f4` | `#111113` |
| Card, bar, sheet | `#ffffff` | `#1a1a1d` |
| Inset area | `#f4f4f5` | `#232327` |
| Border, 1px | `#e4e4e7` | `#2c2c31` |

- Borders separate things. Shadows are only for what floats: bars, menus, sheets.
- Shadows are soft and neutral: `0 4px 16px` at 6% for a bar, `0 12px 40px` at 10% for a sheet.
- A shadow is never cut off by its container.
- **In any style:** one way to separate cards, used throughout, and what floats is clearly on top.
- **Why:** thin borders separate without taking space, and a shadow then really means "this is on top".
- **Source:** Spill; Owner (reported a clipped shadow twice).

## T-8 Corners

| Use | Radius |
|---|---|
| Small tags, keys | 4 |
| Small controls | 6 |
| Buttons, inputs, options | 8 |
| Cards, bars, menus | 12 |
| Sheets, dialogs | 16 |
| Pills, dots | full |

- An inner corner is the outer corner minus the padding between them, and at least 4px.
- Nothing looks rounder than the card it belongs with, pills aside.
- **In any style:** few values, one per kind of element, and inner corners nest.
- **Why:** corners that do not nest look like parts from different kits.
- **Source:** Spill, reduced from about a dozen values to six; Owner (a chat box rounder than the spec card); unslop for the nesting rule.

## T-9 Color carries meaning

| Role | Light | Dark |
|---|---|---|
| Titles, body, primary button | `#18181b` | `#f4f4f5` |
| Supporting body text | `#3f3f46` | `#d4d4d8` |
| Section labels | `#71717a` | `#a1a1aa` |
| Descriptions, times, authors | `#8a8a93` | `#71717a` |
| Needs you | `#b45309` | `#fbbf24` |
| Done | `#15803d` | `#4ade80` |
| Focus, selection | `#6366f1` | `#818cf8` |
| Problem | `#b91c1c` | `#f87171` |

**How the eye sees them.** Judge and change colors by lightness (0 to 1), strength and hue (OKLCH), not by hex: equal steps there look equal.

- **Grays** are a ladder of lightness: text 0.21, supporting 0.37, label 0.55, description 0.64, border 0.92, canvas 0.97. In dark: 0.97, 0.87, 0.71, 0.55, 0.30, 0.18. They may lean slightly toward the brand's hue (strength up to 0.014), all by the same hue.
- **Hover and press** are two equal steps of 0.045 in lightness, in one direction.
- **Dark is built, not inverted.** Surfaces get lighter as they come forward: canvas 0.18, card 0.22, inset 0.26. Strong colors get lighter and a little calmer. Each role keeps its contrast.
- **Status colors stay apart for every eye.** Any two are at least 0.1 apart, also with red-green color blindness, which about 1 man in 12 has. That takes a difference in lightness, not only in hue. They have about equal strength. The three house values above are closer than this; replacements are drawn for the owner to pick from, and until then COL-4 may report them.
- **Color is never the only signal.** A word, an icon or a position says it too.

A project with one brand color: `node scripts/palette.mjs "#0f6674" --css` builds the rest, in light and dark, and checks each pair.

- A color appears only where it means something. The primary action is near-black, not a hue.
- **A title and its description differ clearly in color,** not only in size or weight.
- Descriptions sit below the usual 4.5:1 contrast on purpose (about 3.4:1). So text the user must read to act or decide is never styled as a description.
- Light and dark are both designed.
- **In any style:** a title and its description differ clearly, each color has one meaning and is never the only signal, statuses stay apart for every eye, and strong color is kept for the main action and what needs the user.
- **Why:** when color is rare, one amber word is enough to say "this needs you".
- **Source:** Spill; D-4, picked blind, then made slightly darker because it was "a bit too light". The dark description gray is Spill's, at a similar contrast (3.6:1).

## T-10 Controls

- Buttons, inputs and bars are 32 to 36px high. Small controls inside a row may be 24 to 28px.
- Labels are 13px, weight 500.
- One filled primary button, next to outlined or plain ones.
- Icons are line icons from one set, 16px, or 12px beside 12px text, in the color of their text.
- **In any style:** one height per row, one filled primary button, one icon set.
- **Why:** one control height lets rows line up without adjusting anything.
- **Source:** Spill.

## T-11 Motion

Motion has three jobs: show where something came from or went, show that an action registered, and show that work is going on. Everything else stays still. A screen with no motion is fine.

| How often it is met | Motion |
|---|---|
| From the keyboard, or many times an hour (filters, tabs, search) | None |
| Often: hover, press, selection | 120 to 150ms |
| Sometimes: menus, sheets, a change in a list | 150 to 200ms |

| Moment | What moves |
|---|---|
| Added to a list | It fades in, from 4px away. The others slide to make room, all at once. |
| Removed | It fades out in 120ms while the others close the gap. |
| Moved in a list | It slides to its new place. More than about 120px away: it fades in there, from 8px on the side it came from. |
| Opens, closes | Opens in 160ms, closes in about two thirds of that. |
| A value or status changes in place | The new one shows at once, with a faint tint behind it that fades within a second. Numbers do not count up. |
| Waiting | The button is busy at once. After 400ms, and only then, it says what it is doing, with a sign of work. |
| Undo | The same change, played back. |

- Starts fast and settles: `cubic-bezier(0.23, 1, 0.32, 1)`. Never ease-in.
- Buttons press in slightly (`scale(0.97)`). Menus grow from the control that opened them, starting at 0.95 or more, never from 0.
- **The user never waits for it.** Controls work while things move, and a new action starts from where things are now, not from where they were going.
- Animate only transform, opacity and color, and name the properties. For a list, measure the rows before and after the change and move them with transform.
- Many items move together, never one after another.
- Loops are only for work that is really in progress.
- With reduced motion, movement goes and short fades stay, and every change can still be followed.
- **In any style:** motion has one of the three jobs, nobody waits for it, many items move together, nothing loops without a reason, and reduced motion is respected. Speed and curve are the project's.
- **Why:** motion should explain a change, and the user should never wait for it.
- **Source:** Emil Kowalski for frequency, easing, press, origin and interruption; Spill for the durations and reduced motion; Owner (a message box that kept animating in and out; "add some motion improvement"). The moments are a first proposal, not yet corrected by the owner.

## T-12 Copy

- Plain and specific. It names the thing and says what to do next.
- Buttons are verbs: "Build", "Send invoice". Labels and buttons have no closing period.
- No filler, hype, greetings or exclamation marks.
- A change says what it is compared with: "3 fewer than last month".
- **Why:** the words are most of a tool's interface. Vague ones cost a click to understand.
- **Source:** the owner's writing rules for their projects; unslop for comparisons and hype.

## T-13 No decoration

No gradients between colors, gradient text, glows, colored shadows, blurred blobs, sparkles, emoji as icons, or badges that carry no news.

- Stat cards hold a number, its label and its change. No tiny charts to fill them.
- **Why:** decoration spends attention and gives nothing back. It is T-1 applied to looks.
- **Source:** T-1; D-8, from unslop.

## T-14 Wide tables

For five columns or more. Fewer usually read better as a list of rows.

| Part | Value |
|---|---|
| Heading row | 32px, 12px text, weight 500, label gray |
| Rows | 36px, 13px text, one line each |
| Between rows | A 1px line in the border color. No stripes, no gaps |
| Between columns | 16px, with 12px at both ends |

- **Numbers** are right-aligned with tabular figures, and so is their heading. Everything else is left-aligned.
- **One column leads:** the name, in weight 500. IDs, suppliers and other things that only identify are in the description gray. What the user compares or acts on is in the text color.
- The status comes last. It is empty when there is nothing to say.
- A long name ends in an ellipsis and shows in full on hover. A row never grows.
- Selected: a faint tint and a 2px line at the left, in the focus color.
- The heading row stays in view when the rows scroll. In a narrow window the table scrolls inside its card, and the leading column stays.
- **In any style:** numbers line up on the right, headings line up with their column, rows have one height, and one column leads.
- **Why:** a table is for comparing down a column. Lines carry the eye across, and quiet columns let the important ones be found.
- **Source:** D-11, Table A picked over the same table with no lines. Heights, gaps, alignment and quiet columns are as drawn in that sample. Selected, scrolling and long names were not in it: they follow T-2, T-4 and T-9.

## T-15 Long forms

For eight fields or more. In a shorter form, labels may sit above.

| Part | Value |
|---|---|
| Labels | Beside the field, left-aligned, 120px wide, 12px from it |
| Fields | 32px high, one left edge and one width |
| Between fields | 8px |
| Groups | A 14px title, weight 600, and 20px between groups |
| Whole form | About 520px wide |

- Two to five fields to a group, named for what they are about.
- The main button comes after the last field, at the left edge, with Cancel beside it.
- An error sits under its field and lines up with it, not with the label.
- In a narrow window (under about 480px of form) labels move above their fields.
- **In any style:** fields share one edge and one width, long forms are grouped, errors sit at their field, and the main button follows the last field.
- **Why:** labels in one column can be scanned without reading the fields, and the form is about a quarter shorter.
- **Source:** D-12, Form B picked over the same form with labels above. Sizes and grouping are as drawn in that sample. Errors and narrow windows were not in it: they follow T-4 and FUN-5.

---

## Open

Nothing the owner has said or picked covers these yet. Do not present a guess as their taste. Follow T-1 to T-4, say what you chose, and offer it as a sample to pick from (see [learn.md](learn.md)).

- Charts
- Phone layouts
