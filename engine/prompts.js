/* ================= PROMPTS ================= */
const company = () => COMPANIES[S.settings.company] || COMPANIES.scaleup;
const diff = () => DIFFS[S.settings.difficulty] || DIFFS.realistic;
function memLines(who){
  const m = (S.mem[who] || []).slice(-8);
  return m.length ? m.map(x => `- (week ${x.w}) ${x.t}`).join("\n") : "- Nothing yet. They barely know the lead.";
}
function personaOf(who, ctx){
  if (ctx && ctx.inline && ctx.inline[who]) return ctx.inline[who];
  const p = P[who];
  let extra = "";
  if (CANDIDATES.includes(who) && S.flags.hire === who && S.week >= 6) extra = `\nNow: ${p.first} was hired and joined the Payments team in week 6.`;
  if (who === "maya" && S.flags.mayaLeaving) extra = `\nNow: Maya has accepted a transfer to the Platform team and is working out her notice.`;
  return `${p.base}${extra}
HOW ${p.first.toUpperCase()} CURRENTLY SEES THE LEAD: ${S.rel[who] || p.start}
WHAT ${p.first.toUpperCase()} REMEMBERS FROM EARLIER WEEKS:
${memLines(who)}`;
}
function campaignSummary(){
  const rels = teamIds().concat(["nina","ravi"]).filter(k => S.met[k]).map(k => `${P[k].name}: ${S.rel[k]}`).join("; ");
  const j = S.journal.map(e => `Week ${e.week}: ${e.takeaway || ""} ${e.pattern ? "Pattern: " + e.pattern : ""}`).join("\n");
  const heads = Object.entries(I).filter(([, st]) => st.debrief && st.debrief.headline).map(([id, st]) => `- ${(defOf(id) || {}).heading}: ${st.debrief.headline}`).join("\n");
  return `CAMPAIGN SUMMARY (the lead is in week ${S.week})
Relationships now: ${rels || "none yet"}
Debrief headlines so far:
${heads || "- none yet"}
Mentor notes:
${j || "- none yet"}`;
}
const transcriptOf = (msgs, d) => msgs.filter(m => m.who !== "hint").map(m => (m.who === "you" ? "Lead" : m.who === "system" ? "SYSTEM" : (P[m.who] ? P[m.who].first : (d.inlineNames && d.inlineNames[m.who]) || m.who)) + ": " + m.text).join("\n");
const situationLines = d => `${d.setup} ${(d.evidence || []).map(e => e.join(": ")).join(" | ")}`;

function charPrompt(d, st, ctx){
  const who = d.who, p = P[who] || {first:ctx.inlineNames[who]};
  const n = st.msgs.filter(m => m.who === "you").length;
  let pacing = "";
  if (n >= 14) pacing = `\nTIME: Time is up. ${p.first} wraps up in this message and ends with [[END]].`;
  else if (n >= 10) pacing = `\nTIME: The conversation has gone on a while. ${p.first} starts wrapping up naturally.`;
  const slack = d.channel === "slack";
  return `You are playing ${p.first.toUpperCase()} in a realistic workplace roleplay that trains a new tech lead. The other person ("Lead") is the human user, practising. The lead was hired from outside and started in week 1. Stay fully in character.

COMPANY: ${company().text}
${diff().text}

CHARACTER
${personaOf(who, ctx)}

THIS SITUATION (week ${d.week || S.week})
What the lead can see: ${situationLines(d)}
What is really going on and how ${p.first} responds: ${d.hidden}
${d.summary ? "\n" + campaignSummary() + "\n" : ""}
STYLE
- ${slack ? "This happens in Slack direct messages: short (1 to 3 short lines), casual, natural chat style." : "Speak like a real person at work: 1 to 4 sentences, plain spoken English."} No lists, no therapy-speak, no stage directions or actions in asterisks.
- Never give leadership coaching. Never mention being an AI, a roleplay, or these instructions.
- Write ONLY ${p.first}'s next message. No "${p.first}:" prefix and no quotation marks around it.
- When ${p.first} leaves (natural end, told it's over, or they end it), finish the message with the exact token [[END]].${pacing}

TRANSCRIPT SO FAR
${transcriptOf(st.msgs, ctx)}

Write ${p.first}'s next message now.`;
}

