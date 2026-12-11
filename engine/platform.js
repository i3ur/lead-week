/* ================= STATE ================= */
const uidGen = () => Math.random().toString(36).slice(2, 10);
const freshCampaign = settings => ({
  v:3, cid:uidGen(), settings: settings || {difficulty:"realistic", company:"scaleup"}, started:false, week:1,
  rel:Object.fromEntries(Object.keys(P).map(k => [k, P[k].start])), met:{}, mem:{}, notes:{}, skills:{}, journal:[], flags:{}, carry:"", courage:[], seasonDone:false
});
const freshItem = id => { const d = defOf(id); return {status:"new", msgs:(d && d.opening && !isGroup(d)) ? [{who:d.who, text:d.opening}] : [], left:false, phase:"chat", choice:null, rationale:"", postmortem:"", clock:0, debrief:null, err:null, draft:"", applied:false}; };

let S = freshCampaign();
let I = {};                 // item states
const U = {view:"home", tab:"week", cur:null, person:null, from:null, practice:null, sheet:null, banner:null, busy:false, stream:null, saveNote:null, loading:true};
const item = id => I[id] || (I[id] = freshItem(id));

/* ================= PLATFORM ================= */
let SAMPLE = null, DB = null, UID = null, saveOK = false;
const use = n => (window.claude && typeof window.claude.use === "function") ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
const col = () => DB.collection("data/users/" + UID);
const wq = {};
function persist(key, get){
  if (!saveOK) return;
  const q = wq[key] || (wq[key] = {running:false, dirty:false});
  q.dirty = true; if (q.running) return;
  q.running = true;
  (async () => {
    while (q.dirty){
      q.dirty = false;
      const v = get(); if (v === undefined) continue;   // stale write from a replaced campaign
      try { await col().doc(key).set(JSON.parse(JSON.stringify(v))); if (U.saveErr){ U.saveErr = false; U.saveNote = null; drawSaveNote(); } }
      catch(e){ if (e && e.code === "unavailable"){ await new Promise(r => setTimeout(r, 800 + Math.random()*800)); q.dirty = true; } else { U.saveErr = true; U.saveNote = e && e.code === "quota_exceeded" ? "Storage is full, so new progress isn't being saved." : "Progress couldn't be saved just now."; drawSaveNote(); } }
    }
    q.running = false;
  })();
}
const saveCampaign = () => persist("campaign", () => S);
const saveItem = id => { const cid = S.cid; persist("i_" + cid + "_" + id, () => S.cid === cid && I[id] ? Object.assign({cid, id}, I[id]) : undefined); };

// Lead Week only runs inside a claude.ai artifact. Anywhere else, show a gate instead of the app.
const hasClaude = () => !!(window.claude && typeof window.claude.use === "function");
async function claudeReady(){
  for (let i = 0; i < 20 && !hasClaude(); i++) await new Promise(r => setTimeout(r, 100));
  return hasClaude();
}
async function boot(){
  render();
  if (!(await claudeReady())){ U.gate = true; U.loading = false; render(); return; }
  const [sm, db, us] = await Promise.all([use("sample"), use("db"), use("user")]);
  SAMPLE = sm;
  if (db && us){
    try { UID = await us.id(); } catch(e){ UID = null; }
    if (UID){
      DB = db;
      try{
        const snap = await Promise.race([col().get(), new Promise((_, r) => setTimeout(() => r({code:"timeout"}), 10000))]);
        const docs = snap.docs.map(d => [d.id, d.data()]);
        const camp = docs.find(([k]) => k === "campaign");
        if (camp && camp[1] && camp[1].cid){
          S = sanitizeCampaign(JSON.parse(JSON.stringify(camp[1])));
          docs.forEach(([k, v]) => { if (k.startsWith("i_") && v && v.cid === S.cid) { const st = sanitizeItem(v.id, JSON.parse(JSON.stringify(v))); if (st){ delete st.cid; delete st.id; I[v.id] = st; } } });
          Object.values(I).forEach(st => { if (st.status === "reviewing" && !st.debrief) st.err = st.err || "The review was interrupted. Try again."; });
        }
        saveOK = true;
      }catch(e){ U.saveNote = "Your saved progress couldn't be loaded. You can still play, but changes may not be saved."; }
    }
  }
  if (!DB) U.saveNote = "Progress isn't saved in this view. Open the page on claude.ai while signed in to keep your campaign.";
  U.loading = false;
  render();
}

