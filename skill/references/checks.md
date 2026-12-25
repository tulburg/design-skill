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

## Projects with their own design system

A project has its own system when it has **defined tokens** (custom properties, a theme file, a Tailwind theme) **or a component library, and most of the screen uses them**. A few leftover styles, or a framework's untouched defaults, are not a system.

- **It has one:** pass its values to the script with `--system` (see [verify.md](verify.md)). "The profile's values" then means the project's. SPC-1 to SPC-3, PUR, HIE, STA, COP, DEC and FUN apply unchanged, except that gradients or type case that are clearly part of the brand are reported, not failed.
- **It has none:** the profile's values apply.
- **Unsure:** say so, and use the profile's values.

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
| CTL-1 | Control heights match | should | measured |
| CTL-2 | Icons are one set | should | measured |
| DEC-1 | No gradients or glows | should | measured |
| DEC-2 | No emoji as icons | should | measured |
| DEC-3 | Stat cards hold a number | should | judged |

### [Motion and copy](checks-motion-copy.md)

| ID | Check | Level | Kind |
|---|---|---|---|
| MOT-1 | It should animate at all | should | judged |
| MOT-2 | Short, and quick to start | should | measured |
| MOT-3 | Only cheap properties move | should | measured |
| MOT-4 | Loops mean work in progress | should | measured |
| MOT-5 | Reduced motion is respected | must | measured |
| MOT-6 | Things open from their trigger | should | judged |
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
