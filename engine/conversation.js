/* ================= CONVERSATION ENGINE ================= */
function ctxNow(){
  if (U.practice && U.practice.d && ["scene","chat","decide","postmortem","debrief"].includes(U.view) && U.practice.active) return {d:U.practice.d, st:U.practice.st, ctx:U.practice.ctx, practice:true};
  const d = defOf(U.cur); return {d, st:item(U.cur), ctx:{}, practice:false};
}
function speakerName(who, ctx){ return who === "system" ? "Monitoring" : P[who] ? P[who].first : (ctx.inlineNames && ctx.inlineNames[who]) || who; }
function speakerColor(who){ return P[who] ? P[who].color : who === "system" ? "sys" : "drill"; }

async function send(){
  const ta = $("#ta"); if (!ta || U.busy) return;
  const text = ta.value.trim(); if (!text) return;
  const {d, st, ctx, practice} = ctxNow();
  if (!SAMPLE){ U.banner = "Characters can't reply here. Open this page on claude.ai while signed in to play."; drawBanner(); return; }
  U.banner = null; drawBanner();
  st.msgs.push({who:"you", text}); st.draft = ""; st.status = "active";
  if (d.type === "incident") st.clock += 3;
  U.busy = true; U.stream = null; drawMsgs(); drawFoot();
  const key = U.cur;
  try{
    if (d.type === "coffee"){
      const raw = await askText(inesPrompt(st, false), t => { U.stream = clean(t, "Ines"); drawMsgs(); });
      const r = clean(raw, "Ines"); if (!r) throw {code:"empty"};
      st.msgs.push({who:"ines", text:r});
    } else if (isGroup(d)){
      const v = await askJSON(groupPrompt(d, st, ctx));
      const ms = (v && Array.isArray(v.messages) ? v.messages : []).filter(m => m && m.text && (d.group.includes(m.who) || (d.type === "incident" && m.who === "system"))).slice(0, 3);
      if (!ms.length) throw {code:"empty"};
      ms.forEach(m => st.msgs.push({who:m.who, text:String(m.text).trim()}));
      if (v.resolved) st.left = true;
    } else {
      const raw = await askText(charPrompt(d, st, ctx), t => { U.stream = clean(t, speakerName(d.who, ctx)); drawMsgs(); });
      const r = clean(raw, speakerName(d.who, ctx)); if (!r) throw {code:"empty"};
      st.msgs.push({who:d.who, text:r});
      if (/\[\[END\]\]/.test(raw)) st.left = true;
    }
  }catch(e){
    const last = st.msgs.pop(); st.draft = last ? last.text : text; if (d.type === "incident") st.clock -= 3;
    U.banner = aiErr(e, isGroup(d) ? null : d.who);
  }
  U.busy = false; U.stream = null;
  if (!practice) saveItem(key);
  if (U.view === "chat"){ drawMsgs(); drawBanner(); drawFoot(); }
}
function clean(t, first){
  return String(t || "").replace(/\[\[END\]\]/g, "").replace(new RegExp("^\\s*" + String(first).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ":\\s*", "i"), "").replace(/^"([\s\S]*)"$/, "$1").trim();
}

async function groupKickoff(){
  // first group turn when the channel opens with no messages (retro, fallout A) or after a decision post
  const {d, st, ctx, practice} = ctxNow();
  if (!SAMPLE){ U.banner = "Characters can't reply here. Open this page on claude.ai while signed in to play."; drawBanner(); return; }
  U.busy = true; drawMsgs(); drawFoot();
  try{
    const v = await askJSON(groupPrompt(d, st, ctx));
    const ms = (v && Array.isArray(v.messages) ? v.messages : []).filter(m => m && m.text && d.group.includes(m.who)).slice(0, 3);
    if (!ms.length) throw {code:"empty"};
    ms.forEach(m => st.msgs.push({who:m.who, text:String(m.text).trim()}));
  }catch(e){ U.banner = aiErr(e); }
  U.busy = false; if (!practice) saveItem(U.cur);
  if (U.view === "chat"){ drawMsgs(); drawBanner(); drawFoot(); }
}

async function startCoffee(){
  const st = item(U.cur);
  st.status = "active"; go("chat");
  if (st.msgs.length) return;
  if (!SAMPLE){ U.banner = "Ines can't reply here. Open this page on claude.ai while signed in to play."; drawBanner(); return; }
  U.busy = true; drawMsgs(); drawFoot();
  try{
    const raw = await askText(inesPrompt(st, true), t => { U.stream = clean(t, "Ines"); drawMsgs(); });
    st.msgs.push({who:"ines", text:clean(raw, "Ines")});
  }catch(e){ U.banner = aiErr(e, "ines"); }
  U.busy = false; U.stream = null; saveItem(U.cur);
  if (U.view === "chat"){ drawMsgs(); drawBanner(); drawFoot(); }
}

