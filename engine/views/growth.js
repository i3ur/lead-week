/* ---------- growth ---------- */
const STAGES = ["Untested","Emerging","Developing","Solid","Strong"];
const stageOf = pts => pts <= 0 ? STAGES[pts < 0 ? 1 : 0] : pts < 2 ? STAGES[1] : pts < 4 ? STAGES[2] : pts < 7 ? STAGES[3] : STAGES[4];
function growthBody(){
  const areas = Object.entries(AREAS).map(([a, v]) => {
    const rows = Object.entries(v.skills).map(([s, label]) => {
      const pts = S.skills[s];
      const pct = pts === undefined ? 0 : Math.max(4, Math.min(100, (pts / 8) * 100));
      return `<div class="skill"><span>${esc(label)}</span><span class="track" aria-hidden="true"><span style="width:${pct}%"></span></span><span class="mono">${pts === undefined ? "Untested" : stageOf(pts)}</span></div>`;
    }).join("");
    return `<section class="area"><h2>${esc(v.label)}</h2>${rows}</section>`;
  }).join("");
  const journal = S.journal.slice().reverse().map(e => `
    <article class="jentry"><span class="mono">Week ${e.week}</span>
      <p class="prose"><em>Ines:</em> ${esc(e.takeaway)}</p>
      ${e.pattern ? `<p class="note">Pattern: ${esc(e.pattern)}</p>` : ""}
      <p class="prose"><strong>Your focus:</strong> ${esc(e.carry)}</p>
      ${(e.courage || []).length ? `<div class="courage"><span class="mono">Brave moments</span>${e.courage.map(c => `<p>${esc(c.t)}</p>`).join("")}</div>` : ""}
    </article>`).join("");
  return `<div class="pad">
    <div class="day"><h1>Growth</h1><span class="mono">${weekLabel()}</span></div>
    <p class="note">Skills move after each debrief, based on what you actually said and did. Practice drills don't count here.</p>
    <div class="areas">${areas}</div>
    <section class="sec"><h2>Journal</h2>${journal || `<p class="note">After each Friday coffee, Ines's note and your focus for the next week appear here.</p>`}</section>
  </div>`;
}

