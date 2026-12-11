/* ================= AI ================= */
function aiErr(e, who){
  const n = who ? (P[who] ? P[who].first : who) : "Claude";
  if (e && e.code === "rate_limited") return `${n} got pulled into a meeting. Give it a minute, then try again.`;
  if (e && e.code === "not_granted") return `Claude access wasn't allowed, so ${n} can't reply. Allow access and try again.`;
  return `${n} got pulled into a meeting. Try again.`;
}
async function askText(prompt, onText){
  if (!SAMPLE) throw {code:"no_claude"};
  const r = await SAMPLE(prompt, {cache:false, onText: onText ? ({text}) => { if (text && !/^Thinking/i.test(text)) onText(text); } : undefined});
  return (r && r.text) || "";
}
async function askJSON(prompt){
  if (!SAMPLE) throw {code:"no_claude"};
  if (typeof SAMPLE.json === "function") return await SAMPLE.json(prompt, {cache:false});
  const r = await SAMPLE(prompt, {cache:false});
  return JSON.parse(String(r.text).replace(/^```(json)?/,"").replace(/```\s*$/,"").trim());
}

