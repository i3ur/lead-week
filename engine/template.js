/* ================= TEMPLATES ================= */
// Prompt wording lives in content/prompts/*.md. A template can use:
//   {{name}}             the value of name
//   {{name|fallback}}    the value, or the fallback text when it is empty
//   {{#name}}…{{/name}}  the text only when name is set (not empty, not false)
//   {{^name}}…{{/name}}  the text only when name is not set
// Using a name the engine doesn't fill is an error, so typos show up in the build.
function fillTemplate(name, vals){
  const t = CONTENT.prompts[name];
  if (typeof t !== "string") throw new Error(`No prompt template "${name}"`);
  const need = k => { if (!(k in vals)) throw new Error(`Prompt "${name}" uses {{${k}}}, which the engine doesn't fill`); return vals[k]; };
  const sections = s => s.replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, op, k, body) => (op === "#") === !!need(k) ? sections(body) : "");
  return sections(t).replace(/\{\{(\w+)(?:\|([^}]*))?\}\}/g, (_, k, fb) => {
    const v = need(k);
    return v === "" || v === null || v === undefined || v === false ? (fb || "") : String(v);
  });
}