async function finishCoffee(carry){
  const id = U.cur, st = item(id), cid = S.cid;
  st.carry = carry; st.status = "reviewing"; st.err = null; render();
  try{
    const v = await askJSON(`You are Ines, a mentor, writing a private journal note after a coffee with a new tech lead.
${inesWeekData()}
COFFEE TRANSCRIPT:
${transcriptOf(st.msgs, {})}
The lead's chosen focus for next week: "${carry}"
Return ONLY JSON: {"takeaway":"1-2 sentences, warm and honest, addressed to the lead as 'you'","pattern":"one short sentence naming a pattern across their weeks, or empty string"}`);
    if (S.cid !== cid) return;   // campaign was reset or restored meanwhile
    S.journal.push({week:S.week, takeaway:(v && v.takeaway) || "", pattern:(v && v.pattern) || "", carry, courage:S.courage.slice(), rel:Object.fromEntries(teamIds().concat(["nina","ravi"]).filter(k => S.met[k]).map(k => [k, S.rel[k]]))});
    S.carry = carry; st.status = "done";
    if (S.week === 8) S.seasonDone = true;
    saveCampaign(); saveItem(id);
    if (U.view === "carry") go("home", {tab:"week"});
  }catch(e){ st.err = "Ines's note couldn't be saved. Try again."; st.status = "active"; saveItem(id); render(); }
}

function debriefErr(e){
  const c = e && e.code;
  try{ console.error("[debrief]", e); }catch(_){}
  if (c === "rate_limited") return "Your coach is busy or you've hit a usage limit. Wait a minute, then try again.";
  if (c === "not_granted" || c === "not_declared" || c === "capability_disabled") return "Claude access wasn't allowed for this page, so the coach can't review. Allow access (Permissions menu) and try again.";
  if (c === "session_expired") return "Your session expired. Sign in to claude.ai again, then try again.";
  if (c === "sampling_disabled") return "Claude isn't available for this account or organization.";
  if (c === "prompt_too_large") return "This conversation is too long to review in one go (prompt_too_large).";
  if (c === "invalid_json" || c === "bad") return "The coach's reply came back garbled (" + c + "). Try again; it usually works the second time.";
  if (c === "upstream_error") return "The connection to Claude dropped mid-review. Try again.";
  const detail = c || (e && (e.name || "") + (e && e.message ? ": " + String(e.message).slice(0, 140) : "")) || "unknown";
  return "Your coach couldn't finish the review [" + detail + "]. Try again.";
}
async function startDebrief(){
  const {d, st, ctx, practice} = ctxNow();
  const id = U.cur;
  st.status = "reviewing"; st.debrief = null; st.err = null; U.sheet = null;
  go("debrief");
  if (!practice) saveItem(id);
  const said = st.msgs.some(m => m.who === "you") || d.type === "hire";
  if (!said){
    st.debrief = normalizeDebrief({headline:"You ended it without saying anything.", relationships:(d.group || []).map(k => ({who:k, after:SCALE[Math.max(0, relIdx(practice ? (P[k] ? P[k].start : "Neutral") : S.rel[k]) - 1)], why:"They showed up and got nothing back."})),
      moment:null, strengths:[{title:"You showed up", detail:"Making room for it was the right instinct."},{title:"You can try again", detail:"Replay it from the start as practice."}],
      try_next:[{title:"Start with curiosity", detail:"Open with a genuine question, then follow up on the answer.", try_saying:"Before anything else, how's your week going?"}],
      missed_signal:"", inside:null, memories:[], skills:[], courage:""}, d);
    st.status = "done"; if (!practice){ applyDebrief(id, d, st); saveItem(id); } render(); return;
  }
  if (!SAMPLE){ st.err = "Your coach can't be reached here. Open this page on claude.ai while signed in."; render(); return; }
  try{
    const cid = S.cid;
    const v = await askJSON(coachPrompt(d, st, ctx));
    if (!practice && S.cid !== cid) return;   // campaign was reset or restored meanwhile
    st.debrief = normalizeDebrief(v, d);
    st.status = "done";
    if (!practice){ applyDebrief(id, d, st); saveItem(id); }
  }catch(e){
    st.err = debriefErr(e);
    if (!practice) saveItem(id);
  }
  if (U.view === "debrief") render();
}

