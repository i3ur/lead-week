// Renders every prompt the game can send to Claude, for every situation, with a
// few sample campaigns (rich, other branch, empty). Used by build.mjs: if a
// template in content/prompts/ names a slot the engine doesn't fill, or the
// engine breaks on some content, the build fails here instead of in a player's
// game. Returns [{label, text}], so prompt changes can also be compared.
import vm from "node:vm";

// Runs inside the game's own scope (same context as the engine scripts).
const driver = async () => {
  const out = [];
  const add = (label, f) => { try { out.push({label, text: f()}); } catch (e) { throw new Error(`${label}: ${e && e.message || e}`); } };
  // Stop the engine from drawing, saving or calling Claude; capture the prompt instead.
  let captured = null;
  const STOP = {code: "captured"};
  askText = async p => { captured = p; throw STOP; };
  askJSON = async p => { captured = p; throw STOP; };
  go = render = drawMsgs = drawFoot = drawBanner = () => {};
  const capture = async (label, run) => {
    captured = null;
    try { await run(); } catch (e) { if (e !== STOP) throw new Error(`${label}: ${e && e.message || e}`); }
    if (captured === null) throw new Error(`${label}: no prompt was sent`);
    out.push({label, text: captured});
  };

  const variants = [
    {name: "rich", settings: {difficulty: "tough", company: "startup"}, flags: {decision: "B", hire: "jonas", mayaVariant: "leave", mayaLeaving: true}, carry: "Ask before telling", rich: true},
    {name: "other", settings: {difficulty: "supportive", company: "enterprise"}, flags: {decision: "A", hire: "aisha", mayaVariant: "stay"}, carry: "", rich: true},
    {name: "empty", settings: {difficulty: "realistic", company: "scaleup"}, flags: {}, carry: "", rich: false},
  ];
  const msgs = (who, n, sys) => {
    const m = [{who, text: `Opening line from ${who}.`}];
    for (let i = 0; i < n; i++){
      m.push({who: "you", text: `Lead message ${i + 1}.`});
      if (i === 1) m.push({who: "hint", text: "A hint that must not appear."});
      if (sys && i === 0) m.push({who: "system", text: "[PagerDuty] duplicate refunds: 74 total"});
      m.push({who, text: `Reply ${i + 1} from ${who}.`});
    }
    return m;
  };
  const debrief = id => ({headline: `Headline for ${id}.`, relationships: [{who: "dev", after: "Warming up", why: "x"}], missed_signal: id.endsWith("sam") ? "" : "A missed cue.",
    inside: {who: "dev", text: `Inside text for ${id}.`}, courage: id.endsWith("dev") ? "Named the hard thing." : "", strengths: [], try_next: [], memories: [], skills: []});

  for (const v of variants){
    for (let w = 1; w <= WEEKS.length; w++){
      S = freshCampaign(v.settings); S.started = true; S.week = w; S.flags = JSON.parse(JSON.stringify(v.flags)); S.carry = v.carry;
      I = {};
      if (v.rich){
        Object.keys(P).forEach(k => S.met[k] = true);
        S.rel.maya = "Warming up"; S.rel.dev = "Trusting";
        S.mem.dev = Array.from({length: 10}, (_, i) => ({w: 1 + (i % w), t: `Dev memory ${i + 1}.`}));
        S.mem.maya = [{w: 1, t: "Maya remembers the intro."}];
        S.notes = {dev: "Seems tired.", maya: "Guarded.", sam: ""};
        S.journal = Array.from({length: w - 1}, (_, i) => ({week: i + 1, takeaway: `Takeaway ${i + 1}.`, pattern: i % 2 ? "" : `Pattern ${i + 1}.`, carry: `Carry ${i + 1}`}));
      }
      for (let pw = 1; pw <= w; pw++) WEEKS[pw - 1].items.forEach(id => {
        const st = I[id] = freshItem(id);
        if (v.rich && (pw < w || !id.endsWith("_coffee"))){
          if (!ITEMS[id].coffee) st.debrief = debrief(id);
          if (id.endsWith("dev")) st.guess = "He is hiding something.";
        }
      });
      for (const id of WEEKS[w - 1].items){
        const d = defOf(id), st = I[id], L = `${v.name} w${w} ${id}`;
        if (d.coffee){
          st.msgs = v.rich ? msgs("ines", 2) : [];
          add(`${L} ines opening`, () => inesPrompt(st, true));
          add(`${L} ines reply`, () => inesPrompt(st, false));
          await capture(`${L} ines journal`, () => { U.cur = id; return finishCoffee("Listen first"); });
          continue;
        }
        if (isGroup(d)){
          for (const choice of d.type === "decision" ? [null, "A", "C", "Z"] : [null]){
            st.choice = choice; st.rationale = choice ? "Because of risk." : ""; st.clock = 9;
            st.msgs = v.rich ? msgs(d.who, choice === "C" ? 13 : 2, d.type === "incident") : [];
            add(`${L} group ${choice || ""}`, () => groupPrompt(d, st, {}));
            add(`${L} coach ${choice || ""}`, () => coachPrompt(d, st, {}));
          }
          st.postmortem = v.rich ? "Retries raced." : "";
          add(`${L} coach practice`, () => coachPrompt(d, st, {practice: true}));
          continue;
        }
        if (d.type === "hire"){
          for (const c of CANDIDATES){
            I[`w${w}_${c}`] && (I[`w${w}_${c}`].msgs = msgs(c, 2));
            st.choice = c; st.rationale = `Picked ${c}.`;
            add(`${L} coach hire ${c}`, () => coachPrompt(d, st, {}));
          }
          continue;
        }
        for (const n of [0, 3, 11, 15]){
          st.msgs = msgs(d.who, n); st.left = n === 15;
          add(`${L} character ${n}`, () => charPrompt(d, st, {}));
          add(`${L} coach ${n}`, () => coachPrompt(d, st, n === 3 ? {practice: true} : {}));
        }
        // A replayed scene in practice: hint from the real persona.
        U.practice = {d, st: {msgs: msgs(d.who, 2)}, ctx: {practice: true}, hints: 2};
        await capture(`${L} hint replay`, () => getHint());
      }
    }
  }
  // Generated drills: the setup prompt, then an inline persona in conversation, hint and debrief.
  for (const area of Object.keys(AREAS)) await capture(`drill ${area}`, () => startDrill(area));
  const key = "drill", info = {name: "Lena Vos", first: "Lena", role: "Designer", persona: "Persona text."};
  const d = {id: "drill", week: S.week, type: "chat", who: key, channel: "slack", heading: "Drill", strip: "Practice · Drill", end: "End", cta: "Start",
    setup: "Setup.", evidence: [["Label", "Text"]], opening: "Hi", hidden: "Tests: listening", group: [key], area: "people"};
  const ctx = {practice: true, inline: {[key]: `LENA VOS (Designer). Persona text.`}, inlineNames: {[key]: "Lena"}, info};
  const st = {status: "active", msgs: msgs(key, 3), left: false, phase: "chat", debrief: null};
  add("drill character", () => charPrompt(d, st, ctx));
  add("drill coach", () => coachPrompt(d, st, ctx));
  U.practice = {d, st, ctx, hints: 2};
  await capture("drill hint", () => getHint());
  const g = Object.assign({}, defOf("w8_retro"), {group: ["dev", "sam"]});
  U.practice = {d: g, st: {msgs: msgs("dev", 1)}, ctx: {practice: true}, hints: 2};
  await capture("group hint", () => getHint());
  return out;
};

export async function renderAllPrompts(scripts){
  const noop = () => {};
  const el = new Proxy(noop, {get: () => el, apply: () => el});
  const context = vm.createContext({window: {}, document: el, console, setTimeout, clearTimeout, Promise, JSON, Math, Object, Array, String, Number, Boolean, Date, Error, RegExp, Set, Map});
  vm.runInContext('"use strict";\n' + scripts, context, {filename: "game.js"});   // strict, as in the page
  return await vm.runInContext(`(${driver.toString()})()`, context);
}
