/* ---------- import ---------- */
// Loaded or restored data may be old, damaged or hand-edited: keep the shape the views expect.
function sanitizeCampaign(c){
  const def = freshCampaign(), out = Object.assign({}, def, c && typeof c === "object" ? c : {});
  Object.keys(def).forEach(k => {
    const a = def[k], b = out[k];
    const ok = Array.isArray(a) ? Array.isArray(b) : (a && typeof a === "object") ? (b && typeof b === "object" && !Array.isArray(b)) : typeof b === typeof a;
    if (!ok) out[k] = a;
  });
  out.settings = Object.assign({difficulty:"realistic", company:"scaleup"}, out.settings);
  out.rel = Object.assign({}, def.rel, out.rel);
  Object.keys(out.rel).forEach(k => { if (!SCALE.includes(out.rel[k])) out.rel[k] = def.rel[k] || "Neutral"; });
  if (!Number.isInteger(out.week) || out.week < 1 || out.week > WEEKS.length) out.week = 1;
  return out;
}
function sanitizeItem(id, st){
  if (!ITEMS[id] || !st || typeof st !== "object" || Array.isArray(st)) return null;
  const out = Object.assign(freshItem(id), st);
  out.msgs = Array.isArray(out.msgs) ? out.msgs.filter(m => m && typeof m.who === "string" && typeof m.text === "string") : [];
  if (out.debrief){ try { out.debrief = normalizeDebrief(out.debrief, defOf(id)); } catch(e){ out.debrief = null; if (out.status === "done" && !ITEMS[id].coffee){ out.status = "reviewing"; out.err = "This debrief couldn't be read. Try again."; } } }
  return out;
}
function parseBackup(text){
  let d;
  try { d = JSON.parse(text); } catch(e){ return {err:"That isn't a Lead Week backup. The file couldn't be read as JSON."}; }
  if (!d || typeof d !== "object" || d.app !== "lead-week") return {err:"That isn't a Lead Week backup file."};
  if (typeof d.format !== "number" || d.format > 1) return {err:"This backup comes from a newer version of Lead Week. Update the app and try again."};
  const c = d.campaign;
  if (!c || typeof c !== "object" || typeof c.cid !== "string" || !c.cid || !Number.isInteger(c.week) || c.week < 1 || c.week > WEEKS.length || !c.rel || typeof c.rel !== "object") return {err:"The backup is missing its campaign data."};
  const items = d.items && typeof d.items === "object" && !Array.isArray(d.items) ? d.items : {};
  const clean = {};
  Object.keys(items).forEach(id => { if (ITEMS[id] && items[id] && typeof items[id] === "object" && !Array.isArray(items[id])) clean[id] = items[id]; });
  const st = c.settings || {};
  const when = d.exported ? new Date(d.exported) : null;
  return {
    campaign:JSON.parse(JSON.stringify(c)), items:JSON.parse(JSON.stringify(clean)),
    sum:{started:!!c.started, week:c.seasonDone ? "Season complete" : "Week " + c.week, company:(COMPANIES[st.company] || COMPANIES.scaleup).label,
      difficulty:(DIFFS[st.difficulty] || DIFFS.realistic).label, items:Object.keys(clean).length, date:when && !isNaN(when) ? when.toISOString().slice(0, 10) : ""}
  };
}
const workRunning = () => U.busy || !!(U.practice && (U.practice.generating || (U.practice.st && U.practice.st.status === "reviewing" && !U.practice.st.err && !U.practice.st.debrief)))
  || Object.values(I).some(st => st.status === "reviewing" && !st.err && !st.debrief);
const BUSY_IMPORT = "Something is still being written, like a coach review or a reply. Wait for it to finish, then restore.";
function pickBackup(){
  if (workRunning()){ U.imp = {err:BUSY_IMPORT}; U.sheet = "import"; render(); return; }
  const old = $("#backup-file"); if (old) old.remove();
  const inp = document.createElement("input");
  inp.type = "file"; inp.accept = ".json,application/json"; inp.id = "backup-file"; inp.hidden = true;
  document.body.appendChild(inp);   // some browsers (Safari) skip change events on detached inputs
  inp.addEventListener("cancel", () => inp.remove());
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
    let text = "";
    try { text = await f.text(); } catch(e){ U.imp = {err:"The file couldn't be opened."}; U.sheet = "import"; render(); return; }
    U.imp = parseBackup(text); U.sheet = "import"; render();
  };
  inp.click();
}
async function applyImport(){
  const m = U.imp; if (!m || m.err) return;
  if (workRunning()){ U.imp = {err:BUSY_IMPORT}; render(); return; }
  S = sanitizeCampaign(m.campaign);
  I = {}; Object.keys(m.items).forEach(id => { const st = sanitizeItem(id, m.items[id]); if (st) I[id] = st; });
  Object.values(I).forEach(st => { if (st.status === "reviewing" && !st.debrief) st.err = st.err || "The review was interrupted. Try again."; });
  U.imp = null; U.practice = null; U.sheet = null; U.tab = "week"; U.view = "home"; U.banner = null;
  saveCampaign(); Object.keys(I).forEach(saveItem); render();
  if (saveOK){
    try{
      const keep = new Set(Object.keys(I).map(id => "i_" + S.cid + "_" + id));
      const snap = await col().get();
      for (const d of snap.docs){ if (d.id.startsWith("i_") && !keep.has(d.id)) { try { await col().doc(d.id).delete(); } catch(e){} } }
    }catch(e){}
  }
}
async function resetCampaign(){
  const old = S.cid, settings = Object.assign({}, S.settings);
  S = freshCampaign(settings); I = {}; U.practice = null; U.sheet = null; U.tab = "week"; U.view = "home";
  saveCampaign(); render();
  if (saveOK){
    try{
      const snap = await col().get();
      for (const d of snap.docs){ if (d.id.startsWith("i_" + old + "_")) { try { await col().doc(d.id).delete(); } catch(e){} } }
    }catch(e){}
  }
}

