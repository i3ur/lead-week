/* ---------- outside claude.ai ---------- */
function renderGate(){
  app.innerHTML = `<header class="bar"><div class="wordmark"><span class="light" aria-hidden="true"></span>Lead Week</div></header>
  <main class="scroll"><div class="pad hero">
    <span class="mono">Runs inside Claude</span>
    <h1>Open Lead Week on claude.ai.</h1>
    <p class="prose">Lead Week is a Claude artifact. Claude plays every character, the coach and your mentor, and your progress is saved to your Claude account. None of that works when the page is opened on its own, so there's nothing to play here.</p>
    <p class="prose">Open the Lead Week artifact on claude.ai while signed in, and allow the access it asks for.</p>
  </div></main>`;
}

/* ---------- welcome / setup ---------- */
function renderWelcome(){
  const s = S.settings;
  app.innerHTML = `${topBar('<span class="mono">Ledgerly · Payments</span>')}${saveNoteHTML()}
  <main class="scroll"><div class="pad hero">
    <span class="mono">Day 4 · Thursday</span>
    <h1>You're the new tech lead. Nobody here knows you yet.</h1>
    <p class="prose">You joined Ledgerly on Monday, hired from outside to lead the Payments team: Dev, Sam and Maya. More people will join along the way.</p>
    <p class="quote-note prose">Your manager's handover was one line: “Good people. Get to know them.”</p>
    <p class="prose">You have their CVs and nothing else. The season runs eight weeks. Each Friday you have coffee with your mentor, Ines.</p>
    <fieldset class="choice"><legend class="mono">Difficulty</legend>
      ${Object.entries(DIFFS).map(([k, v]) => `<label class="opt"><input type="radio" name="diff" value="${k}" ${s.difficulty === k ? "checked" : ""}><span><strong>${v.label}</strong><span>${v.blurb}</span></span></label>`).join("")}
    </fieldset>
    <fieldset class="choice"><legend class="mono">Company</legend>
      ${Object.entries(COMPANIES).map(([k, v]) => `<label class="opt"><input type="radio" name="comp" value="${k}" ${s.company === k ? "checked" : ""}><span><strong>${v.label}</strong><span>${v.blurb}</span></span></label>`).join("")}
    </fieldset>
    <button class="cta" id="start">Start your Thursday</button>
    <div class="row"><button class="ghost" id="restore">Restore a backup</button></div>
    <p class="note">Each situation is a conversation in your own words. A coach debriefs you afterwards, including what the other person was really thinking. You can change difficulty later.</p>
  </div></main>`;
  $("#start").onclick = () => {
    S.settings.difficulty = ($("input[name=diff]:checked") || {}).value || "realistic";
    S.settings.company = ($("input[name=comp]:checked") || {}).value || "scaleup";
    S.started = true; startWeek(1); go("home", {tab:"week"});
  };
  $("#restore").onclick = pickBackup;
}

