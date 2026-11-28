// What a hero spec may contain: the one list both the renderer (scripts/figurehead.mjs) and the
// checker (scripts/check.mjs) read. A new field or theme is added here only.
export const TOP_COMMON = ["kind", "style", "title", "headline", "subhead", "scene"];
export const TOP_FAN = ["source", "sources", "hub", "handled", "more", "deliverable", "aside"];
export const TOP_BEFORE_AFTER = ["before", "by", "after"];
export const THEMES = ["navy", "sea", "ochre", "plum"];
export const FIELDS = {
  source: ["label", "icon", "note"],
  sourceItem: ["label", "icon", "gives"],
  hub: ["label", "icon"],
  handledItem: ["label", "sub", "icon", "theme"],
  // "heading" is documented: the renderer reads `d.heading ?? d.label`; examples/tidy-inbox uses it.
  deliverable: ["label", "kind", "backing", "heading"],
  before: ["label", "problems"],
  problem: ["label", "at"],
  by: ["label", "icon", "with"],
  after: ["label", "parts", "backing"],
  part: ["label", "at"],
};
