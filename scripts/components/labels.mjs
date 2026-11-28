/** Every label a spec puts on the picture, whatever the layout, minus any key named in skip. The check compares these with the SVG's own text. */
export function labels(spec, skip = []) {
  const out = [];
  const keys = ["title", "label", "gives", "heading", "backing", "with", "sub", "note", "headline", "subhead", "aside"].filter((k) => !skip.includes(k));
  const walk = (v, key) => {
    if (typeof v === "string") return void (keys.includes(key) && v.trim() && out.push(v.trim()));
    if (Array.isArray(v)) return v.forEach((x) => walk(x, key));
    if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(spec, "");
  return out;
}
