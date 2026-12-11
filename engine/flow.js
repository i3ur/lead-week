/* ================= APPLY DEBRIEF ================= */
function normalizeDebrief(v, d){
  if (!v || typeof v !== "object" || !v.headline) throw {code:"bad"};
  const ids = (d.type === "hire") ? CANDIDATES : (d.group || []);
  v.relationships = (Array.isArray(v.relationships) ? v.relationships : []).filter(r => r && ids.includes(r.who) && SCALE.includes(r.after));
  v.strengths = Array.isArray(v.strengths) ? v.strengths.slice(0, 2) : [];
  v.try_next = Array.isArray(v.try_next) ? v.try_next.slice(0, 2) : [];
  v.memories = (Array.isArray(v.memories) ? v.memories : []).filter(m => m && m.who && m.memory);
  v.skills = (Array.isArray(v.skills) ? v.skills : []).filter(s => s && SKILL_AREA[s.skill]).slice(0, 3).map(s => Object.assign(s, {delta: Math.max(-1, Math.min(2, Number(s.delta) || 0))}));
  if (v.inside && !v.inside.text) v.inside = null;
  return v;
}
function applyDebrief(id, d, st){
  if (st.applied) return;
  const b = st.debrief;
  b.before = {};
  b.relationships.forEach(r => { b.before[r.who] = S.rel[r.who]; S.rel[r.who] = r.after; S.met[r.who] = true; });
  (d.group || []).forEach(k => S.met[k] = true);
  b.memories.forEach(m => { if (P[m.who]) (S.mem[m.who] = S.mem[m.who] || []).push({w:d.week, t:m.memory}); });
  b.skills.forEach(s => S.skills[s.skill] = (S.skills[s.skill] || 0) + s.delta);
  if (b.courage) S.courage.push({w:d.week, t:b.courage});
  if (d.type === "decision") S.flags.decision = ["A","B","C"].includes(b.decision_class) ? b.decision_class : (["A","B","C"].includes(st.choice) ? st.choice : "C");
  if (d.type === "hire") S.flags.hire = st.choice;
  if (id === "w7_maya" && S.flags.mayaVariant === "leave") S.flags.mayaLeaving = true;
  st.applied = true;
  saveCampaign();
}

/* ================= WEEK LOGIC ================= */
const weekItems = () => WEEKS[S.week - 1].items;
const isDone = id => I[id] && I[id].status === "done";
function locked(id){
  const d = ITEMS[id];
  if (d.coffee) return weekItems().filter(x => x !== id).some(x => !isDone(x));
  return (d.requires || []).some(x => !isDone(x));
}
function lockReason(id){
  const d = ITEMS[id];
  if (d.coffee) return "Opens once this week's situations are handled";
  return "Opens after both interviews";
}
function startWeek(n){
  S.week = n; S.courage = [];
  if (n === 7 && !S.flags.mayaVariant) S.flags.mayaVariant = relIdx(S.rel.maya) >= 3 ? "stay" : "leave";
  weekItems().forEach(id => { if (!I[id]) { I[id] = freshItem(id); } });
  saveCampaign();
}
function clockStr(m){ const t = 2*60 + 14 + m; return String(Math.floor(t/60) % 24).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); }

/* ================= PRACTICE ================= */
function practiceFromReplay(id, cut){
  const d = defOf(id), st = I[id];
  const msgs = st.msgs.slice(0, cut).filter(m => m.who !== "hint");
  return {kind:"replay", src:id, d, st:{status:"active", msgs:JSON.parse(JSON.stringify(msgs)), left:false, phase:"chat", choice:st.choice, rationale:st.rationale, clock:st.clock, debrief:null, err:null, draft:""}, hints:2, ctx:{practice:true}};
}
async function startDrill(area){
  const pick = area === "any" ? Object.keys(AREAS)[Math.floor(Math.random()*4)] : area;
  const tok = U.practice = {kind:"drill", area:pick, generating:true, err:null}; go("drillgen");
  try{
    const v = await askJSON(`Create a short, realistic practice scenario for a new tech lead to practise ${AREAS[pick].label} skills (${Object.values(AREAS[pick].skills).join(", ")}). It should be a one-to-one conversation with one person (a team member, a stakeholder, or a manager). Make it specific and different from: a junior stuck on a task, a senior who wanted the lead role, a PM pushing a date.
COMPANY: ${company().text}
Return ONLY JSON:
{"name":"Full Name","first":"First","initials":"XY","role":"their role","channel":"person" or "slack","heading":"short title of the situation","setup":"2-3 sentences: what the lead knows going in","evidence":[{"label":"short label","text":"something observable"}],"opening":"the person's first line","persona":"150-220 words: who they are, what they are hiding or feeling, and exactly how they respond to good and bad handling","skills_focus":"which skills this tests"}`);
    if (U.practice !== tok) return;   // the player left the drill setup
    if (!v || !v.name || !v.opening || !v.persona) throw {code:"bad"};
    const key = "drill";
    const d = {id:"drill", week:S.week, type:"chat", who:key, channel:v.channel === "slack" ? "slack" : "", heading:v.heading, strip:"Practice · " + v.heading, end:"End conversation", cta:"Start",
      setup:v.setup, evidence:(v.evidence || []).slice(0, 2).map(e => [e.label, e.text]), opening:v.opening, hidden:`Tests: ${v.skills_focus || ""}`, group:[key], area:pick};
    U.practice = {kind:"drill", area:pick, d, info:v, active:true, st:{status:"active", msgs:[{who:key, text:v.opening}], left:false, phase:"chat", debrief:null, err:null, draft:""}, hints:2,
      ctx:{practice:true, inline:{[key]:`${v.name.toUpperCase()} (${v.role}). ${v.persona}`}, inlineNames:{[key]:v.first}, info:v}};
    go("scene");
  }catch(e){ if (U.practice !== tok) return; U.practice = {kind:"drill", area:pick, err:e && e.code === "no_claude" ? "Practice needs Claude. Open this page on claude.ai while signed in." : "Couldn't set up the drill. Try again."}; render(); }
}
async function getHint(){
  const pr = U.practice; if (!pr || pr.hints <= 0 || U.busy) return;
  const d = pr.d, st = pr.st;
  U.busy = true; drawMsgs(); drawFoot();
  try{
    const t = await askText(`You are a leadership coach whispering a hint to a new tech lead in a practice conversation. Hidden truth: ${isGroup(d) ? d.hidden : (pr.ctx.inline && pr.ctx.inline[d.who]) || (personaOf(d.who, pr.ctx) + "\n" + d.hidden)}
Conversation so far:
${transcriptOf(st.msgs, pr.ctx)}
Give ONE short hint (1-2 sentences) about what to pay attention to or try next. Don't give a script and don't reveal the hidden truth outright.`);
    st.msgs.push({who:"hint", text:t.trim()}); pr.hints--;
  }catch(e){ U.banner = "Your coach couldn't give a hint just now. Try again."; }
  U.busy = false; drawMsgs(); drawBanner(); drawFoot();
}

