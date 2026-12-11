/* ---------- debrief ---------- */
const weekCoffeeDone = w => S.journal.some(e => e.week === w);
function insideBlock(b, d, st, ctx, practice){
  if (!(b && b.inside && b.inside.text)) return "";
  const nm = esc(speakerName(b.inside.who, ctx));
  const real = `<div class="inside" style="${cv(speakerColor(b.inside.who))}"><span class="mono">What ${nm} didn't say</span><p>${esc(b.inside.text)}</p></div>`;
  const guess = st.guess ? `<div class="signal"><span class="mono">Your guess</span><p class="prose">${esc(st.guess)}</p></div>` : "";
  if (typeof st.guess === "string" && (practice || weekCoffeeDone(d.week))) return guess + real;
  if (!practice && typeof st.guess === "undefined" && weekCoffeeDone(d.week)) return real;
  if (typeof st.guess === "string"){
    return `<div class="signal"><span class="mono">What ${nm} didn't say</span><p class="prose">${st.guess ? "Your guess is saved. Ines will compare it with what really happened at Friday coffee." : "No guess saved. Ines will talk it through with you at Friday coffee."}</p></div>${guess}`;
  }
  return `<div class="signal"><span class="mono">What ${nm} didn't say</span>
    <p class="prose">${practice ? "Take a guess before you see it." : "Hidden until Friday coffee with Ines."} What do you think ${nm} was really thinking, or holding back?${practice ? "" : " Write your guess now and Ines will compare it with the truth."}</p>
    <textarea class="bigta" id="guess" rows="3" placeholder="I think ${nm} was…"></textarea>
    <div class="row"><button class="cta" id="gsave" style="font-size:15px;padding:10px 18px">${practice ? "Reveal" : "Save my guess"}</button><button class="ghost" id="gskip">${practice ? "Just show me" : "Skip"}</button></div></div>`;
}
function rerenderKeepScroll(){
  const sc = document.querySelector(".scroll"); const y = sc ? sc.scrollTop : 0;
  render();
  const sc2 = document.querySelector(".scroll"); if (sc2) sc2.scrollTop = y;
}
function renderDebrief(){
  const {d, st, ctx, practice} = ctxNow();
  const b = st.debrief;
  let body;
  if (st.err){
    body = `<h1>Debrief</h1><p class="err" role="alert">${esc(st.err)}</p><div class="row"><button class="cta" id="retry">Try again</button></div>`;
  } else if (!b){
    body = `<h1>Your coach is reviewing…</h1><div class="cards" aria-hidden="true"><div class="skel" style="width:70%"></div><div class="skel" style="width:90%"></div><div class="skel" style="width:55%"></div></div>`;
  } else {
    const before = who => (b.before && b.before[who]) || (practice ? S.rel[who] || (P[who] ? P[who].start : "Neutral") : (P[who] ? P[who].start : "Neutral"));
    body = `
    <div class="sec">
      ${practice ? `<span class="practice-tag">Practice · nothing here changes your campaign</span>` : ""}
      <span class="mono">${esc(d.heading)}</span>
      <h1>${esc(b.headline)}</h1>
      ${b.relationships.map(r => `<div class="relrow" style="${cv(speakerColor(r.who))}"><div class="rel">${av(r.who, ctx, "sm")}<span class="mono">How ${esc(speakerName(r.who, ctx))} sees you</span><span class="pill">${esc(before(r.who))}</span><span aria-hidden="true">→</span><span class="pill now">${esc(r.after)}</span></div><p class="note">${esc(r.why || "")}</p></div>`).join("")}
    </div>
    ${b.moment && b.moment.quote ? `<div class="moment"><span class="mono">The moment that mattered</span><blockquote>“${esc(b.moment.quote)}”</blockquote><p class="prose">${esc(b.moment.why)}</p></div>` : ""}
    ${b.courage ? `<div class="courage"><span class="mono">A brave moment</span><p>${esc(b.courage)}</p></div>` : ""}
    <div class="sec"><h2>What went well</h2><div class="cards">${b.strengths.map(s => `<div class="card"><strong>${esc(s.title)}</strong><p>${esc(s.detail)}</p></div>`).join("")}</div></div>
    <div class="sec"><h2>Try next time</h2><div class="cards">${b.try_next.map(s => `<div class="card"><strong>${esc(s.title)}</strong><p>${esc(s.detail)}</p>${s.try_saying ? `<p class="say"><span class="mono">Try saying</span><br>“${esc(s.try_saying)}”</p>` : ""}</div>`).join("")}</div></div>
    ${b.missed_signal ? `<div class="signal"><span class="mono">A signal you could have caught</span><p class="prose">${esc(b.missed_signal)}</p></div>` : ""}
    ${b.focus_check ? `<div class="signal"><span class="mono">Your focus this week</span><p class="prose">${esc(b.focus_check)}</p></div>` : ""}
    ${insideBlock(b, d, st, ctx, practice)}
    ${b.skills.length ? `<div class="sec"><h2 class="mono">Skills</h2><div class="chips">${b.skills.map(s => `<span class="chip">${esc(AREAS[SKILL_AREA[s.skill]].skills[s.skill])} ${s.delta > 0 ? "+" + s.delta : s.delta < 0 ? "−1" : "±0"}</span>`).join("")}</div></div>` : ""}
    ${st.msgs.length ? `<details><summary>Read the conversation</summary><div class="msgs">${st.msgs.map(m => msgHTML(m, isGroup(d), ctx)).join("")}</div></details>` : ""}`;
  }
  const canReplay = b && d.type !== "hire" && !d.coffee && st.msgs.some(m => m.who === "you");
  const actions = (b || st.err) ? `<div class="row">
      <button class="cta" id="home">${practice ? (U.practice.kind === "drill" ? "Back to practice" : "Back to the story") : "Back to this week"}</button>
      ${canReplay ? `<button class="ghost" id="replay">Replay from a moment</button>` : ""}
      ${canReplay ? `<button class="ghost" id="again">Replay from the start</button>` : ""}
    </div>` : "";
  app.innerHTML = `${topBar(`<span class="mono">${practice ? "Practice debrief" : "Debrief"}</span>`)}<main class="scroll"><div class="pad deb">${body}${actions}</div></main>`;
  const r = $("#retry"); if (r) r.onclick = startDebrief;
  const h = $("#home"); if (h) h.onclick = () => {
    if (practice){ const k = U.practice.kind; U.practice = null; return go("home", {tab: k === "drill" ? "practice" : "week"}); }
    go("home", {tab:"week"});
  };
  const rp = $("#replay"); if (rp) rp.onclick = () => { U.sheet = "replay"; render(); };
  const gs = $("#gsave"); if (gs) gs.onclick = () => { const v = $("#guess").value.trim(); if (!v){ $("#guess").focus(); return; } st.guess = v; if (!practice) saveItem(U.cur); rerenderKeepScroll(); };
  const gk = $("#gskip"); if (gk) gk.onclick = () => { st.guess = ""; if (!practice) saveItem(U.cur); rerenderKeepScroll(); };
  const ag = $("#again"); if (ag) ag.onclick = () => replayFrom(st.msgs.findIndex(m => m.who === "you"));
}
function replayFrom(cut){
  const {d, st, practice} = ctxNow();
  if (practice && U.practice.kind === "drill"){
    U.practice.st = {status:"active", msgs:st.msgs.slice(0, Math.max(cut, 0)).filter(m => m.who !== "hint"), left:false, phase:"chat", debrief:null, err:null, draft:""};
    U.practice.hints = 2; U.practice.active = true; U.sheet = null; return go("chat");
  }
  const src = practice ? U.practice.src : U.cur;
  const base = practice ? {msgs:st.msgs} : null;
  U.practice = practiceFromReplay(src, Math.max(cut, 0));
  if (base) U.practice.st.msgs = base.msgs.slice(0, Math.max(cut, 0)).filter(m => m.who !== "hint");
  U.practice.active = true; U.sheet = null;
  if (d.type === "incident") U.practice.st.clock = 3 * U.practice.st.msgs.filter(m => m.who === "you").length;
  if (d.type === "decision" && cut <= 0){ U.practice.st.msgs = []; U.practice.st.choice = null; U.practice.st.rationale = ""; return go("decide"); }
  go("chat");
}

