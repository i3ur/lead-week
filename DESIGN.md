# Design notes

## Structure
`index.html` is a template with `<!-- @styles -->` and `<!-- @scripts -->` slots. `build.mjs` fills them, in the order its `SLOTS` list gives, and writes `dist/lead-week.html`. All scripts share one scope inside the template's wrapper. Game content lives as JSON in `content/`; the build checks it and writes it in as `CONTENT` ahead of the engine. Prompts are templates in `content/prompts/`.

Runtime flow: CONTENT (people `P`, situations `ITEMS`, `WEEKS`) -> STATE (`S` campaign, `I` item states) -> PLATFORM (db persistence) -> AI (`askText`, `askJSON`) -> PROMPTS (character, group, coach, Ines) -> DEBRIEF apply -> WEEK LOGIC -> views.

## Rules that are not obvious
- Relationship scale: Strained, Guarded, Neutral, Warming up, Trusting. Only the coach's debrief moves it.
- Each person has a hidden state the player cannot see. It goes into the character prompt (to play it) and the coach prompt (to explain it).
- Debrief "What X didn't say" is hidden until that week's Friday coffee. The player saves a private guess; Ines compares guesses with the truth. In practice drills it is revealed right after the guess.
- Data read from the db comes back read-only. Always deep-copy on load (`JSON.parse(JSON.stringify(...))`), or later writes throw `Cannot assign to read only property`.
- The coach must return one JSON object; the prompt asks for under 700 words to avoid truncation (`invalid_json`). Errors are shown with their code via `debriefErr`.
- Claude only: outside a claude.ai artifact (no `window.claude.use`), the page shows a gate screen instead of the app.
- Every `sample` call is memoryless: the full persona, situation and transcript are sent each time.
