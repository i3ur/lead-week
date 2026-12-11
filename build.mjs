// Builds the playable single-file game: dist/lead-week.html.
// index.html is only a template; each "<!-- @slot -->" line is replaced by the
// files listed for that slot below, joined in order. "#content" stands for the
// game content: the JSON files in content/, checked by tools/content.mjs and
// written in as `const CONTENT = {...};`. Run: node build.mjs
// No dependencies. The output is committed, because players publish it as is.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadContent } from "./tools/content.mjs";
import { renderAllPrompts } from "./tools/check-prompts.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
// Show build problems as a plain list, without a stack trace.
process.on("uncaughtException", e => { console.error(e.message); process.exit(1); });
const OUT = "dist/lead-week.html";

// Order matters: scripts share one scope inside the template's wrapper,
// and content must come before the engine that reads it.
const SLOTS = {
  styles: [
    "styles/tokens.css",
    "styles/app.css",
  ],
  scripts: [
    "#content",
    "engine/content.js",
    "engine/resolve.js",
    "engine/platform.js",
    "engine/ai.js",
    "engine/template.js",
    "engine/prompts.js",
    "engine/flow.js",
    "engine/conversation.js",
    "engine/views/render.js",
    "engine/views/welcome.js",
    "engine/views/home.js",
    "engine/views/people.js",
    "engine/views/growth.js",
    "engine/views/practice.js",
    "engine/views/scene.js",
    "engine/views/decision.js",
    "engine/views/hire.js",
    "engine/views/postmortem.js",
    "engine/views/carry.js",
    "engine/views/chat.js",
    "engine/views/debrief.js",
    "engine/views/sheets.js",
    "engine/backup.js",
    "engine/main.js",
  ],
};

const read = f => {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) throw new Error(`Missing file: ${f}`);
  const s = fs.readFileSync(p, "utf8");
  return s.endsWith("\n") ? s : s + "\n";
};

// The content, as a script. "<" is escaped so no text can close the <script> tag.
let contentCache;
const contentScript = () => contentCache || (contentCache = makeContentScript());
const makeContentScript = () => {
  const engine = SLOTS.scripts.filter(f => f.startsWith("engine/")).map(read).join("");
  const json = JSON.stringify(loadContent(ROOT, engine)).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return `/* Game content, built from content/ by build.mjs. Edit those files, not this. */\nconst CONTENT = ${json};\n`;
};
const part = f => f === "#content" ? contentScript() : read(f);

// Every source file must be listed, so a new file is never silently left out.
const listed = new Set(Object.values(SLOTS).flat());
const walk = d => fs.readdirSync(path.join(ROOT, d), {withFileTypes: true})
  .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const unlisted = ["styles", "engine"].flatMap(walk)
  .filter(f => /\.(css|js)$/.test(f) && !listed.has(f.split(path.sep).join("/")));
if (unlisted.length) throw new Error(`Not listed in build.mjs SLOTS: ${unlisted.join(", ")}`);

const used = new Set();
const html = read("index.html").replace(/^<!-- @(\w+) -->\n/gm, (_, name) => {
  if (!SLOTS[name]) throw new Error(`Unknown slot in index.html: @${name}`);
  if (used.has(name)) throw new Error(`Slot used twice in index.html: @${name}`);
  used.add(name);
  return SLOTS[name].map(part).join("");
});
const unused = Object.keys(SLOTS).filter(s => !used.has(s));
if (unused.length) throw new Error(`Slots missing from index.html: ${unused.map(s => "@" + s).join(", ")}`);

// Render every prompt with sample campaigns; a slot the engine doesn't fill fails here.
const scripts = SLOTS.scripts.filter(f => f !== "engine/main.js").map(part).join("");
try { await renderAllPrompts(scripts); }
catch (e) { throw new Error("Prompts don't render:\n  " + e.message); }

fs.mkdirSync(path.join(ROOT, path.dirname(OUT)), {recursive: true});
fs.writeFileSync(path.join(ROOT, OUT), html);
console.log(`Built ${OUT} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
