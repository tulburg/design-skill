# Checks

Every check an agent verifies a design against. Each enforces an entry in [taste.md](taste.md), or is baseline function.

## Order

1. **PUR** first. Do not check the spacing of something that should not be there.
2. **SPC**, then **HIE**, then **STA**.
3. Everything else, in any order.

## Levels and kinds

- **must** blocks a pass. **should** is reported and does not block.
- **measured** checks are decided by `scripts/measure.mjs`. Never estimate a value the script can read. A hit stands; a pass can be overturned by something you can point at.
- **judged** checks are decided by you. Answer the question in *Verify* and give the evidence.

## When checks pull apart

The earlier one in this list wins:

1. FUN: a screen that cannot be used has no taste.
2. PUR: removing beats fixing.
3. SPC-1 to SPC-3: even beats being on the steps (SPC-4).
4. HIE, then STA.
5. The rest.

FUN-1 already allows for light descriptions (T-9), so the two do not conflict.

## Whose style

The project sets its look, and the owner's taste sets the rest ([taste.md](taste.md)). Decide each area on its own, and take the first that exists:

1. **The project's design system:** defined tokens (custom properties, a theme file, a Tailwind theme) or a component library that most of the screen uses. Keep its values as they are.
2. **A deliberate style on the screen:** see below. Keep it and make it consistent.
3. **The house values** from the profile.

So a project whose tokens are only colors keeps its colors and gets house values elsewhere.

| Area | Script key | Checked against the chosen values |
|---|---|---|
| Type | `sizes`, `weights`, `families` | TYP-1, TYP-2, TYP-5 |
| Color | `secondary` | COL-1, and the description color in FUN-1 |
| Corners | `radii` | SUR-3 |
| Surfaces and shadows | none | SUR-1 |
| Spacing steps | `spacing` | SPC-4 |
| Control heights | `heights` | CTL-1 |
| Icons | none | CTL-2 |
| Motion speed | `maxMs` | MOT-2 |
| Tables | `rows`: `"any"` when the project separates rows in its own way | TAB-2, the line only |
| Long forms | `labels`: `"above"` when the project puts them there | FRM-1 |

Every other check is the same in any style.

### Is it deliberate?

`page.inUse` from the script shows what each area uses and how often. An area has a deliberate style when both are true:

- **It is consistent.** One value, or a few with a job each, covers about four in five uses. The rest are the faults to fix.
- **Someone chose it.** Other screens share it, it fits the product or its brand, or the owner says so.

These are not a style: a framework's defaults, one-off values, and the look tools generate when nobody chose one (purple or a purple to blue gradient, a popular font, everything large and very round).

**Unsure:** look at another screen of the project. Still unsure: use the house values for that area and say so in the report.

### What a kept style still has to do

- A deliberate style without a system stays compact: body text up to 14px, controls up to 40px, card padding up to 16px. Above that, use the nearest smaller value it already has, or the house value.
- Change a style value only when it breaks something that is always the owner's, such as text nobody can read. Move it as little as needed, and say what changed and which check asked for it.
- A brand's color on the primary button, its typeface, and rounder or sharper corners are never a fail. A gradient or capitals that are clearly part of the brand are reported, not failed.

## All checks

### [Purpose, spacing, hierarchy and states](checks-core.md)

| ID | Check | Level | Kind |
|---|---|---|---|
| PUR-1 | Every element has a job | must | judged |
| PUR-2 | Nothing is said twice | must | judged |
| SPC-1 | Matching sides match | must | measured |
| SPC-2 | Siblings are evenly spaced | must | measured |
| SPC-3 | One component, one size | must | measured |
| SPC-4 | Spacing is on the steps | should | measured |
| SPC-5 | Space does something | should | judged |
| HIE-1 | One thing to look at first | must | judged |
| HIE-2 | One primary action | must | measured |
| HIE-3 | Title and description differ in color | must | measured |
| HIE-4 | Finished things step back | should | judged |
| HIE-5 | Equal weight means equal importance | should | judged |
| STA-1 | Hover shows | must | measured |
| STA-2 | Focus shows | must | measured |
| STA-3 | Press responds | should | measured |
| STA-4 | Disabled explains itself | must | judged |
| STA-5 | Loading is designed | must | judged |
| STA-6 | Empty is designed | must | judged |
| STA-7 | Errors help | must | judged |

### [Type, surfaces, corners, color, controls, decoration](checks-look.md)

| ID | Check | Level | Kind |
|---|---|---|---|
| TYP-1 | Sizes are on the scale | should | measured |
| TYP-2 | Nothing heavier than 600 | should | measured |
| TYP-3 | Labels are in normal case | should | measured |
| TYP-4 | Numbers line up | should | measured |
| TYP-5 | Two families at most | should | measured |
| SUR-1 | Only floating things cast shadows | should | judged |
| SUR-2 | Shadows are not cut off | should | judged |
| SUR-3 | Corners are on the steps | should | measured |
| SUR-4 | Corners nest | should | measured |
| COL-1 | Color means something | should | judged |
| COL-2 | Light and dark both work | should | judged |
| COL-3 | Color is never the only signal | must | judged |
| COL-4 | Status colors stay apart | should | measured |
| COL-5 | No near-identical colors | should | measured |
| CTL-1 | Control heights match | should | measured |
| CTL-2 | Icons are one set | should | measured |
| DEC-1 | No gradients or glows | should | measured |
| DEC-2 | No emoji as icons | should | measured |
| DEC-3 | Stat cards hold a number | should | judged |

### [Tables and forms](checks-tables-forms.md)

| ID | Check | Level | Kind |
|---|---|---|---|
| TAB-1 | Columns line up | should | measured |
| TAB-2 | Rows are lines of one height | should | measured |
| TAB-3 | One column leads | should | measured |
| TAB-4 | A long table keeps its headings | should | judged |
| FRM-1 | Labels sit beside the fields | should | measured |
| FRM-2 | Fields share an edge and a width | should | measured |
| FRM-3 | Long forms are grouped | should | measured |
| FRM-4 | The main button follows the last field | should | measured |

### [Motion and copy](checks-motion-copy.md)

| ID | Check | Level | Kind |
|---|---|---|---|
| MOT-1 | Motion has a job | should | judged |
| MOT-2 | Short, and quick to start | should | measured |
| MOT-3 | Only cheap properties move | should | measured |
| MOT-4 | Loops mean work in progress | should | measured |
| MOT-5 | Reduced motion is respected | must | measured |
| MOT-6 | Things open from their trigger | should | judged |
| MOT-7 | Nobody waits for motion | must | measured |
| MOT-8 | Many things move together | should | measured |
| MOT-9 | Closing is quicker than opening | should | judged |
| COP-1 | Words are plain | should | judged |
| COP-2 | Changes say compared with what | should | judged |
| COP-3 | One format per kind of value | should | judged |

### [Baseline function](checks-function.md)

| ID | Check | Level | Kind |
|---|---|---|---|
| FUN-1 | Text can be read | must | measured |
| FUN-2 | Targets are big enough | must | measured |
| FUN-3 | Controls have names | must | measured |
| FUN-4 | The keyboard reaches everything | must | measured |
| FUN-5 | Nothing is cut off | must | measured |

Rules from the sources that were left out, and why: [left-out.md](left-out.md).
