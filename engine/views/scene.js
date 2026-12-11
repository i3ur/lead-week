/* ---------- scene ---------- */
function renderScene(){
  const {d, practice, ctx} = ctxNow();
  const ppl = (d.type === "hire" ? CANDIDATES : (d.group || [])).filter(k => P[k]);
  let lead = "";
  if (d.coffee){
    lead = `<p class="prose">Ines has read your debriefs from this week. ${S.week === 1 ? "This is your first coffee: she's curious how your first days felt." : "She'll want to know how it felt, not just what happened."}</p>`;
  }
  app.innerHTML = `${backBar(practice ? "Practice" : "This week")}<main class="scroll"><div class="pad scene">
    ${practice ? `<span class="practice-tag">Practice · doesn't affect your campaign</span>` : ""}
    <span class="mono">${esc(d.strip)}</span>
    <h1>${esc(d.heading)}</h1>
    ${(d.evidence || []).map(([k, v]) => `<div class="evidence"><span class="mono">${esc(k)}</span><span>${esc(v)}</span></div>`).join("")}
    ${d.setup ? `<p class="prose">${esc(d.setup)}</p>` : ""}
    ${lead}
    ${d.type === "decision" ? `<div class="opts-preview">${d.options.map(o => `<div class="card"><span class="mono">Option ${o.id} · ${esc(o.who)}</span><strong>${esc(o.title)}</strong><span class="note">${esc(o.meta)}</span></div>`).join("")}</div>` : ""}
    ${ppl.length && !d.coffee ? `<div class="whoknow"><span class="mono">${d.type === "hire" ? "Finalists" : "Who's involved"}</span><div class="row">${ppl.map(k => `<button class="chipbtn" data-cv="${k}">${av(k, null, "sm")}${esc(P[k].first)}${S.met[k] ? ` · ${esc(S.rel[k])}` : " · CV"}</button>`).join("")}</div></div>` : ""}
    <button class="cta" id="go">${esc(practice ? "Start the practice" : d.cta)}</button>
  </div></main>`;
  $("#back").onclick = () => practice ? (U.practice = null, go("home", {tab:"practice"})) : go("home", {tab:"week"});
  $$("[data-cv]").forEach(b => b.onclick = () => go("person", {person:b.dataset.cv, from:"scene"}));
  $("#go").onclick = () => {
    if (d.coffee) return startCoffee();
    if (d.type === "decision") return go("decide");
    if (d.type === "hire") return go("hire");
    const st = ctxNow().st;
    st.status = "active";
    if (d.type === "incident" && !st.msgs.length){
      d.evidence.forEach(([k, v]) => st.msgs.push({who:"system", text:`${k} · ${v}`}));
      st.msgs.push({who:"dev", text:d.opening});
    }
    if (!practice) saveItem(U.cur);
    go("chat");
    if (d.type === "group" && !st.msgs.length) groupKickoff();
  };
}

