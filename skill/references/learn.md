# Learn from the owner

A correction the owner makes once should become a check, so they never make it twice.

## When they correct a design

1. **Fix it** where they pointed.
2. **Ask what it says in general.** "Too much space here" may mean this panel, or every panel. Look for the same thing elsewhere on the screen before deciding.
3. **Look for a check that already covers it** in [checks.md](checks.md):
   - It exists and was missed: the *Verify* line is too weak. Propose a better one.
   - It exists and allows this: propose changing the rule or the value.
   - It does not exist: propose a new one, in the same format, with the next free number.
   - It goes against an entry in [taste.md](taste.md): show both and ask which is right now.
4. **Propose it.** Show the exact text that would change, and one other place it would catch.
5. **Wait for a yes.** Nothing enters the profile or the checks without one. "Fix this" is not a yes to a new rule.

A correction about one project's look (its color, its font, its corners) belongs to that project. Put it in the project's own tokens or notes, not in the skill.

A one-off stays a one-off. If the owner says it only applies here, change nothing in the skill.

## When they agree

1. Edit the taste entry, then the check, then the index in `checks.md`.
2. If the script measures it, update `scripts/page.mjs`.
3. Add a line to [changes.md](changes.md): the date, what changed, and the owner's words.
4. Run `node --test tests/*.test.mjs` from the skill's repository.

## When a taste question is open

Show it, do not describe it.

- Draw the same real screen each way, with **one** difference.
- Put them side by side with neutral names (A, B), and do not say which you prefer.
- If there is a usual answer, such as a contrast minimum, say so after they pick, not before.
- Two samples are enough. If they say "between", draw that one too.
- In a Spill project, draw them as variants on the spec and ask on the board.

Areas still open are listed at the end of [taste.md](taste.md).
