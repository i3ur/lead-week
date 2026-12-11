/* ---------- hire ---------- */
function renderHire(){
  const {st} = ctxNow();
  app.innerHTML = `${backBar("This week")}<main class="scroll"><div class="pad">
    <span class="mono">Hiring decision</span><h1 class="h1s">Who gets the offer?</h1>
    <fieldset class="choice"><legend class="mono">Finalists</legend>
      ${CANDIDATES.map(k => { const b = (I["w5_" + k] || {}).debrief; return `<label class="opt">${""}<input type="radio" name="cand" value="${k}" ${st.choice === k ? "checked" : ""}><span><strong>${esc(P[k].name)}</strong><span>${b ? "Your interview: " + esc(b.headline) : ""}</span><button type="button" class="linkish" data-cv="${k}">Read CV</button></span></label>`; }).join("")}
    </fieldset>
    <label for="why" class="mono">Your reasoning for Ravi</label>
    <textarea id="why" class="bigta" rows="6" placeholder="Why this person? What evidence from the interviews? What are the risks?">${esc(st.rationale || "")}</textarea>
    <button class="cta" id="offer">Make the offer</button>
    <p class="err" id="herr" role="alert"></p>
  </div></main>`;
  $("#back").onclick = () => go("home", {tab:"week"});
  $$("[data-cv]").forEach(b => b.onclick = e => { e.preventDefault(); go("person", {person:b.dataset.cv, from:"hire"}); });
  $("#why").oninput = e => { st.rationale = e.target.value; };
  $("#offer").onclick = () => {
    const c = ($("input[name=cand]:checked") || {}).value, r = $("#why").value.trim();
    if (!c){ $("#herr").textContent = "Choose a candidate first."; return; }
    if (r.length < 20){ $("#herr").textContent = "Give Ravi a few sentences of reasoning."; return; }
    st.choice = c; st.rationale = r; startDebrief();
  };
}

