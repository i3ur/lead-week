/* ---------- practice ---------- */
function practiceBody(){
  return `<div class="pad">
    <div class="day"><h1>Practice</h1><span class="mono">Off the record</span></div>
    <p class="prose">Drills are one-off conversations with new people, outside the story. Nothing here affects your team or your growth, and you get two coach hints per drill.</p>
    <div class="drills">${Object.entries(AREAS).map(([a, v]) => `<button class="drill" data-drill="${a}"><strong>${esc(v.label)}</strong><span>${Object.values(v.skills).slice(0, 3).map(esc).join(" · ")}</span></button>`).join("")}
      <button class="drill any" data-drill="any"><strong>Surprise me</strong><span>Any area</span></button></div>
    <p class="note">To redo a moment from the story, open any debrief and choose “Replay from a moment”.</p>
  </div>`;
}
function renderDrillGen(){
  const pr = U.practice || {};
  app.innerHTML = `${backBar("Practice")}<main class="scroll"><div class="pad">
    ${pr.err ? `<h1 class="h1s">Drill</h1><p class="err" role="alert">${esc(pr.err)}</p><button class="cta" id="retry">Try again</button>` :
      `<h1 class="h1s">Setting up your ${esc(AREAS[pr.area] ? AREAS[pr.area].label.toLowerCase() : "")} drill…</h1><div class="cards" aria-hidden="true"><div class="skel" style="width:70%"></div><div class="skel" style="width:90%"></div></div>`}
  </div></main>`;
  $("#back").onclick = () => { U.practice = null; go("home", {tab:"practice"}); };
  const r = $("#retry"); if (r) r.onclick = () => startDrill(pr.area || "any");
}

