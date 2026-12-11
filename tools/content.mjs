// Reads the game content from content/ and checks it, so a typo fails the
// build instead of breaking the game in a player's copy. Used by build.mjs.
//
// content/
//   world.json         scale, cast (people in order), companies, difficulties, areas
//   people/<id>.json   one file per person in world.cast
//   weeks/week-<n>.json  the situations of week n, in order (weeks 1..N, no gaps)
//   coffee.json        the Friday coffee every week ends with, and the last week's titles
//   hiring.json        candidates, and each one's first-week 1:1 text
//   branches.json      week 7 variants: fallout of the week 4 decision, Maya stays or leaves
//   prompts/<name>.md  what the game asks Claude, with {{slots}} the engine fills (see engine/template.js)
import fs from "node:fs";
import path from "node:path";

const ITEM_TYPES = ["chat", "group", "decision", "incident", "hire"];
const GROUPS = ["team", "around", "mentor", "candidate"];
const CHANNELS = ["slack", "group"];

export function loadContent(root, engineSource){
  const dir = path.join(root, "content");
  const errors = [];
  const used = new Set();
  const read = rel => {
    const f = path.join(dir, rel);
    used.add(rel);
    if (!fs.existsSync(f)) { errors.push(`content/${rel}: file is missing`); return null; }
    try { return JSON.parse(fs.readFileSync(f, "utf8")); }
    catch (e) { errors.push(`content/${rel}: not valid JSON (${e.message})`); return null; }
  };

  // Small checkers. `at` names the place in the files, for the error message.
  const err = (at, msg) => errors.push(`${at}: ${msg}`);
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const isPlaceholder = v => typeof v === "string" && v.startsWith("$");
  const str = (o, k, at, opt) => {
    if (o[k] === undefined && opt) return;
    if (typeof o[k] !== "string") err(at, `"${k}" must be text`);
  };
  const strList = (v, at, k) => {
    if (!Array.isArray(v) || v.some(x => typeof x !== "string")) err(at, `"${k}" must be a list of text`);
  };
  const known = (o, keys, at) => Object.keys(o).forEach(k => { if (!keys.includes(k)) err(at, `unknown field "${k}"`); });

  /* ---------- world ---------- */
  const world = read("world.json") || {};
  strList(world.scale, "world.json", "scale");
  strList(world.cast, "world.json", "cast");
  const scale = Array.isArray(world.scale) ? world.scale : [];
  const cast = Array.isArray(world.cast) ? world.cast : [];
  if (new Set(cast).size !== cast.length) err("world.json", `"cast" lists someone twice`);
  for (const k of ["companies", "difficulties"]){
    if (!isObj(world[k])) { err("world.json", `"${k}" must be an object`); continue; }
    for (const [id, v] of Object.entries(world[k])){
      const at = `world.json ${k}.${id}`;
      if (!isObj(v)) { err(at, "must be an object"); continue; }
      ["label", "blurb", "text"].forEach(f => str(v, f, at));
    }
  }
  const skills = new Set(), areas = isObj(world.areas) ? world.areas : {};
  if (!isObj(world.areas)) err("world.json", `"areas" must be an object`);
  for (const [id, a] of Object.entries(areas)){
    const at = `world.json areas.${id}`;
    if (!isObj(a) || !isObj(a.skills)) { err(at, `needs "label" and "skills"`); continue; }
    str(a, "label", at);
    for (const [s, label] of Object.entries(a.skills)){
      if (skills.has(s)) err(at, `skill "${s}" is in two areas`);
      skills.add(s);
      if (typeof label !== "string") err(at, `skill "${s}" needs a text label`);
    }
  }
  known(world, ["scale", "cast", "companies", "difficulties", "areas"], "world.json");

  /* ---------- people ---------- */
  const tokens = fs.readFileSync(path.join(root, "styles/tokens.css"), "utf8");
  const people = {};
  for (const id of cast){
    const rel = `people/${id}.json`, at = `content/${rel}`;
    const p = read(rel);
    if (!isObj(p)) continue;
    people[id] = p;
    ["name", "first", "initials", "role", "color"].forEach(f => str(p, f, at));
    if (!GROUPS.includes(p.group)) err(at, `"group" must be one of ${GROUPS.join(", ")}`);
    if (!Number.isInteger(p.join) || p.join < 1) err(at, `"join" must be a week number`);
    if (!scale.includes(p.start)) err(at, `"start" must be one of the scale: ${scale.join(", ")}`);
    if (typeof p.color === "string" && !(tokens.includes(`--${p.color}:`) && tokens.includes(`--${p.color}-soft:`)))
      err(at, `color "${p.color}" needs --${p.color} and --${p.color}-soft in styles/tokens.css`);
    if (typeof p.base !== "string") strList(p.base, at, "base");
    if (!isObj(p.cv)) err(at, `"cv" must be an object`);
    else {
      ["title", "line", "edu"].forEach(f => str(p.cv, f, at + " cv"));
      strList(p.cv.skills, at + " cv", "skills");
      if (!Array.isArray(p.cv.jobs)) err(at + " cv", `"jobs" must be a list`);
      else p.cv.jobs.forEach((j, i) => { const a = `${at} cv.jobs[${i}]`; str(j, "yrs", a); str(j, "role", a); strList(j.pts, a, "pts"); });
    }
    known(p, ["name", "first", "initials", "role", "group", "join", "start", "color", "cv", "base"], at);
  }
  const person = (v, at, k) => { if (!cast.includes(v)) err(at, `"${k}" is "${v}", who is not in world.json cast`); };

  /* ---------- weeks ---------- */
  const weekFiles = fs.existsSync(path.join(dir, "weeks")) ? fs.readdirSync(path.join(dir, "weeks")) : [];
  const nWeeks = weekFiles.length;
  if (!nWeeks) err("content/weeks", "has no week files");
  const weeks = [], itemWeek = {};
  for (let n = 1; n <= nWeeks; n++){
    const items = read(`weeks/week-${n}.json`);
    weeks.push(isObj(items) ? items : {});
    for (const id of Object.keys(weeks[n - 1])){
      if (!new RegExp(`^w${n}_[a-z0-9_]+$`).test(id)) err(`content/weeks/week-${n}.json`, `item id "${id}" must start with w${n}_ and use a-z, 0-9, _`);
      if (id.endsWith("_coffee")) err(`content/weeks/week-${n}.json`, `"${id}": ids ending in _coffee are made by the engine`);
      if (itemWeek[id]) err(`content/weeks/week-${n}.json`, `item id "${id}" is also in week ${itemWeek[id]}`);
      itemWeek[id] = n;
    }
  }
  const evidence = (v, at) => {
    if (isPlaceholder(v)) return;
    if (!Array.isArray(v) || v.some(e => !Array.isArray(e) || e.length !== 2 || e.some(x => typeof x !== "string")))
      err(at, `"evidence" must be a list of ["source", "text"] pairs`);
  };
  const itemFields = ["type", "who", "group", "channel", "day", "time", "kind", "area", "title", "teaser", "strip", "heading",
    "cta", "end", "evidence", "setup", "opening", "hidden", "options", "requires", "summary"];
  const checkItem = (it, at, n) => {
    if (!isObj(it)) { err(at, "must be an object"); return; }
    if (!ITEM_TYPES.includes(it.type) && !isPlaceholder(it.type)) err(at, `"type" must be one of ${ITEM_TYPES.join(", ")}`);
    if (it.who !== null && !isPlaceholder(it.who)) person(it.who, at, "who");
    if (it.group !== undefined && !isPlaceholder(it.group)){
      if (!Array.isArray(it.group)) err(at, `"group" must be a list of people`);
      else it.group.forEach(g => person(g, at, "group"));
    }
    if (it.channel !== undefined && !CHANNELS.includes(it.channel)) err(at, `"channel" must be one of ${CHANNELS.join(", ")}`);
    if (!areas[it.area]) err(at, `"area" must be one of ${Object.keys(areas).join(", ")}`);
    ["day", "time", "kind", "title", "teaser", "strip", "heading", "cta", "end", "setup", "hidden"].forEach(f => str(it, f, at));
    if (it.opening !== undefined && it.opening !== null) str(it, "opening", at);
    evidence(it.evidence, at);
    if (it.requires !== undefined){
      if (!Array.isArray(it.requires)) err(at, `"requires" must be a list of item ids`);
      else it.requires.forEach(r => { if (itemWeek[r] !== n) err(at, `requires "${r}", which is not an item in week ${n}`); });
    }
    if (it.type === "decision"){
      if (!Array.isArray(it.options) || !it.options.length) err(at, `a decision needs "options"`);
      else it.options.forEach((o, i) => ["id", "title", "meta", "who"].forEach(f => str(o, f, `${at} options[${i}]`)));
    }
    if (it.summary !== undefined && typeof it.summary !== "boolean") err(at, `"summary" must be true or false`);
    known(it, itemFields, at);
  };
  weeks.forEach((items, i) => Object.entries(items).forEach(([id, it]) => checkItem(it, `content/weeks/week-${i + 1}.json ${id}`, i + 1)));

  /* ---------- coffee ---------- */
  const coffee = read("coffee.json") || {};
  if (!isObj(coffee.item)) err("content/coffee.json", `"item" must be an object`);
  else {
    const at = "content/coffee.json item";
    if (coffee.item.type !== "coffee" || coffee.item.coffee !== true) err(at, `needs "type": "coffee" and "coffee": true`);
    person(coffee.item.who, at, "who");
    ["day", "time", "kind", "title", "teaser", "strip", "heading", "cta", "end"].forEach(f => str(coffee.item, f, at));
  }
  if (coffee.finale !== undefined){
    if (!isObj(coffee.finale)) err("content/coffee.json", `"finale" must be an object`);
    else Object.keys(coffee.finale).forEach(k => { if (!isObj(coffee.item) || !(k in coffee.item)) err("content/coffee.json finale", `"${k}" is not a field of "item"`); });
  }

  /* ---------- hiring ---------- */
  const hiring = read("hiring.json") || {};
  strList(hiring.candidates, "content/hiring.json", "candidates");
  const candidates = Array.isArray(hiring.candidates) ? hiring.candidates : [];
  candidates.forEach(c => { person(c, "content/hiring.json", "candidates"); if (people[c] && people[c].group !== "candidate") err("content/hiring.json", `"${c}" needs "group": "candidate" in people/${c}.json`); });
  if (!isObj(hiring.firstWeek)) err("content/hiring.json", `"firstWeek" must be an object`);
  else {
    candidates.forEach(c => { if (!hiring.firstWeek[c]) err("content/hiring.json", `"firstWeek" has nothing for "${c}"`); });
    for (const [c, t] of Object.entries(hiring.firstWeek)){
      if (!candidates.includes(c)) err("content/hiring.json", `"firstWeek.${c}" is not a candidate`);
      ["opening", "hidden"].forEach(f => str(t || {}, f, `content/hiring.json firstWeek.${c}`));
    }
  }

  /* ---------- branches ---------- */
  const branches = read("branches.json") || {};
  const decisions = weeks.flatMap(w => Object.values(w)).filter(it => isObj(it) && it.type === "decision");
  const optionIds = decisions.flatMap(d => Array.isArray(d.options) ? d.options.map(o => o.id) : []);
  if (!isObj(branches.decisionFallout)) err("content/branches.json", `"decisionFallout" must be an object`);
  else {
    optionIds.forEach(o => { if (!branches.decisionFallout[o]) err("content/branches.json", `"decisionFallout" has nothing for option "${o}"`); });
    for (const [k, f] of Object.entries(branches.decisionFallout)){
      const at = `content/branches.json decisionFallout.${k}`;
      if (!optionIds.includes(k)) err(at, `"${k}" is not an option of the decision`);
      if (!isObj(f)) { err(at, "must be an object"); continue; }
      if (!ITEM_TYPES.includes(f.type)) err(at, `"type" must be one of ${ITEM_TYPES.join(", ")}`);
      person(f.who, at, "who");
      if (f.group !== undefined) (Array.isArray(f.group) ? f.group : [null]).forEach(g => person(g, at, "group"));
      ["title", "teaser", "strip", "heading", "cta", "setup", "opening", "hidden"].forEach(x => str(f, x, at));
      evidence(f.evidence, at);
    }
  }
  if (!isObj(branches.maya7)) err("content/branches.json", `"maya7" must be an object`);
  else for (const v of ["stay", "leave"]){
    const at = `content/branches.json maya7.${v}`, m = branches.maya7[v];
    if (!isObj(m)) { err(at, "is missing"); continue; }
    ["title", "teaser", "heading", "setup", "opening", "hidden"].forEach(x => str(m, x, at));
    evidence(m.evidence, at);
  }

  /* ---------- prompts ---------- */
  // Each file is one template; its last line break is dropped. Here only the
  // syntax is checked; tools/check-prompts.mjs checks the slots against the engine.
  const prompts = {};
  const promptDir = path.join(dir, "prompts");
  for (const f of fs.existsSync(promptDir) ? fs.readdirSync(promptDir).filter(f => f.endsWith(".md")).sort() : []){
    const rel = `prompts/${f}`, at = `content/${rel}`;
    used.add(rel);
    const t = fs.readFileSync(path.join(promptDir, f), "utf8").replace(/\n$/, "");
    prompts[f.slice(0, -3)] = t;
    const open = [];
    for (const m of t.matchAll(/\{\{([#^/]?)([^{}]*)\}\}/g)){
      const [, op, body] = m;
      const name = body.split("|")[0];
      if (!/^\w+$/.test(name)) { err(at, `"{{${op}${body}}}" is not a valid slot: use {{name}}, {{name|fallback}}, {{#name}}, {{^name}} or {{/name}}`); continue; }
      if (op && body.includes("|")) err(at, `"{{${op}${body}}}": only plain slots take a fallback`);
      if (op === "#" || op === "^") open.push(name);
      else if (op === "/" && open.pop() !== name) err(at, `"{{/${name}}}" doesn't close the section that is open`);
    }
    if (open.length) err(at, `section "{{#${open[open.length - 1]}}}" is never closed with {{/${open[open.length - 1]}}}`);
  }

  /* ---------- the engine's own references ---------- */
  // Item ids the engine names in code (for special handling) must exist.
  for (const [, id] of engineSource.matchAll(/["'`](w\d+_[a-z0-9_]+)["'`]/g)){
    if (!id.endsWith("_coffee") && !itemWeek[id]) err("engine", `refers to item "${id}", which no week file has`);
  }

  /* ---------- no stray files ---------- */
  const walk = d => fs.readdirSync(path.join(dir, d), {withFileTypes: true})
    .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name).split(path.sep).join("/")]);
  walk("").filter(f => !used.has(f) && !f.endsWith(".md") && !f.startsWith(".")).forEach(f => err(`content/${f}`, "is not used: not in the cast, not a week in sequence, or an unknown file"));

  if (errors.length) throw new Error("Content has problems:\n  " + errors.join("\n  "));
  const ordered = {};
  cast.forEach(id => ordered[id] = people[id]);
  return {scale: world.scale, cast, companies: world.companies, difficulties: world.difficulties, areas: world.areas,
    people: ordered, weeks, coffee, hiring, branches, prompts};
}
