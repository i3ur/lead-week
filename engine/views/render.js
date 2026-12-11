/* ================= VIEW HELPERS ================= */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const app = document.getElementById("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cv = c => `--c:var(--${c});--cs:var(--${c}-soft)`;
const av = (who, ctx, cls) => { const p = P[who]; const ini = p ? p.initials : ((ctx && ctx.info && ctx.info.initials) || "??"); return `<span class="av ${cls || ""}" style="${cv(speakerColor(who))}" aria-hidden="true">${esc(ini)}</span>`; };
const back = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 6l-6 6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const gear = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const arrow = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function go(view, extra){
  Object.assign(U, extra || {}); U.view = view; U.banner = null; render();
  const sc = $(".scroll"); if (sc && view !== "chat") sc.scrollTop = 0;
}
function weekLabel(){ return S.seasonDone ? "Season complete" : `Week ${S.week}`; }
function topBar(right){
  return `<header class="bar"><div class="wordmark"><span class="light" aria-hidden="true"></span>Lead Week</div>
    <div class="row tight">${right ?? `<span class="mono">${weekLabel()}</span>`}<button class="iconbtn" id="gear" aria-label="Settings">${gear}</button></div></header>`;
}
function backBar(label){
  return `<header class="bar"><button class="back" id="back">${back}${esc(label)}</button><span class="mono">${U.practice && U.practice.active ? "Practice" : weekLabel()}</span></header>`;
}
function saveNoteHTML(){ return U.saveNote ? `<div class="savenote" id="savenote" role="status">${esc(U.saveNote)}</div>` : `<div id="savenote"></div>`; }
function drawSaveNote(){ const n = $("#savenote"); if (n) n.outerHTML = saveNoteHTML(); }
function wireCommon(){
  const g = $("#gear"); if (g) g.onclick = () => { U.sheet = "settings"; render(); };
  wireSheet();
}

/* ================= RENDER ================= */
function render(){
  if (U.gate){ renderGate(); return; }
  if (U.loading){ app.innerHTML = `${topBar("")}<main class="scroll"><div class="pad"><p class="note">Opening your campaign…</p></div></main>`; return; }
  if (!S.started){
    renderWelcome();
    if (U.sheet) app.insertAdjacentHTML("beforeend", sheetHTML());
    wireSheet();
    return;
  }
  const v = {home:renderHome, person:renderPerson, scene:renderScene, chat:renderChat, decide:renderDecide, hire:renderHire, postmortem:renderPostmortem, carry:renderCarry, debrief:renderDebrief, drillgen:renderDrillGen}[U.view] || renderHome;
  v();
  if (U.sheet) app.insertAdjacentHTML("beforeend", sheetHTML());
  wireCommon();
}

