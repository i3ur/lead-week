# Handover

For any agent (or person) continuing work on Lead Week. Read this first, then `README.md`, `MANIFEST.md`, `DESIGN.md`. `SETUP.md` is what a player's Claude follows to publish its own copy; keep its capabilities and contract in step with `MANIFEST.md`.

## What this is
A single-file HTML leadership simulation, published as a private claude.ai Artifact (title "Lead Week"). The player is a new tech lead hired from outside into a payments team at a fictional company (Ledgerly) and plays 8 weeks. Each week has situations (chats, a group decision, an incident, a hire, an interview) and a Friday coffee with the mentor Ines. After each situation a coach gives a debrief. Characters, coach and Ines are all played by Claude via the artifact `sample` capability.

## Where things live
- Source of truth: the source files in this repo. `index.html` is only a template; `build.mjs` joins it with these into `dist/lead-week.html`, the file that is published and that players' Claude fetches (`SETUP.md`):
  - `styles/`: `tokens.css` (design tokens, light and dark), `app.css`
  - `content/`: all game content as JSON (world, people, one file per week, coffee, hiring, branches). See `content/README.md`. The build checks it with `tools/content.mjs` and writes it into the page as `CONTENT`; `engine/content.js` reshapes it into the names the engine uses (`P`, `ITEMS`, `WEEKS`, …). Prompt wording is in `content/prompts/*.md`; `engine/prompts.js` only works out the values and fills them with `fillTemplate` (`engine/template.js`). The build renders all prompts for every situation with sample campaigns (`tools/check-prompts.mjs`) and fails if one doesn't render
  - `engine/`: state and db (`platform.js`), Claude calls (`ai.js`), prompts, debrief and week logic (`flow.js`), conversation, backup; `engine/views/` one file per screen
- `dist/lead-week.html` is generated. Never edit it by hand; commit it with its sources.
- Published as a private claude.ai Artifact (the owner keeps the URL). The repo copy and the artifact must be kept in sync by hand.
- Capabilities: `sample`, `db`, `user`, `downloads`; runtime contract 0.2.96. See `MANIFEST.md`. When republishing, omit `capabilities` and `contract` so the stored values carry forward.

## How to change and publish
1. Edit the source files. A new file must be added to `SLOTS` in `build.mjs` (the build fails if one is missing).
2. Run `node build.mjs`. It writes `dist/lead-week.html`.
3. Publish `dist/lead-week.html` to the existing artifact URL (Artifact tool, `url` + `file_path`; small changes can go as `edits` old_str/new_str pairs). Read the live artifact first if it was changed elsewhere.
4. Commit and push to GitHub, sources and `dist/lead-week.html` together. If the owner's Mac needs the file, copy it to `~/work/lead-week` (the Mac has no GitHub credentials in the sandbox shell; the owner pulls with their own).
5. Do not put user data in the repo. Campaign saves live in the artifact db, per user.

## How to test (and the limits)
- Claude only: if `window.claude.use` is missing after about 2 seconds, `boot()` shows a gate screen (`renderGate`, `U.gate`) and nothing else. To check the UI outside claude.ai (Playwright), inject a stub before the page loads, for example `window.claude = {use: () => Promise.resolve(null)}` with `addInitScript`; `sample` and `db` are then `null`, so characters cannot reply and nothing saves.
- Real behaviour (character replies, debriefs, saves, the coffee) can only be checked by the owner on claude.ai while signed in. Say plainly what you could not run.
- Errors from the coach surface with their code, for example `[invalid_json]`, via `debriefErr`. Ask the owner for that text first when something fails.

## Gotchas that already cost time
- **db data is read-only.** Anything loaded from the db must be deep-copied (`JSON.parse(JSON.stringify(...))`) before it is mutated. The bug showed as `Cannot assign to read only property 'dev'` and broke every debrief. Fixed in `boot()`; keep it that way for any new loaded state.
- **A failed debrief message is saved with the item.** It stays on screen until the player presses Try again, so an old message does not prove the bug still exists.
- **The coach returns one big JSON object.** Keep the reply short (the prompt says under 700 words) or it gets cut off and fails as `invalid_json`.
- **Nested template literals.** Most prompts and views are big template strings; watch for backticks and `${` inside them when editing.
- **Practice vs real.** Practice drills and replays use a separate in-memory state and must never change the campaign (`applyDebrief` is skipped there).

## Recent changes (Nov to Dec 2026)
- Fixed the debrief crash (read-only db data); specific, code-bearing coach error messages.
- Debrief "What X didn't say" is now guess-first: the player saves a private guess (`st.guess` on the item), the truth stays hidden until that week's coffee (`weekCoffeeDone`), Ines compares guesses with the truth (`inesWeekData`, `inesPrompt`). In practice drills it reveals right after the guess.
- Settings has "Download my campaign": saves `{app, format:1, exported, campaign, items}` as JSON via the `downloads` capability. Import: "Restore from a file" in Settings and "Restore a backup" on the welcome screen (`parseBackup`, `pickBackup`, `applyImport`). It validates `app` and `format`, shows a confirm sheet, replaces `S` and `I`, saves them and deletes stale item docs. Restore is refused while a reply, drill setup or review is running (`workRunning`), and `saveItem` skips queued writes whose campaign was replaced. Tested outside claude.ai with a fake file input; the real file picker and db writes still need a check on claude.ai.
- Repo created with README, MANIFEST, DESIGN, this file.
- Claude-only gate (`renderGate`) outside claude.ai artifacts; `SETUP.md` lets a player's Claude publish its own copy.
- Bug fixes: coach and Ines results are dropped if the campaign was reset or restored meanwhile (cid check); End is disabled while a reply is coming; leaving drill setup cancels the drill; loaded and restored data goes through `sanitizeCampaign` / `sanitizeItem` and backups with an invalid week are refused; replayed incidents show the clock for that moment; a save-error note clears after the next good save. Tested outside claude.ai with a stubbed `window.claude` (sample, db, user).

## Status
Week 1 played and liked by the owner. Weeks 2 to 8 are written but not yet played, so expect rough edges there.

## Ideas not done
- Content split, remaining stages (stage 1, the build and CSS/JS files, stage 2, content to JSON checked by the build, and stage 3, prompts as templates, are done): (4) hard-coded rules and branches (skill deltas, debrief limits, week 7 Maya threshold, decision fallout) to `rules/` and `content/branches`. Keep item ids unchanged so saved campaigns still load. The engine still hard-codes the 8-week season in a few places (`S.week === 8`, the Ines finale prompt) and who joins the team when (`teamIds`); those belong to stage 4.
- Let the player review old guesses vs truth in one place (a "reads" log) as a skill trend.
- Difficulty-linked reveal timing for the guess flow (for example Tough: reveal only at season end).

## Conventions
- Players get one self-contained file (`dist/lead-week.html`); keep the build dependency-free (plain Node).
- Keep the existing design tokens (light and dark, mobile first, 16px gutters). Small, targeted edits over rewrites.
- Commit messages end with the usual attribution lines.