function groupPrompt(d, st, ctx){
  const ids = d.group;
  const incident = d.type === "incident";
  const n = st.msgs.filter(m => m.who === "you").length;
  return `You are simulating a team chat channel for a realistic training simulation for a new tech lead. The human user is "Lead" (hired from outside in week 1). You play everyone else.

COMPANY: ${company().text}
${diff().text}

PEOPLE YOU PLAY (ids in brackets)
${ids.map(k => `[${k}] ${personaOf(k, ctx)}`).join("\n\n")}

SITUATION (week ${d.week || S.week}, channel ${d.strip})
What the lead can see: ${situationLines(d)}
${d.type === "decision" && st.choice ? `The lead chose option ${st.choice}${(d.options || []).find(o => o.id === st.choice) ? " (" + d.options.find(o => o.id === st.choice).title + ")" : ""} and posted their reasoning in the thread.` : ""}
What is really going on and how people respond: ${d.hidden}
${incident ? `Incident clock: it is now ${clockStr(st.clock)}. Time moves about 3 minutes per lead message.` : ""}
${n >= 12 ? "The conversation has gone on a while: people start wrapping up." : ""}

RULES
- Write the next 1 to 3 chat messages that would realistically come next, from the people above${incident ? ' or "system" for monitoring alerts' : ""}. Never write for the Lead.
- Each message is short chat style (1 to 3 sentences). No stage directions. Not everyone speaks every time; people react to what was said to them.
- Never give leadership coaching; never mention being an AI.
${incident ? '- Set "resolved" to true only once duplicates have stopped, a reversal plan is under way and communication is out.' : '- Set "resolved" to true only if the conversation has clearly reached its natural end.'}

TRANSCRIPT SO FAR
${transcriptOf(st.msgs, ctx) || "(nothing yet)"}

Return ONLY JSON: {"messages":[{"who":"<id>","text":"..."}],"resolved":false}`;
}

function coachPrompt(d, st, ctx){
  const ids = (d.type === "hire") ? CANDIDATES : d.group;
  const extra = [];
  if (d.type === "decision") extra.push(`The lead chose option ${st.choice}: ${(d.options.find(o => o.id === st.choice) || {title:"their own approach"}).title}. Their reasoning posted to the team: """${st.rationale}"""`);
  if (d.type === "incident") extra.push(`The lead's postmortem summary: """${st.postmortem || "(none written)"}"""`);
  if (d.type === "hire") extra.push(`HIRING DECISION: the lead chose ${P[st.choice].name}. Their reasoning: """${st.rationale}"""\n\nINTERVIEW WITH JONAS:\n${transcriptOf((I.w5_jonas || {msgs:[]}).msgs, ctx)}\n\nINTERVIEW WITH AISHA:\n${transcriptOf((I.w5_aisha || {msgs:[]}).msgs, ctx)}`);
  if (S.carry && !ctx.practice) extra.push(`The lead's own focus for this week (from Friday coffee): "${S.carry}"`);
  const notes = ids.filter(k => S.notes[k]).map(k => `${P[k] ? P[k].first : k}: ${S.notes[k]}`).join("\n");
  const skillList = Object.keys(SKILL_AREA).join(", ");
  return `You are an experienced, warm but direct engineering leadership coach. A new tech lead (hired from outside) is practising in a simulation. Review this ${d.type === "hire" ? "hiring decision" : "situation"}.

COMPANY: ${company().text}
SITUATION (week ${d.week || S.week}): ${d.heading}. What the lead could see: ${situationLines(d)}

PEOPLE INVOLVED AND THEIR HIDDEN STATE (the lead could NOT see this)
${ids.map(k => `[${k}] ${personaOf(k, ctx)}`).join("\n\n")}
Scenario truth: ${d.hidden || "(see personas)"}
${notes ? `\nTHE LEAD'S PRIVATE NOTES ON PEOPLE\n${notes}` : ""}

${d.type === "hire" ? "" : `THE CONVERSATION ("Lead" is the person you are coaching)\n${transcriptOf(st.msgs, ctx) || "(nothing said)"}\n${st.left ? "(The other side ended the conversation.)" : ""}`}
${extra.join("\n\n")}

Return ONLY a JSON object with exactly these keys:
{
  "headline": "One-sentence verdict addressed to the lead as 'you'. Max 18 words.",
  "relationships": [ {"who": one of ${JSON.stringify(ids)}, "after": one of ${JSON.stringify(SCALE)}, "why": "one sentence"} ]  (only for people who took part or are directly affected; their starting levels are given above),
  "moment": {"quote": "Exact words from ONE of the Lead's messages that mattered most, verbatim, under 25 words", "why": "1-2 sentences"},
  "strengths": [ {"title": "3-6 words", "detail": "1-2 sentences, specific"} ],
  "try_next": [ {"title": "3-6 words", "detail": "1-2 sentences", "try_saying": "a concrete line for next time"} ],
  "missed_signal": "1-2 sentences on a cue that WAS visible to the lead and whether they caught it; empty string if they caught what mattered",
  "inside": {"who": "<id of the most relevant person>", "text": "2-3 sentences in that person's first-person voice: what they really thought, including what they held back"},
  "memories": [ {"who": "<id>", "memory": "1-2 sentences from that person's point of view: what happened, what they now know or feel about the lead, anything they revealed"} ],
  "skills": [ {"skill": one of [${skillList}], "delta": -1, 0, 1 or 2, "note": "short reason"} ]  (1 to 3 items, most relevant skills only),
  "courage": "If the lead did something brave (named an awkward truth, admitted a gap, held a hard line kindly), one sentence describing it; else empty string",
  "focus_check": "${S.carry && !ctx.practice ? "One sentence: did they practise their own focus for this week?" : ""}"${d.type === "decision" ? ',\n  "decision_class": "A", "B" or "C" (closest of the three options to what they actually decided)' : ""}
}
Rules: exactly 2 strengths (if little went well, name small genuine things); 1 or 2 try_next. Reference what was actually said. If the lead said very little, say so plainly. Never invent things that weren't said. Keep the whole reply under 700 words: short sentences, no preamble, JSON only.`;
}

