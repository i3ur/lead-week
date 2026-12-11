/* ================= RESOLVE ITEMS ================= */
function hireId(){ return S.flags.hire || null; }
function teamIds(){
  const ids = ["dev","sam","maya"];
  if (S.week >= 3) ids.push("priya");
  if (S.week >= 6 && hireId()) ids.push(hireId());
  return ids;
}
function defOf(id){
  const base = ITEMS[id]; if (!base) return null;
  const d = Object.assign({id}, base);
  if (id === "w6_newhire"){
    const h = hireId() || "aisha", t = HIRE_TXT[h];
    d.who = h;
    ["title","heading"].forEach(k => d[k] = d[k].replace("$hireName", P[h].name).replace("$hireFirst", P[h].first));
    d.opening = t.opening; d.hidden = t.hidden;
  }
  if (id === "w7_fallout"){
    const f = FALLOUT[S.flags.decision] || FALLOUT.C;
    Object.assign(d, f, {type:f.type});
    if (f.type === "group") d.channel = "group";
  }
  if (id === "w7_maya"){
    const v = MAYA7[S.flags.mayaVariant || (relIdx(S.rel.maya) >= 3 ? "stay" : "leave")];
    Object.assign(d, {title:v.title, teaser:v.teaser, heading:v.heading, evidence:v.evidence, setup:v.setup, opening:v.opening, hidden:v.hidden});
  }
  if (id === "w7_priya"){
    const hf = hireId() ? P[hireId()].first : "the new hire";
    d.evidence = d.evidence.map(([k, v]) => [k.replace("$hireFirst", hf), v]);
  }
  if (id === "w8_retro") d.group = teamIds();
  if (!d.group && d.who) d.group = [d.who];
  return d;
}
const isGroup = d => d.type === "group" || d.type === "decision" || d.type === "incident";

