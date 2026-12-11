/* ---------- postmortem ---------- */
function renderPostmortem(){
  const {st} = ctxNow();
  app.innerHTML = `${backBar("Incident")}<main class="scroll"><div class="pad">
    <span class="mono">Incident closed at ${clockStr(st.clock)}</span>
    <h1 class="h1s">Write the postmortem summary</h1>
    <p class="prose">It goes to the team, Nina and Ravi. Keep it short and blameless.</p>
    <textarea id="pm" class="bigta" rows="12" placeholder="What happened&#10;Impact&#10;Timeline&#10;Root cause (systems, not people)&#10;What we'll change, with owners">${esc(st.postmortem || "")}</textarea>
    <button class="cta" id="sub">Share and get debrief</button>
    <p class="err" id="perr" role="alert"></p>
  </div></main>`;
  $("#back").onclick = () => { st.phase = "chat"; go("chat"); };
  let t = null;
  $("#pm").oninput = e => { st.postmortem = e.target.value; clearTimeout(t); t = setTimeout(() => { if (!ctxNow().practice) saveItem(U.cur); }, 1000); };
  $("#sub").onclick = () => { const v = $("#pm").value.trim(); if (v.length < 40){ $("#perr").textContent = "Write a few lines before sharing."; return; } st.postmortem = v; startDebrief(); };
}

