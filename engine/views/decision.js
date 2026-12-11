/* ---------- decision ---------- */
function renderDecide(){
  const {d, st} = ctxNow();
  app.innerHTML = `${backBar("Brief")}<main class="scroll"><div class="pad">
    <span class="mono">${esc(d.strip)}</span>
    <h1 class="h1s">Your call</h1>
    <fieldset class="choice"><legend class="mono">Approach</legend>
      ${d.options.map(o => `<label class="opt"><input type="radio" name="opt" value="${o.id}" ${st.choice === o.id ? "checked" : ""}><span><strong>Option ${o.id}: ${esc(o.title)}</strong><span>${esc(o.meta)}</span></span></label>`).join("")}
      <label class="opt"><input type="radio" name="opt" value="X" ${st.choice === "X" ? "checked" : ""}><span><strong>Something else</strong><span>Describe it in your message</span></span></label>
    </fieldset>
    <label for="rat" class="mono">Your message to the team in ${esc(d.strip.split("·").pop().trim())}</label>
    <textarea id="rat" class="bigta" rows="7" placeholder="Explain the decision the way you would to the team: what you chose, why, and what happens next.">${esc(st.rationale || "")}</textarea>
    <p class="note">The team will react. Maya and Priya both care a lot about this.</p>
    <button class="cta" id="post">Post to the thread</button>
    <p class="err" id="derr" role="alert"></p>
  </div></main>`;
  $("#back").onclick = () => go("scene");
  $("#rat").oninput = e => { st.rationale = e.target.value; };
  $("#post").onclick = () => {
    const c = ($("input[name=opt]:checked") || {}).value, r = $("#rat").value.trim();
    if (!c){ $("#derr").textContent = "Choose an approach first."; return; }
    if (r.length < 20){ $("#derr").textContent = "Write a short message to the team explaining your decision."; return; }
    st.choice = c; st.rationale = r; st.status = "active";
    st.msgs.push({who:"you", text:r});
    if (!ctxNow().practice) saveItem(U.cur);
    go("chat"); groupKickoff();
  };
}

