/* ---------- chat ---------- */
function renderChat(){
  const {d, st, ctx, practice} = ctxNow();
  const group = isGroup(d);
  const head = group
    ? `<div class="who"><div class="stack">${d.group.slice(0, 4).map(k => av(k, ctx, "sm")).join("")}</div><div class="who-t"><strong>${esc(d.strip.split("·").pop().trim())}</strong><span>${d.group.map(k => speakerName(k, ctx)).join(", ")}</span></div></div>`
    : `<div class="who">${av(d.who, ctx)}<div class="who-t"><strong>${esc(P[d.who] ? P[d.who].name : ctx.info ? ctx.info.name : d.who)}</strong><span>${esc(P[d.who] ? P[d.who].role : ctx.info ? ctx.info.role : "")}</span></div></div>`;
  app.innerHTML = `
  <header class="bar">${head}<button class="ghost" id="end">${esc(d.end || "End")}</button></header>
  <div class="strip"><span class="mono">${esc(d.strip)}${d.type === "incident" ? ` · <span class="clock">${clockStr(st.clock)}</span>` : ""}</span>${practice ? `<span class="practice-tag">Practice</span>` : ""}</div>
  <main class="scroll" id="sc"><div class="msgs" id="msgs" aria-live="polite"></div></main>
  <div id="ban"></div><div id="foot"></div>`;
  $("#end").onclick = () => { if (U.busy) return; U.sheet = "end"; render(); };
  drawMsgs(); drawBanner(); drawFoot();
}
function msgHTML(m, group, ctx){
  if (m.who === "you") return `<div class="msg you">${esc(m.text)}</div>`;
  if (m.who === "hint") return `<div class="hintmsg"><span class="mono">Coach hint</span>${esc(m.text)}</div>`;
  if (m.who === "system") return `<div class="sysmsg">${esc(m.text)}</div>`;
  const c = speakerColor(m.who);
  if (group) return `<div class="gmsg" style="${cv(c)}">${av(m.who, ctx, "sm")}<div><span class="gname">${esc(speakerName(m.who, ctx))}</span><div class="msg them">${esc(m.text)}</div></div></div>`;
  return `<div class="msg them" style="${cv(c)}">${esc(m.text)}</div>`;
}
function drawMsgs(){
  const box = $("#msgs"); if (!box) return;
  const {d, st, ctx} = ctxNow(); const group = isGroup(d);
  let h = st.msgs.map(m => msgHTML(m, group, ctx)).join("");
  if (U.busy){
    const c = group ? "sys" : speakerColor(d.who);
    h += U.stream ? `<div class="msg them" style="${cv(c)}">${esc(U.stream)}</div>` : `<div class="typing" style="${cv(c)}" aria-label="Typing"><i></i><i></i><i></i></div>`;
  }
  if (st.left) h += `<div class="status">${d.type === "incident" ? "The incident is under control." : group ? "The thread has wound down." : `${esc(speakerName(d.who, ctx))} has left the conversation.`}</div>`;
  box.innerHTML = h;
  const sc = $("#sc"); if (sc) sc.scrollTop = sc.scrollHeight;
  const cl = $(".clock"); if (cl) cl.textContent = clockStr(st.clock);
}
function drawBanner(){
  const b = $("#ban"); if (!b) return;
  b.innerHTML = U.banner ? `<div class="banner" role="alert"><span>${esc(U.banner)}</span><button id="ban-x">Dismiss</button></div>` : "";
  if (U.banner) $("#ban-x").onclick = () => { U.banner = null; drawBanner(); };
}
function endAction(){
  const {d, st} = ctxNow();
  if (d.coffee){ st.phase = "carry"; saveItem(U.cur); return go("carry"); }
  if (d.type === "incident"){ st.phase = "postmortem"; if (!ctxNow().practice) saveItem(U.cur); return go("postmortem"); }
  startDebrief();
}
function drawFoot(){
  const f = $("#foot"); if (!f) return;
  const {d, st, practice} = ctxNow();
  const hintBtn = practice && U.practice.hints > 0 ? `<button class="ghost" id="hint" ${U.busy ? "disabled" : ""}>Ask coach for a hint (${U.practice.hints} left)</button>` : "";
  if (st.left){
    const label = d.coffee ? "Wrap up with Ines" : d.type === "incident" ? "Write the postmortem" : "Get your debrief";
    f.innerHTML = `<div class="left row"><button class="cta" id="todeb">${label}</button><button class="ghost" id="keep">Keep talking</button></div>`;
    $("#todeb").onclick = endAction;
    $("#keep").onclick = () => { st.left = false; drawMsgs(); drawFoot(); };
    return;
  }
  const to = isGroup(d) ? "the channel" : speakerName(d.who, ctxNow().ctx);
  f.innerHTML = `${hintBtn ? `<div class="hintrow">${hintBtn}</div>` : ""}<form class="composer" id="form">
    <label for="ta" class="sr">Your message to ${esc(to)}</label>
    <textarea id="ta" rows="1" placeholder="${d.channel === "slack" ? "Message" : "Say something to"} ${esc(to)}…" ${U.busy ? "disabled" : ""}></textarea>
    <button class="send" type="submit" aria-label="Send" ${U.busy ? "disabled" : ""}>${arrow}</button></form>`;
  const ta = $("#ta");
  ta.value = st.draft || ""; size(ta);
  ta.oninput = () => { st.draft = ta.value; size(ta); };
  ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer:fine)").matches){ e.preventDefault(); send(); } };
  $("#form").onsubmit = e => { e.preventDefault(); send(); };
  const hb = $("#hint"); if (hb) hb.onclick = getHint;
  const eb = $("#end"); if (eb) eb.disabled = U.busy;
  if (!U.busy) ta.focus({preventScroll:true});
}
function size(ta){ ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 160) + "px"; }

