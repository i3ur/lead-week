/* ---------- sheets ---------- */
function sheetHTML(){
  if (U.sheet === "end"){
    const {d, st, ctx} = ctxNow();
    const said = st.msgs.some(m => m.who === "you");
    const msg = d.coffee ? "Ines will ask what you're taking into next week." : d.type === "incident" ? "You'll write a short postmortem, then get your debrief." : said ? "Your coach reviews what happened." : "You haven't said anything yet. They will notice.";
    return `<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">${esc(d.end || "End")}?</h2><p class="prose">${msg}</p>
      <div class="row"><button class="cta" id="sh-yes">${d.coffee ? "Wrap up" : d.type === "incident" ? "Close and write postmortem" : "End and get debrief"}</button><button class="ghost" id="sh-no">Keep going</button></div></div></div>`;
  }
  if (U.sheet === "replay"){
    const {st} = ctxNow();
    const opts = st.msgs.map((m, i) => [m, i]).filter(([m]) => m.who === "you");
    return `<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">Replay from which moment?</h2>
      <p class="note">You go back to just before the message you pick and try something different. It's practice, so the story stays as it was.</p>
      <div class="replays">${opts.map(([m, i]) => `<button class="person" data-cut="${i}"><span class="grow"><span>${esc(m.text.length > 110 ? m.text.slice(0, 110) + "…" : m.text)}</span></span></button>`).join("")}</div>
      <button class="ghost" id="sh-no">Cancel</button></div></div>`;
  }
  if (U.sheet === "settings"){
    return `<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">Settings</h2>
      <fieldset class="choice"><legend class="mono">Difficulty · applies from your next conversation</legend>
      ${Object.entries(DIFFS).map(([k, v]) => `<label class="opt"><input type="radio" name="sdiff" value="${k}" ${S.settings.difficulty === k ? "checked" : ""}><span><strong>${v.label}</strong><span>${v.blurb}</span></span></label>`).join("")}</fieldset>
      <div class="card"><span class="mono">Company</span><strong>${esc(company().label)}</strong><span class="note">${esc(company().blurb)}. To switch, start a new campaign.</span></div>
      <div class="card"><span class="mono">Backup</span><span class="note">Your progress is saved in this artifact on claude.ai, nowhere else. Download a copy as a file to keep it safe, or restore one you downloaded earlier.</span><div class="row"><button class="ghost" id="sh-export">Download my campaign</button><button class="ghost" id="sh-import">Restore from a file</button></div><p class="err" id="exerr" role="alert"></p></div>
      <div class="row"><button class="cta" id="sh-no">Done</button>${S.started ? `<button class="ghost danger" id="sh-reset">Start a new campaign</button>` : ""}</div></div></div>`;
  }
  if (U.sheet === "import" && U.imp){
    const m = U.imp;
    if (m.err) return `<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">Couldn't restore that file</h2>
      <p class="prose">${esc(m.err)}</p><div class="row"><button class="cta" id="sh-no">Close</button></div></div></div>`;
    const x = m.sum;
    return `<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">Restore this campaign?</h2>
      <div class="card"><strong>${x.started ? esc(x.week) : "Not started yet"}</strong><span class="note">${esc(x.company)} · ${esc(x.difficulty)} · ${x.items} situation${x.items === 1 ? "" : "s"} played${x.date ? " · saved " + esc(x.date) : ""}</span></div>
      ${S.started ? `<p class="prose">This replaces your current campaign. It can't be undone, so download a backup of it first if you want to keep it.</p>` : ""}
      <div class="row"><button class="cta" id="sh-yes">Restore</button><button class="ghost" id="sh-no">Cancel</button></div></div></div>`;
  }
  if (U.sheet === "reset"){
    return `<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><h2 id="sh-t">Start a new campaign?</h2>
      <p class="prose">Your current team, relationships, notes, growth and journal will be erased. This can't be undone. You can download a backup first in Settings.</p>
      <div class="row"><button class="cta danger-bg" id="sh-yes">Erase and start over</button><button class="ghost" id="sh-no">Keep my campaign</button></div></div></div>`;
  }
  return "";
}
function wireSheet(){
  if (!U.sheet) return;
  const close = () => { U.sheet = null; render(); };
  const no = $("#sh-no"); if (no) no.onclick = close;
  const veil = $("#veil"); if (veil) veil.onclick = e => { if (e.target.id === "veil") close(); };
  if (U.sheet === "end") $("#sh-yes").onclick = () => { U.sheet = null; endAction(); };
  if (U.sheet === "replay") $$("[data-cut]").forEach(b => b.onclick = () => replayFrom(Number(b.dataset.cut)));
  if (U.sheet === "settings"){
    $$("input[name=sdiff]").forEach(r => r.onchange = () => { S.settings.difficulty = r.value; saveCampaign(); });
    const rs = $("#sh-reset"); if (rs) rs.onclick = () => { U.sheet = "reset"; render(); };
    const ex = $("#sh-export"); if (ex) ex.onclick = exportCampaign;
    const im = $("#sh-import"); if (im) im.onclick = pickBackup;
  }
  if (U.sheet === "import" && U.imp && !U.imp.err) $("#sh-yes").onclick = applyImport;
  if (U.sheet === "reset") $("#sh-yes").onclick = resetCampaign;
  const first = $(".sheet .cta"); if (first) first.focus();
}
async function exportCampaign(){
  const err = $("#exerr"); if (err) err.textContent = "";
  const dl = await use("downloads");
  if (!dl){ if (err) err.textContent = "Downloads aren't available in this view. Open the page on claude.ai while signed in."; return; }
  const now = new Date();
  const data = {app:"lead-week", format:1, exported:now.toISOString(), campaign:S, items:I};
  try{ await dl.save({filename:"lead-week-backup-" + now.toISOString().slice(0, 10) + ".json", data:JSON.stringify(data, null, 2)}); }
  catch(e){
    if (e && e.code === "declined") return;
    const m = $("#exerr"); if (m) m.textContent = "Couldn't save the file" + (e && e.code ? " (" + e.code + ")" : "") + ". Try again.";
  }
}
