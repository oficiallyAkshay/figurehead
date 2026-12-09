// What a hero spec may contain, and the one function that judges a spec's shape against it.
// The checker (scripts/check.mjs) reports every finding of checkSpecShape; the renderer
// (scripts/figurehead.mjs) throws its first fail. A new field, theme, style or shape rule is added here only.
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

export const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);

// ---------------------------------------------------------------------------
// spec/shape — required fields per kind, unknown fields, counts, enums
// ---------------------------------------------------------------------------

const KIND_VALUES = ["fan", "before-after"];
const STYLE_VALUES = ["flat", "chart", "window"];
const DELIVERABLE_KIND_VALUES = ["document", "table"];

export function checkSpecShape(spec) {
  const findings = [];
  const fail = (message, repair) => findings.push({ id: "spec/shape", level: "fail", message, repair });
  const warn = (message, repair) => findings.push({ id: "spec/shape", level: "warn", message, repair });

  if (!isPlainObject(spec)) {
    fail("The spec is not a JSON object.", "Write the spec as a single JSON object.");
    return findings;
  }

  // "kind" defaults to "fan" when absent (the contract and the seed renderer
  // agree on this default), so a missing "kind" is not itself a fail; an
  // invalid, present "kind" still is.
  if (spec.kind !== undefined && !KIND_VALUES.includes(spec.kind)) {
    fail(`"kind" is "${spec.kind}", not one of ${KIND_VALUES.join(", ")}.`, `Set "kind" to one of ${KIND_VALUES.join(", ")}.`);
  }

  if (typeof spec.title !== "string" || !spec.title.trim()) {
    fail('The spec has no non-empty "title" string.', 'Add a "title" string; it becomes the SVG title and alt text.');
  }

  if (spec.style !== undefined && !STYLE_VALUES.includes(spec.style)) {
    fail(`"style" is "${spec.style}", not one of ${STYLE_VALUES.join(", ")}.`, `Set "style" to one of ${STYLE_VALUES.join(", ")}, or remove it to default to "flat".`);
  }

  // The owner's rule: a style is chosen for every hero. "flat" exists only so
  // readmerlin's two goldens do not move, so an absent "style" (which
  // defaults to flat) is worth flagging, but only as a warn — it does not
  // block the hero from being valid.
  if (spec.style === undefined) {
    warn(
      "No style chosen; the renderer will draw flat, which exists only for readmerlin's goldens.",
      'Set "style": "chart", or the style whose world fits this product.'
    );
  }

  for (const key of ["headline", "subhead", "aside"]) {
    if (spec[key] !== undefined && typeof spec[key] !== "string") {
      fail(`"${key}" is present but is not a string.`, `Make "${key}" a string, or remove it.`);
    }
  }

  // When kind itself is missing or invalid, fall back to fan's field set: fan is the
  // default shape the renderer draws when kind is absent.
  const kindFields = spec.kind === "before-after" ? TOP_BEFORE_AFTER : TOP_FAN;
  const allowedTop = new Set([...TOP_COMMON, ...kindFields]);
  for (const key of Object.keys(spec)) {
    if (!allowedTop.has(key)) {
      fail(`"${key}" is not a known field for a "${spec.kind ?? "fan"}" spec.`, `Remove "${key}", or fix "kind" if this field belongs to the other shape.`);
    }
  }

  const checkItem = (obj, where, allowed, required) => {
    if (!isPlainObject(obj)) {
      fail(`${where} is not an object.`, `Make ${where} an object with ${allowed.join(", ")}.`);
      return;
    }
    for (const key of Object.keys(obj)) {
      if (!allowed.includes(key)) fail(`${where} has an unknown field "${key}".`, `Remove "${key}" from ${where}.`);
    }
    for (const req of required) {
      const v = obj[req];
      if (v === undefined || (typeof v === "string" && !v.trim())) {
        fail(`${where} is missing "${req}".`, `Add a "${req}" to ${where}.`);
      }
    }
  };

  // Two before.problems items, or two after.parts items, that share the same
  // "at" would draw one on top of the other (both are positioned by "at" on
  // the before/after sheet), so it's a fail naming the shared value.
  const checkSharedAt = (items, where) => {
    // Invariant: both call sites below only reach checkSharedAt from inside the "else" of an
    // "!Array.isArray(...) || !....length" check on the very same value, so items is always a
    // real, non-empty array by the time it gets here. Kept as defense-in-depth against a future
    // call site that forgets that guard.
    /* node:coverage disable */
    if (!Array.isArray(items)) return;
    /* node:coverage enable */
    const byAt = new Map();
    items.forEach((item, i) => {
      if (!isPlainObject(item) || item.at === undefined) return;
      if (!byAt.has(item.at)) byAt.set(item.at, []);
      byAt.get(item.at).push(item.label ?? `${where}[${i}]`);
    });
    for (const [at, itemLabels] of byAt) {
      if (itemLabels.length > 1) {
        fail(`Two "${where}" items share the same "at" value "${at}": ${itemLabels.join(", ")}.`, `Give each "${where}" item its own "at".`);
      }
    }
  };

  if (spec.kind === "before-after") {
    if (spec.before === undefined) {
      fail('A before-after spec needs "before".', 'Add a "before" object with "label" and "problems".');
    } else {
      checkItem(spec.before, '"before"', FIELDS.before, ["label", "problems"]);
      if (isPlainObject(spec.before) && spec.before.problems !== undefined) {
        if (!Array.isArray(spec.before.problems) || !spec.before.problems.length) {
          fail('"before.problems" must be a non-empty array.', 'Give "before.problems" at least one item.');
        } else {
          spec.before.problems.forEach((p, i) => checkItem(p, `"before.problems[${i}]"`, FIELDS.problem, ["label", "at"]));
          checkSharedAt(spec.before.problems, "before.problems");
        }
      }
    }
    if (spec.by === undefined) {
      fail('A before-after spec needs "by".', 'Add a "by" object with "label" and "icon".');
    } else {
      checkItem(spec.by, '"by"', FIELDS.by, ["label", "icon"]);
    }
    if (spec.after === undefined) {
      fail('A before-after spec needs "after".', 'Add an "after" object with "label" and "parts".');
    } else {
      checkItem(spec.after, '"after"', FIELDS.after, ["label", "parts"]);
      if (isPlainObject(spec.after) && spec.after.parts !== undefined) {
        if (!Array.isArray(spec.after.parts) || !spec.after.parts.length) {
          fail('"after.parts" must be a non-empty array.', 'Give "after.parts" at least one item.');
        } else {
          spec.after.parts.forEach((p, i) => checkItem(p, `"after.parts[${i}]"`, FIELDS.part, ["label", "at"]));
          checkSharedAt(spec.after.parts, "after.parts");
        }
      }
    }
  } else {
    // fan, or an invalid/missing kind — validated as fan so a broken kind still gets useful findings.
    if (spec.source === undefined && spec.sources === undefined) {
      fail('A fan spec needs "source" (the one thing the reader does) or "sources".', 'Add a "source" object or a "sources" array.');
    }
    if (spec.source !== undefined) checkItem(spec.source, '"source"', FIELDS.source, ["label", "icon"]);
    if (spec.sources !== undefined) {
      if (!Array.isArray(spec.sources) || spec.sources.length < 1 || spec.sources.length > 3) {
        fail('"sources" must be an array of one to three items.', 'Give "sources" between one and three items.');
      } else {
        spec.sources.forEach((s, i) => checkItem(s, `"sources[${i}]"`, FIELDS.sourceItem, ["label", "icon"]));
      }
    }

    if (spec.handled === undefined) {
      fail('A fan spec needs "handled".', 'Add a "handled" array of three to nine items.');
    } else if (!Array.isArray(spec.handled)) {
      fail('"handled" must be an array of three to nine items.', 'Give "handled" between three and nine items.');
    } else {
      if (spec.handled.length < 3 || spec.handled.length > 9) {
        fail('"handled" must be an array of three to nine items.', 'Give "handled" between three and nine items.');
      }
      // Item shape is still worth checking even when the count itself is out of range.
      spec.handled.forEach((h, i) => {
        checkItem(h, `"handled[${i}]"`, FIELDS.handledItem, ["label", "icon"]);
        if (isPlainObject(h) && h.theme !== undefined && !THEMES.includes(h.theme)) {
          fail(`"handled[${i}].theme" is "${h.theme}", not one of ${THEMES.join(", ")}.`, `Set the theme to one of ${THEMES.join(", ")}, or remove it to cycle a default.`);
        }
      });
    }

    if (spec.hub !== undefined) checkItem(spec.hub, '"hub"', FIELDS.hub, ["label", "icon"]);
    if (spec.more !== undefined && typeof spec.more !== "boolean") {
      fail('"more" must be a boolean.', 'Set "more" to true or false, or remove it.');
    }
    if (spec.deliverable !== undefined) {
      checkItem(spec.deliverable, '"deliverable"', FIELDS.deliverable, ["label", "kind"]);
      if (isPlainObject(spec.deliverable) && spec.deliverable.kind !== undefined && !DELIVERABLE_KIND_VALUES.includes(spec.deliverable.kind)) {
        fail(`"deliverable.kind" is "${spec.deliverable.kind}", not one of ${DELIVERABLE_KIND_VALUES.join(", ")}.`, `Set "deliverable.kind" to one of ${DELIVERABLE_KIND_VALUES.join(", ")}.`);
      }
    }

    // Chart draws exactly one source button and a hub; it has no layout for
    // more than one source or for a deliverable (window and flat draw one),
    // and no layout at all without a hub. Flat is unaffected.
    if (spec.style === "chart") {
      const CHART_NOTE = 'chart draws one source and a hub; use "source" and "hub", or style flat';
      if (spec.sources !== undefined) {
        fail(`"sources" is not allowed when "style" is "chart": ${CHART_NOTE}.`, 'Replace "sources" with a single "source" object, or remove "style" to keep flat.');
      }
      if (spec.deliverable !== undefined) {
        fail('"deliverable" is not allowed when "style" is "chart": only the window and flat styles draw a deliverable.', 'Set "style" to "window" (or "flat") to draw it, or remove "deliverable".');
      }
      if (spec.hub === undefined) {
        fail(`A chart spec needs "hub": ${CHART_NOTE}.`, 'Add a "hub" object with "label" and "icon".');
      }
    }

    // Window draws exactly two app-surface windows and a packet dropping
    // into a deliverable tray; it has no layout for a single source, no
    // handwritten aside, and no per-item accent theme, and it needs both a
    // hub and a deliverable to draw the packet and the tray. Flat and chart
    // are unaffected.
    if (spec.style === "window") {
      const WINDOW_NOTE = "window draws two app surfaces and a packet; use sources, hub and deliverable";
      if (!Array.isArray(spec.sources) || spec.sources.length !== 2) {
        fail(`"sources" must have exactly two entries when "style" is "window": ${WINDOW_NOTE}.`, 'Give "sources" exactly two items, one per app surface.');
      }
      if (spec.hub === undefined) {
        fail(`A window spec needs "hub": ${WINDOW_NOTE}.`, 'Add a "hub" object with "label" and "icon".');
      }
      if (spec.deliverable === undefined) {
        fail(`A window spec needs "deliverable": ${WINDOW_NOTE}.`, 'Add a "deliverable" object with "label" and "kind".');
      }
      if (spec.source !== undefined) {
        fail(`"source" is not allowed when "style" is "window": ${WINDOW_NOTE}.`, 'Replace "source" with "sources" (exactly two items), or remove "style" to keep flat.');
      }
      if (spec.aside !== undefined) {
        fail(`"aside" is not allowed when "style" is "window": ${WINDOW_NOTE}.`, 'Remove "aside", or remove "style" to keep flat.');
      }
      if (Array.isArray(spec.handled)) {
        spec.handled.forEach((h, i) => {
          if (isPlainObject(h) && h.theme !== undefined) {
            fail(`"handled[${i}].theme" is not allowed when "style" is "window": ${WINDOW_NOTE}.`, `Remove "theme" from "handled[${i}]", or remove "style" to keep flat.`);
          }
        });
      }
    }
  }

  return findings;
}
