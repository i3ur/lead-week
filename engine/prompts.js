/* ================= PROMPTS ================= */
const company = () => COMPANIES[S.settings.company] || COMPANIES.scaleup;
const diff = () => DIFFS[S.settings.difficulty] || DIFFS.realistic;
function memLines(who){
  const m = (S.mem[who] || []).slice(-8);
  return m.map(x => `- (week ${x.w}) ${x.t}`).join("\n");
}
function personaOf(who, ctx){
  if (ctx && ctx.inline && ctx.inline[who]) return ctx.inline[who];
  const p = P[who];
  return fillTemplate("persona", {base:p.base, first:p.first, FIRST:p.first.toUpperCase(), view:S.rel[who] || p.start, memories:memLines(who),
    hired:CANDIDATES.includes(who) && S.flags.hire === who && S.week >= 6,
    leaving:who === "maya" && !!S.flags.mayaLeaving});
}
function campaignSummary(){
  const rels = teamIds().concat(["nina","ravi"]).filter(k => S.met[k]).map(k => `${P[k].name}: ${S.rel[k]}`).join("; ");
  const j = S.journal.map(e => `Week ${e.week}: ${e.takeaway || ""} ${e.pattern ? "Pattern: " + e.pattern : ""}`).join("\n");
  const heads = Object.entries(I).filter(([, st]) => st.debrief && st.debrief.headline).map(([id, st]) => `- ${(defOf(id) || {}).heading}: ${st.debrief.headline}`).join("\n");
  return fillTemplate("summary", {week:S.week, relationships:rels, headlines:heads, journal:j});
}
const transcriptOf = (msgs, d) => msgs.filter(m => m.who !== "hint").map(m => (m.who === "you" ? "Lead" : m.who === "system" ? "SYSTEM" : (P[m.who] ? P[m.who].first : (d.inlineNames && d.inlineNames[m.who]) || m.who)) + ": " + m.text).join("\n");
const situationLines = d => `${d.setup} ${(d.evidence || []).map(e => e.join(": ")).join(" | ")}`;

const peopleBlock = (ids, ctx) => ids.map(k => `[${k}] ${personaOf(k, ctx)}`).join("\n\n");
const optionOf = (d, choice) => (d.options || []).find(o => o.id === choice);

function charPrompt(d, st, ctx){
  const who = d.who, p = P[who] || {first:ctx.inlineNames[who]};
  const n = st.msgs.filter(m => m.who === "you").length;
  return fillTemplate("character", {first:p.first, FIRST:p.first.toUpperCase(), company:company().text, difficulty:diff().text,
    persona:personaOf(who, ctx), week:d.week || S.week, situation:situationLines(d), hidden:d.hidden,
    summary:d.summary ? campaignSummary() : "", slack:d.channel === "slack",
    time_up:n >= 14, time_late:n >= 10 && n < 14, transcript:transcriptOf(st.msgs, ctx)});
}

function groupPrompt(d, st, ctx){
  const incident = d.type === "incident";
  const n = st.msgs.filter(m => m.who === "you").length;
  const choice = d.type === "decision" && st.choice ? st.choice : "";
  return fillTemplate("group", {company:company().text, difficulty:diff().text, people:peopleBlock(d.group, ctx),
    week:d.week || S.week, channel:d.strip, situation:situationLines(d), hidden:d.hidden,
    choice, choice_title:choice && optionOf(d, choice) ? optionOf(d, choice).title : "",
    incident, clock:incident ? clockStr(st.clock) : "", wrap_up:n >= 12, transcript:transcriptOf(st.msgs, ctx)});
}

function coachPrompt(d, st, ctx){
  const ids = (d.type === "hire") ? CANDIDATES : d.group;
  const hire = d.type === "hire", decision = d.type === "decision", incident = d.type === "incident";
  const notes = ids.filter(k => S.notes[k]).map(k => `${P[k] ? P[k].first : k}: ${S.notes[k]}`).join("\n");
  const interviews = hire ? CANDIDATES.map(c => fillTemplate("coach-interview", {FIRST:P[c].first.toUpperCase(), transcript:transcriptOf((I[`w${d.week}_${c}`] || {msgs:[]}).msgs, ctx)})).join("\n\n") : "";
  return fillTemplate("coach", {company:company().text, week:d.week || S.week, heading:d.heading, situation:situationLines(d),
    people:peopleBlock(ids, ctx), hidden:d.hidden, notes, hire, decision, incident,
    transcript:hire ? "" : transcriptOf(st.msgs, ctx), left:!!st.left,
    choice:st.choice, choice_title:decision && optionOf(d, st.choice) ? optionOf(d, st.choice).title : "", rationale:st.rationale,
    postmortem:st.postmortem, hire_name:hire && P[st.choice] ? P[st.choice].name : "", interviews,
    focus:S.carry && !ctx.practice ? S.carry : "", has_extra:decision || incident || hire,
    ids:JSON.stringify(ids), scale:JSON.stringify(SCALE), skills:Object.keys(SKILL_AREA).join(", ")});
}

function inesWeekData(){
  const w = S.week;
  const debriefs = WEEKS[w-1].items.filter(id => !ITEMS[id].coffee).map(id => {
    const d = defOf(id), st = I[id], b = st && st.debrief;
    return fillTemplate("ines-debrief", {heading:d.heading, debrief:!!b, headline:b ? b.headline : "",
      relationships:b ? (b.relationships || []).map(r => `${r.who} → ${r.after}`).join(", ") : "", missed:b ? b.missed_signal : "",
      inside:b && b.inside ? b.inside.text : "", guess:st ? st.guess : "", courage:b ? b.courage : ""});
  }).join("\n");
  const notes = Object.entries(S.notes).filter(([, v]) => v).map(([k, v]) => `${P[k] ? P[k].first : k}: ${v}`).join("\n");
  const past = S.journal.map(e => fillTemplate("ines-past", {week:e.week, carry:e.carry, takeaway:e.takeaway, pattern:e.pattern})).join("\n");
  return fillTemplate("ines-week", {week:w, debriefs, carry:S.carry, notes, past, summary:campaignSummary()});
}
function inesPrompt(st, opening){
  return fillTemplate("ines", {base:P.ines.base, company:company().text, week_data:inesWeekData(), opening,
    finale:S.week === WEEKS.length, transcript:transcriptOf(st.msgs, {})});
}
function journalPrompt(st, carry){
  return fillTemplate("ines-journal", {week_data:inesWeekData(), transcript:transcriptOf(st.msgs, {}), carry});
}
function drillPrompt(area){
  return fillTemplate("drill", {area:AREAS[area].label, skills:Object.values(AREAS[area].skills).join(", "), company:company().text});
}
function hintPrompt(d, st, ctx){
  return fillTemplate("hint", {truth:isGroup(d) ? d.hidden : (ctx.inline && ctx.inline[d.who]) || (personaOf(d.who, ctx) + "\n" + d.hidden),
    transcript:transcriptOf(st.msgs, ctx)});
}

