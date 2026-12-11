/* ---------- home ---------- */
function tabsHTML(){
  const t = [["week","This week"],["team","People"],["growth","Growth"],["practice","Practice"]];
  return `<nav class="tabs" role="tablist">${t.map(([k, l]) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="${U.tab === k}">${l}</button>`).join("")}</nav>`;
}
function renderHome(){
  const body = {week:weekBody, team:teamBody, growth:growthBody, practice:practiceBody}[U.tab] || weekBody;
  app.innerHTML = `${topBar()}${tabsHTML()}${saveNoteHTML()}<main class="scroll">${body()}</main>`;
  $$("[data-tab]").forEach(b => b.onclick = () => { U.tab = b.dataset.tab; render(); });
  $$("[data-open]").forEach(b => b.onclick = () => openItem(b.dataset.open));
  $$("[data-person]").forEach(b => b.onclick = () => go("person", {person:b.dataset.person, from:"team"}));
  $$("[data-drill]").forEach(b => b.onclick = () => startDrill(b.dataset.drill));
  const nw = $("#nextweek"); if (nw) nw.onclick = () => { startWeek(S.week + 1); render(); };
  const nc = $("#newcamp"); if (nc) nc.onclick = () => { U.sheet = "reset"; render(); };
  const sg = $("#seegrowth"); if (sg) sg.onclick = () => { U.tab = "growth"; render(); };
}
function stateHTML(id){
  const st = I[id], d = ITEMS[id];
  if (locked(id)) return `<span class="mono">${esc(lockReason(id))}</span>`;
  if (!st || st.status === "new") return `<span class="new">New</span>`;
  if (st.status === "active") return `<span class="new">In progress</span>`;
  if (st.status === "reviewing") return st.err ? `<span class="new">Debrief needs a retry</span>` : `<span class="new">Being reviewed</span>`;
  if (d.coffee) return `<span class="mono">Done</span>`;
  const rs = (st.debrief && st.debrief.relationships) || [];
  return `<span class="mono">Done</span>${rs.slice(0, 3).map(r => `<span class="pill now" style="${cv(speakerColor(r.who))}">${esc(P[r.who] ? P[r.who].first : r.who)} · ${esc(r.after)}</span>`).join("")}`;
}
function weekBody(){
  const ids = weekItems();
  const left = ids.filter(id => !isDone(id)).length;
  let footer = "";
  if (S.seasonDone){
    footer = `<div class="wrapbox"><strong>Season complete.</strong><p class="prose">Eight weeks, one team. Look back at your growth and Ines's notes, keep sharpening skills in Practice, or start a new campaign at a different difficulty.</p><div class="row"><button class="cta" data-tab-go="growth" id="seegrowth">See your growth</button><button class="ghost" id="newcamp">Start a new campaign</button></div></div>`;
  } else if (!left){
    const j = S.journal[S.journal.length - 1];
    footer = `<div class="wrapbox"><span class="mono">Week ${S.week} done</span>${j ? `<p class="prose"><em>Ines:</em> ${esc(j.takeaway)}</p><p class="prose"><strong>Your focus next week:</strong> ${esc(j.carry)}</p>` : ""}<button class="cta" id="nextweek">Start week ${S.week + 1}</button></div>`;
  }
  return `<div class="pad">
    <div class="day"><h1>Week ${S.week}</h1><span class="mono">${left ? `${left} to handle` : "All handled"}</span></div>
    ${S.carry && !S.seasonDone ? `<div class="focus"><span class="mono">Your focus this week</span><span>${esc(S.carry)}</span></div>` : ""}
    <div class="inbox">${ids.map(id => { const d = defOf(id), lk = locked(id), dn = isDone(id); return `
      <button class="item${dn ? " done" : ""}${lk ? " locked" : ""}${d.coffee ? " coffee" : ""}" data-open="${id}" ${lk ? "disabled" : ""}>
        <span class="it-time"><span class="mono">${esc(d.day)}</span><b>${esc(d.time)}</b><span class="mono">${esc(d.kind)}</span></span>
        <span class="it-body"><span class="it-title">${esc(d.title)}</span><span class="it-teaser">${esc(d.teaser)}</span><span class="it-state">${stateHTML(id)}</span></span>
      </button>`; }).join("")}
    </div>
    ${footer || `<p class="note">Handle them in any order. Look people up in the People tab first if you like.</p>`}
  </div>`;
}
function openItem(id){
  if (locked(id)) return;
  const d = defOf(id), st = item(id);
  U.cur = id; if (U.practice) U.practice.active = false;
  if (d.coffee){
    if (st.status === "done") return go("home", {tab:"growth"});
    if (st.status === "reviewing" || st.phase === "carry") return go("carry");
    if (st.status === "active") return go("chat");
    return go("scene");
  }
  if (st.status === "done" || st.status === "reviewing") return go("debrief");
  if (st.status === "active"){
    if (d.type === "incident" && st.phase === "postmortem") return go("postmortem");
    return go("chat");
  }
  go("scene");
}

