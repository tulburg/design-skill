# design-skill

One person's taste for tools and web apps, written so an agent can use it. Give it a design and it will tell you what is off, or refactor it until it is right.

A project keeps its own look: its design system, or a style already on its screens, decides fonts, colors, corners and the like, one area at a time. The house values fill in the rest.

It covers apps, dashboards, editors, settings, forms and tables. It does not cover landing pages, marketing sites, slides or brand work.

## What it does

- **Verify**: checks a design against 49 checks and reports what fails, where, and the fix. It changes nothing.
- **Refactor**: removes what has no purpose, then fixes layout, spacing, color, states and motion, and checks that everything still works.
- **Build**: gives a new screen the right values from the start.
- **Learn**: turns a correction into a proposed check, so it only has to be made once.

It reads a running web app, an HTML file, a design drawn in Spill, or a screenshot.

## Install

Needs [Claude Code](https://claude.com/claude-code). The measuring script also needs Node 22 or later and Google Chrome. There are no packages to install.

```bash
git clone https://github.com/tulburg/design-skill.git ~/Developer/design-skill
```

```bash
mkdir -p ~/.claude/skills && ln -s ~/Developer/design-skill/skill ~/.claude/skills/design-skill
```

Start a new session afterwards. The skill is a link to this repo, so a `git pull` or an edit takes effect without installing again.

For another agent, point it at `skill/SKILL.md`. It is plain Markdown and one script.

## Use

Ask in your own words, and the skill loads by itself:

- "Check this screen: http://localhost:3000/invoices"
- "Refactor the settings page to my taste"
- "Does this look right?" with a screenshot
- "Too much space above the list" after it has made something

Or call it by name with `/design-skill`.

To run only the measurements:

```bash
node skill/scripts/measure.mjs http://localhost:3000/invoices --dark
```

Run it with no arguments to see every option.

## What is inside

| Path | What it holds |
|---|---|
| `skill/SKILL.md` | Entry point: what matters most and which workflow to use |
| `skill/references/taste.md` | The taste profile: 13 entries with values and reasons |
| `skill/references/checks*.md` | The 49 checks and their index |
| `skill/references/verify.md`, `refactor.md`, `learn.md` | The workflows |
| `skill/scripts/` | Reads real spacing, type, color and states from a page |
| `examples/` | Three screens before and after |
| `tests/` | Catalog tests, and a screen with ten planted faults |
| `.spill/` | The specs and decisions behind all of this |

## Change it

1. Correct a design, and the agent proposes the change. Or edit `taste.md` and the check that enforces it.
2. Add a line to `skill/references/changes.md`.
3. Run the tests:

```bash
node --test tests/*.test.mjs
```

## Other design skills

This skill is meant to be the only one for tools and web apps. [docs/other-skills.md](docs/other-skills.md) says which others were turned off on the owner's machine and how to turn each back on.

## Credits

Learned from [unslop](https://heydamir.design/unslop) by Damir Sokolovsky (CC BY 4.0) and [Emil Kowalski's skills](https://github.com/emilkowalski/skills) (MIT). What was adapted is in [skill/CREDITS.md](skill/CREDITS.md).