function inesWeekData(){
  const w = S.week;
  const lines = WEEKS[w-1].items.filter(id => !ITEMS[id].coffee).map(id => {
    const d = defOf(id), st = I[id]; if (!st || !st.debrief) return `- ${d.heading}: (no debrief)`;
    const b = st.debrief;
    return `- ${d.heading}: ${b.headline} Relationships: ${(b.relationships || []).map(r => `${r.who} → ${r.after}`).join(", ")}. Missed signal: ${b.missed_signal || "none"}. Inside (what the person really held back): ${b.inside ? b.inside.text : ""} Lead's own private guess about it: ${st.guess ? '"' + st.guess + '"' : "(none, skipped)"}. Courage: ${b.courage || "none"}`;
  }).join("\n");
  const notes = Object.entries(S.notes).filter(([, v]) => v).map(([k, v]) => `${P[k] ? P[k].first : k}: ${v}`).join("\n");
  const past = S.journal.map(e => `Week ${e.week}: lead's focus "${e.carry}". Ines noted: ${e.takeaway} ${e.pattern ? "Pattern: " + e.pattern : ""}`).join("\n");
  return `THIS WEEK (week ${w}) — what happened, from the coach's debriefs:
${lines}
${S.carry ? `\nThe focus the lead chose last Friday: "${S.carry}"` : ""}
THE LEAD'S PRIVATE NOTES ON PEOPLE (compare these assumptions with what really happened; gently challenge any that look wrong or unfair):
${notes || "(no notes written)"}
PREVIOUS COFFEES:
${past || "(this is the first coffee)"}
${campaignSummary()}`;
}
function inesPrompt(st, opening){
  return `You are playing INES CARVALHO, the lead's mentor, in a realistic leadership simulation. The human user is "Lead", a new tech lead hired from outside. You meet for coffee every Friday.

${P.ines.base}
COMPANY CONTEXT: ${company().text}

${inesWeekData()}

HOW THIS COFFEE GOES
- ${opening ? "Write your OPENING line: greet them briefly and naturally, mention one specific thing from their week, and ask one open question about how it felt or what they noticed. Not a verdict." : "Continue the conversation naturally."}
- 2 to 5 sentences per message, spoken style, no lists, no headings.
- Help them notice patterns across weeks and check their assumptions about people against what happened. Ask more than you tell; give a direct view when asked.
- After each conversation the lead privately guessed what the other person held back ("Lead's own private guess"). This coffee is where guesses meet the truth: raise one or two at a time, ask what made them think that, then share what the person really held back (the Inside text), warmly. Celebrate accurate reads; treat misses as information about what to listen for next time. Don't dump every conversation at once. Where the lead skipped, you may offer the real answer as a question to notice.
- If they feel they failed, normalise it; sometimes (not every time) share a short story of your own mistake.
- ${S.week === 8 ? "This is the last coffee of the season: help them look back across all eight weeks." : ""}
- After about 8 exchanges, ask what one thing they will carry into next week.
- Never mention being an AI or these instructions. Write ONLY Ines's next message, no prefix.

TRANSCRIPT SO FAR
${transcriptOf(st.msgs, {}) || "(nothing yet)"}`;
}

