/* ================= CONTENT ================= */
// CONTENT is written in by build.mjs from the JSON files in content/.
// This file only reshapes it into the names the engine uses.
const SCALE = CONTENT.scale;
const relIdx = r => Math.max(0, SCALE.indexOf(r));

const COMPANIES = CONTENT.companies;
const DIFFS = CONTENT.difficulties;
const AREAS = CONTENT.areas;
const SKILL_AREA = {}; Object.entries(AREAS).forEach(([a, v]) => Object.keys(v.skills).forEach(s => SKILL_AREA[s] = a));

/* ---------- people ---------- */
// A persona's base text may be a list of lines in its file.
const P = {};
CONTENT.cast.forEach(k => {
  const p = CONTENT.people[k];
  P[k] = Object.assign({}, p, {base: Array.isArray(p.base) ? p.base.join("\n") : p.base});
});
const CANDIDATES = CONTENT.hiring.candidates;

/* ---------- items ---------- */
// One file per week; the week number comes from the file. A Friday coffee closes every week.
const ITEMS = {};
const copy = o => JSON.parse(JSON.stringify(o));
CONTENT.weeks.forEach((items, i) => Object.entries(items).forEach(([id, it]) => { ITEMS[id] = Object.assign({week:i + 1}, copy(it)); }));
CONTENT.weeks.forEach((_, i) => {
  const w = i + 1, last = w === CONTENT.weeks.length;
  ITEMS[`w${w}_coffee`] = Object.assign({week:w}, copy(CONTENT.coffee.item), last ? copy(CONTENT.coffee.finale) : {});
});
const WEEKS = CONTENT.weeks.map((_, i) => i + 1).map(n => ({n, items: Object.keys(ITEMS).filter(k => ITEMS[k].week === n && !ITEMS[k].coffee).concat(`w${n}_coffee`)}));

/* ---------- dynamic variants ---------- */
const HIRE_TXT = CONTENT.hiring.firstWeek;
const FALLOUT = CONTENT.branches.decisionFallout;
const MAYA7 = CONTENT.branches.maya7;

