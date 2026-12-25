# Examples

Three screens refactored with the skill. Open `before.html` and `after.html` in a browser; both work. The "before" screens were written for this test, with common faults on purpose.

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
