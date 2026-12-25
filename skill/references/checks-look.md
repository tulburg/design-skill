# Type, surfaces, corners, color, controls, decoration

"The profile's values", and any value named below, are the house values. Where the project has its own style, its values take their place, one area at a time ([checks.md](checks.md#whose-style)). How to run checks and report them: [verify.md](verify.md).

## TYP-1 Sizes are on the scale

**should** · measured · enforces T-5 · from Spill

- **Rule:** Text uses the profile's sizes: 11, 12, 13, 14, 15 and 24px.
- **Does not apply:** Text inside charts, images and user content.
- **Verify:** Script: `TYP-1`.
- **Pass:** 13px rows, 12px descriptions.
- **Fail:** 16px body and 18px card titles in a dense tool.
- **Fix:** Move to the nearest size on the scale.

## TYP-2 Nothing heavier than 600

**should** · measured · enforces T-5 · from Spill

- **Rule:** Weights are 400, 500 and 600.
- **Does not apply:** A logo.
- **Verify:** Script: `TYP-2`.
- **Pass:** A 600 title.
- **Fail:** An 800 heading.
- **Fix:** Use 600, and let color do the rest.

## TYP-3 Labels are in normal case

**should** · measured · enforces T-5 · from D-9; unslop

- **Rule:** Small labels are not in capitals or widely spaced.
- **Does not apply:** Abbreviations, codes, IDs, keyboard keys and text the user typed.
- **Verify:** Script: `TYP-3`.
- **Pass:** "Requirements"
- **Fail:** "REQUIREMENTS" with letter spacing.
- **Fix:** Normal case, 12px, weight 500, label gray.

## TYP-4 Numbers line up

**should** · measured · enforces T-5 · from unslop

- **Rule:** Numbers in a column use tabular figures or the mono font.
- **Does not apply:** Numbers inside sentences.
- **Verify:** Script: `TYP-4`.
- **Pass:** `font-variant-numeric: tabular-nums` on the amount column.
- **Fail:** Amounts that shift from row to row.
- **Fix:** Add tabular figures and align right.

## TYP-5 Two families at most

**should** · measured · enforces T-5 · from Spill

- **Rule:** One font for the interface and one mono.
- **Does not apply:** User content and code editors. A project with its own typeface for titles.
- **Verify:** Script: `TYP-5`.
- **Pass:** Geist and Geist Mono.
- **Fail:** Inter, a serif for headings, and a mono.
- **Fix:** Use the interface font.

## SUR-1 Only floating things cast shadows

**should** · judged · enforces T-7 · from Spill

- **Rule:** Cards on the page have a border. Bars, menus and sheets that sit on top have a shadow.
- **Does not apply:** Something being dragged. A project style that separates its cards with a soft shadow instead of a border, on every card.
- **Verify:** Script lists every shadow under `SUR-1`. For each, ask whether it floats above other content.
- **Pass:** A menu with a soft shadow.
- **Fail:** Every card with a border and a shadow.
- **Fix:** Remove the shadow and keep the border.

## SUR-2 Shadows are not cut off

**should** · judged · enforces T-7 · from Owner

- **Rule:** A shadow fades out fully on every side.
- **Does not apply:** Edges that touch the window.
- **Verify:** Zoom in on the edges of each shadowed element.
- **Pass:** The sheet's shadow fades on all sides.
- **Fail:** A flat line where the container clips it.
- **Fix:** Give the container room or stop it clipping.

## SUR-3 Corners are on the steps

**should** · measured · enforces T-8 · from Spill

- **Rule:** Corners are 4, 6, 8, 12, 16px or full.
- **Does not apply:** Inner corners worked out from the nesting rule.
- **Verify:** Script: `SUR-3`.
- **Pass:** 12px cards with 8px buttons.
- **Fail:** 9, 10 and 14px on one screen.
- **Fix:** Use the step for that kind of element.

## SUR-4 Corners nest

**should** · measured · enforces T-8 · from Owner; unslop

- **Rule:** Nothing is rounder than the card that holds it, and an inner corner near the edge is the outer corner minus the padding.
- **Does not apply:** Pills, dots and avatars.
- **Verify:** Script: `SUR-4`.
- **Pass:** 12px card, 4px padding, 8px items.
- **Fail:** 8px card holding a 16px input.
- **Fix:** Inner corner = outer corner - padding, at least 4px.

## COL-1 Color means something

**should** · judged · enforces T-9 · from Spill

- **Rule:** Every color that is not a gray says something: needs you, done, selected, problem.
- **Does not apply:** User content, charts with a legend, a project's brand color on the primary action, links, focus and selection.
- **Verify:** List every non-gray color and say what it means. The same color must mean the same thing each time.
- **Pass:** Amber only on what waits for the user.
- **Fail:** A purple icon, a blue icon and a teal icon on three equal cards.
- **Fix:** Use the text color. Keep the brand color where it marks the main action.

## COL-2 Light and dark both work

**should** · judged · enforces T-9 · from Spill

- **Rule:** If the app has both themes, both pass.
- **Does not apply:** Apps with one theme.
- **Verify:** Run the script again with `--dark` and compare the failures.
- **Pass:** Same results in both.
- **Fail:** Gray text that disappears in dark.
- **Fix:** Set the dark value from T-9, not a filter.

## COL-3 Color is never the only signal

**must** · judged · enforces T-9 · from Baseline

- **Rule:** Anything a color says is also said by a word, an icon, a shape or a position.
- **Does not apply:** Hover, and color that only repeats what the text already says.
- **Verify:** The script lists small colored marks with no words under `COL-3`. Then look for text whose meaning is only in its color, such as a late date in red. Imagine the screen in gray: what can no longer be told apart?
- **Pass:** A red dot beside "Failed".
- **Fail:** A green dot on one row and a red dot on the next, with no words.
- **Fix:** Write the status out. Then ask whether the mark is still needed (PUR-1).

## COL-4 Status colors stay apart

**should** · measured · enforces T-9 · from Baseline

- **Rule:** Any two colors that carry a meaning are at least 0.1 apart, also with red-green color blindness.
- **Does not apply:** Two colors nobody has to tell apart, such as a link and a warning.
- **Verify:** Script: `COL-4`.
- **Pass:** Amber at lightness 0.54 and red at 0.40.
- **Fail:** Amber and red at the same lightness.
- **Fix:** Move one color's lightness, as little as needed, and keep its hue. In a project with its own colors, suggest that change and show both.

## COL-5 No near-identical colors

**should** · measured · enforces T-9 · from Baseline

- **Rule:** Two colors for the same use are clearly different or exactly the same.
- **Does not apply:** User content.
- **Verify:** Script: `COL-5` compares text with text and borders with borders.
- **Pass:** One description gray.
- **Fail:** `#71717a` on one row and `#6f7278` on the next.
- **Fix:** Use the one that is used most, or the one that has a token.

## CTL-1 Control heights match

**should** · measured · enforces T-10 · from Spill

- **Rule:** Buttons and inputs are 32 to 36px high, or 24 to 28px inside a row.
- **Does not apply:** Multi-line text boxes, checkboxes, switches, and touch screens, where 44px is right.
- **Verify:** Script: `CTL-1`.
- **Pass:** A 32px input beside a 32px button.
- **Fail:** A 48px button in a dense toolbar.
- **Fix:** Set 32px, or 24 to 28px inside a row.

## CTL-2 Icons are one set

**should** · measured · enforces T-10 · from Spill; unslop

- **Rule:** Icons share a size, a stroke and the color of their text.
- **Does not apply:** Logos and file type icons.
- **Verify:** Script: `CTL-2` lists the sizes in use.
- **Pass:** 16px line icons throughout.
- **Fail:** 14, 18 and 20px, some filled.
- **Fix:** Use 16px, or 12px beside 12px text.

## DEC-1 No gradients or glows

**should** · measured · enforces T-13 · from unslop

- **Rule:** No gradients between colors, gradient text, colored shadows or blurred blobs.
- **Does not apply:** User content and images. A scrim that lets text read over an image. The focus ring.
- **Verify:** Script: `DEC-1`.
- **Pass:** A plain near-black button.
- **Fail:** A purple to blue button with a glow.
- **Fix:** Use one flat color: the project's, or one from T-9.

## DEC-2 No emoji as icons

**should** · measured · enforces T-13 · from unslop

- **Rule:** The interface has no emoji or sparkles.
- **Does not apply:** What users write, and reaction pickers.
- **Verify:** Script: `DEC-2`.
- **Pass:** "Reports"
- **Fail:** A chart emoji before "Reports".
- **Fix:** Remove it. Use a line icon only if it passes PUR-1.

## DEC-3 Stat cards hold a number

**should** · judged · enforces T-13 · from unslop

- **Rule:** A stat card is a label, a number and a change. Nothing fills the rest.
- **Does not apply:** A card whose job is to show a trend.
- **Verify:** For each stat card, name what each extra part tells the user.
- **Pass:** "Overdue", "4", "2 more than last week".
- **Fail:** The same with an icon tile and a tiny unlabeled line.
- **Fix:** Remove the extras and make the card smaller.
