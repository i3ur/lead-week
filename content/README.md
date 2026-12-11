# Game content

Everything the game says and who is in it lives here, as JSON. After any change run `node build.mjs`: it checks these files and stops with a list of problems (file, item and field) if something is wrong. Then publish `dist/lead-week.html`.

| File | What it holds |
|---|---|
| `world.json` | Trust scale, `cast` (everyone in the game, in display order), companies, difficulties, skill areas |
| `people/<id>.json` | One person: name, role, `group` (team, around, mentor, candidate), the week they `join`, starting trust, colour, CV, and `base` (their persona and private background, one line per entry) |
| `weeks/week-<n>.json` | The situations of week n, in the order they show. The Friday coffee is added by the engine |
| `coffee.json` | The Friday coffee with Ines, and the last week's titles |
| `hiring.json` | The candidates, and each one's first-week 1:1 |
| `branches.json` | Week 7 variants: the fallout of each week 4 decision option, and Maya staying or leaving |
| `prompts/<name>.md` | Everything the game asks Claude: `character`, `group`, `coach`, `ines`, and the smaller parts they include |

## Prompts

Each file in `prompts/` is the exact text sent to Claude, with slots the engine fills:

- `{{name}}` puts in a value, for example `{{first}}` (the person's first name) or `{{transcript}}`.
- `{{name|fallback}}` uses the fallback text when the value is empty.
- `{{#name}}…{{/name}}` keeps the text only when the value is set; `{{^name}}…{{/name}}` only when it isn't.

Line breaks count, including those inside sections. You can reword anything freely. To use a new slot, the engine has to fill it (`engine/prompts.js`): the build renders every prompt for every situation and stops if a template uses a slot the engine doesn't fill.

## Adding things

- **A situation:** add an entry to its week file. Its id must start with the week, for example `w3_dev_followup`. Copy an existing item of the same `type` (chat, group, decision, incident, hire) and change the text. `hidden` is what the character knows and how they react; the player never sees it.
- **A person:** add `people/<id>.json`, add the id to `cast` in `world.json`, and add `--<id>` and `--<id>-soft` colours in `styles/tokens.css` (or reuse an existing colour name).
- **A week:** add `weeks/week-<n>.json` with the next number. Note the engine still treats week 8 as the season finale.

## Don't

- Don't rename or remove an existing item id: saved campaigns refer to them.
- Values starting with `$` (like `$hireName`) are filled in by the engine. Leave them as they are.
