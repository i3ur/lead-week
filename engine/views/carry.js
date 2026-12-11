/* ---------- coffee carry ---------- */
function renderCarry(){
  const st = item(U.cur);
  const reviewing = st.status === "reviewing" && !st.err;
  app.innerHTML = `${backBar("This week")}<main class="scroll"><div class="pad">
    <span class="mono">Fri · Café Kaap</span>
    <div class="inside" style="${cv("ines")}"><span class="mono">Ines</span><p>So. What's the one thing you'll carry into next week?</p></div>
    <label for="carry" class="mono">In your own words</label>
    <textarea id="carry" class="bigta" rows="3" placeholder="For example: ask one more question before I offer a solution." ${reviewing ? "disabled" : ""}>${esc(st.carry || "")}</textarea>
    ${st.err ? `<p class="err" role="alert">${esc(st.err)}</p>` : ""}
    <button class="cta" id="save" ${reviewing ? "disabled" : ""}>${reviewing ? "Ines is writing her note…" : S.week === 8 ? "Finish the season" : "Finish coffee"}</button>
  </div></main>`;
  $("#back").onclick = () => go("home", {tab:"week"});
  const b = $("#save");
  if (b) b.onclick = () => { const v = $("#carry").value.trim(); if (!v) { $("#carry").focus(); return; } finishCoffee(v); };
}

