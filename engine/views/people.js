/* ---------- people ---------- */
function personCard(k){
  const p = P[k];
  const met = S.met[k];
  return `<button class="person" data-person="${k}">${av(k)}<span class="grow"><strong>${esc(p.name)}</strong><span>${esc(p.role)}</span>${S.notes[k] ? `<span class="notepeek">“${esc(S.notes[k].slice(0, 80))}${S.notes[k].length > 80 ? "…" : ""}”</span>` : ""}</span>${met && p.group !== "mentor" ? `<span class="pill now" style="${cv(p.color)}">${esc(S.rel[k])}</span>` : `<span class="mono">CV</span>`}</button>`;
}
function teamBody(){
  const team = teamIds();
  const around = ["ravi","nina"].filter(k => S.week >= P[k].join || S.met[k]);
  const cands = (S.week === 5 && !S.flags.hire) ? CANDIDATES : [];
  return `<div class="pad">
    <div class="day"><h1>People</h1><span class="mono">${team.length} on your team</span></div>
    <p class="note">You start with what's on their CVs. Write your own notes as you learn. Ines will check your notes against what really happened.</p>
    <section class="sec"><h2 class="mono">Your team</h2><div class="people">${team.map(personCard).join("")}</div></section>
    ${around.length ? `<section class="sec"><h2 class="mono">Around you</h2><div class="people">${around.map(personCard).join("")}</div></section>` : ""}
    ${cands.length ? `<section class="sec"><h2 class="mono">Candidates</h2><div class="people">${cands.map(personCard).join("")}</div></section>` : ""}
    <section class="sec"><h2 class="mono">Your mentor</h2><div class="people">${personCard("ines")}</div></section>
  </div>`;
}
function cvHTML(k){
  const p = P[k], v = p.cv;
  return `<article class="cv">
    <div class="cv-head">${av(k, null, "lg")}<div><h1>${esc(p.name)}</h1><p>${esc(v.title)}</p><p>${esc(v.line)}</p></div></div>
    <section><h2>Experience</h2>${v.jobs.map(j => `<div class="job"><span class="yrs">${esc(j.yrs)}</span><div><strong>${esc(j.role)}</strong><ul>${j.pts.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>`).join("")}</section>
    <section><h2>Education</h2><p>${esc(v.edu)}</p></section>
    <section><h2>Skills</h2><div class="chips">${v.skills.map(s => `<span class="chip">${esc(s)}</span>`).join("")}</div></section>
  </article>`;
}
function renderPerson(){
  const k = U.person, p = P[k];
  const convs = Object.keys(I).filter(id => isDone(id) && ITEMS[id] && !ITEMS[id].coffee && (defOf(id).group || []).includes(k));
  app.innerHTML = `${backBar(U.from === "scene" ? "Back" : "People")}<main class="scroll"><div class="pad">
    ${S.met[k] && p.group !== "mentor" ? `<div class="rel"><span class="mono">How ${esc(p.first)} sees you</span><span class="pill now" style="${cv(p.color)}">${esc(S.rel[k])}</span></div>` : ""}
    ${cvHTML(k)}
    ${p.group !== "mentor" ? `<section class="sec"><label for="notes" class="mono">Your private notes on ${esc(p.first)}</label>
      <textarea id="notes" class="bigta" rows="4" placeholder="What have you noticed? What do you think is going on with ${esc(p.first)}?">${esc(S.notes[k] || "")}</textarea>
      <span class="note" id="notesaved">${S.notes[k] ? "Saved" : "Only you and Ines see these."}</span></section>` : ""}
    ${convs.length ? `<section class="sec"><h2 class="mono">Conversations</h2><div class="people">${convs.map(id => { const d = defOf(id); return `<button class="person" data-deb="${id}"><span class="grow"><strong>${esc(d.heading)}</strong><span>Week ${d.week} · ${esc((I[id].debrief || {}).headline || "")}</span></span><span class="mono">Debrief</span></button>`; }).join("")}</div></section>` : ""}
  </div></main>`;
  $("#back").onclick = () => U.from === "scene" ? go("scene") : U.from === "hire" ? go("hire") : go("home", {tab:"team"});
  const ta = $("#notes");
  if (ta){
    let t = null;
    ta.oninput = () => { clearTimeout(t); $("#notesaved").textContent = "Saving…"; t = setTimeout(() => { S.notes[k] = ta.value.trim(); saveCampaign(); $("#notesaved").textContent = "Saved"; }, 700); };
  }
  $$("[data-deb]").forEach(b => b.onclick = () => { U.cur = b.dataset.deb; if (U.practice) U.practice.active = false; go("debrief"); });
}

