# Other design skills

This skill is meant to be the only design skill for tools and web apps. On 2026-12-25 these three were turned off on the owner's machine. Nothing was deleted.

| Skill | Turned off by | Turn it back on |
|---|---|---|
| `landing-page-design` | `"landing-page-design": "off"` under `skillOverrides` | Remove that line |
| `tastemaker` | `"tastemaker": "off"` under `skillOverrides` | Remove that line |
| `unslop` (plugin `unslop@heydamir`) | `"unslop@heydamir": false` under `enabledPlugins` | Set it to `true`, or run `claude plugin enable unslop@heydamir` |

All three settings are in `~/.claude/settings.json`. A change applies to sessions started after it.

This skill does not cover landing pages or marketing sites. While `landing-page-design` is off, no skill of your own does. To have it for one landing page without letting it load by itself, set it to `"user-invocable-only"` and type `/landing-page-design`.
