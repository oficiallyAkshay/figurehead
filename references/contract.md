# Contract

## What figurehead is

Frozen: fixes only for the heroes it already draws; a new README uses a screenshot of its site, readmerlin's screenshot hero. An agent skill. Not a package. Installed with `npx skills add oficiallyAkshay/figurehead`, which copies this folder. Its scripts run with `node` from wherever the folder landed and need nothing installed. There is no npm publish, no `bin`, no Action.

## Layout

| Path | What it is |
| --- | --- |
| `SKILL.md` | The skill: step A writes the concept statement, step B picks the shape and renders |
| `references/concept.md` | How to write a concept statement: outcome, three to five parts, one deeper layer; the litmus test |
| `references/shape.md` | The three questions that map a statement to a shape; the wording rules for cards |
| `references/style.md` | The three styles, when each applies, the palette, what "handmade not craftbook" means |
| `references/icons.md` | The published icon list, generated from `scripts/icons.mjs` by a test that fails when they differ |
| `scripts/figurehead.mjs` | The CLI and the `render(spec)` export. Seeded from readmerlin's `hero-svg.mjs`; that history is kept |
| `scripts/icons.mjs` | The icon subset, one entry per name |
| `scripts/check.mjs` | The `check(spec, svg, options)` export and the check rules |
| `scripts/spec-fields.mjs` | The spec's allowed fields, themes and styles, and `checkSpecShape`: `check` reports its findings, `render` throws its first fail |
| `scripts/components/rooms.mjs` | `ROOMS`: the room the drawing gives each measured label; `text/fits` reads it |
| `scripts/widths.mjs` | Measured character advances for the faces and sizes the renderer uses |
| `test/render.test.mjs` | Goldens rebuild byte for byte; unknown icon refused; determinism |
| `test/check.test.mjs` | Every rule has a passing and a failing fixture |
| `examples/<name>/` | Goldens, see below |
| `.github/`, `README.md`, `package.json`, this file | CI, the package manifest, the readme and this contract |

## The spec

One JSON file beside the SVG, named `<name>.hero.json`. `readmerlin check` already accepts that name. Fields:

```
kind        "fan" | "before-after"            default "fan" when absent
style       "chart" | "window" | "flat"       chosen for every hero; the skill picks a world and never leaves it absent. "flat" exists so readmerlin's goldens do not move; the renderer still treats an absent style as flat, and check warns on it
title       string                            required; becomes the SVG title and alt text
headline    string                            optional; chart draws it as the editorial line, brand word in brand colour
subhead     string                            optional; chart draws it under the headline

fan:
  source    { label, icon, note? }            the one thing the reader does; or
  sources   [ { label, icon, gives } ]        one to three, flat style, kept for readmerlin's goldens
  hub       { label, icon }                   the product's own mark; chart draws a coiled rope ring around it
  handled   [ { label, sub?, icon, theme? } ] three to nine; theme in navy | sea | ochre | plum, cycled when absent
  more      boolean                           adds the dashed "and more" card
  deliverable { label, kind, heading?, backing }   flat and window styles; kind in document | table; heading is the word on the page
  aside     string                            chart style: the one handwritten line

before-after:
  before    { label, problems: [ { label, at } ] }
  by        { label, icon, with }
  after     { label, parts: [ { label, at } ], backing }

scene       object                            documentation only in v1; the renderer ignores it
```

A spec that breaks a shape rule (an unknown field, a missing field, a count, a style's own fields) is a render error. Unknown icon names are an error naming the known list. Anything else the brief's wording rules say about labels is a check, not a render error.

## The styles

`references/style.md` describes them and holds the palettes. What the contract fixes: **flat** is exactly what the seed renders, and its output for the two readmerlin goldens must not change by a byte; **chart** reproduces `examples/pierless/reference.svg`, takes one `source` and a `hub`, refuses `sources` and `deliverable`, and is the only style that draws `source.note` and `aside`; **window** reproduces `examples/receipts/reference.svg`, an automation between two app surfaces, takes exactly two `sources` (an inbox, then a calendar), a `hub` and a `deliverable`, and refuses `source`, `aside` and item `theme`.

## Goldens

`examples/<name>/<name>.hero.json` is rendered to `examples/<name>/<name>.svg` and a test fails when the bytes differ.

| Example | Spec | Status of the SVG |
| --- | --- | --- |
| `readmerlin` | from readmerlin, unchanged | byte golden from day one; the seed already reproduces it |
| `tidy-inbox` | from readmerlin, unchanged | byte golden from day one; the receipts hero, two sources fanning to one document |
| `pierless` | the spec pierless already has | the renderer's own output in `chart` style, committed once the owner accepts it in chat; `reference.svg` is hand-made and never a byte golden |
| `receipts` | the tidy-inbox spec with `window`, a headline and a subhead | the renderer's own output in `window` style; `reference.svg` is hand-made, accepted by the owner, never a byte golden |

## The CLI

```
node scripts/figurehead.mjs render <spec.hero.json> [--out <file.svg>]     SVG to stdout or the file
node scripts/figurehead.mjs check <spec.hero.json> <file.svg> [--repo <dir>]  runs every check, exit 1 on a fail
node scripts/figurehead.mjs goldens                                          re-renders every example in place
```

Determinism: same spec, same bytes. Fixed filter seeds, no dates, no randomness, no environment reads.

## The checks

Each has an id, a level (fail or warn), a message and a repair line, printed one per line as `id<TAB>level<TAB>message<TAB>repair`.

| Id | Fails when |
| --- | --- |
| `spec/shape` | a required field is missing, a field is unknown, or a count is out of range |
| `icons/known` | an icon name is not in the subset |
| `icons/distinct` | two handled items share an icon |
| `text/fits` | a label's measured width, plus ten percent, exceeds the room its card gives it; only the label kinds `scripts/check.mjs` handles are measured |
| `spec/agrees` | a label in the spec does not appear as text in the SVG |
| `register/reader-nouns` | with `--repo`, a label equals a path, module, export or function name in that repo |
| `curves/no-hook` | a fan curve's control x is not strictly between its two endpoints |
| `geometry/inside` | a rect, circle or measured text box leaves the viewBox; `<path>` geometry is not checked |
| `xml/valid` | the SVG is not well formed, or lacks a title, `role="img"` and `aria-labelledby` |

`text/fits` reads `scripts/widths.mjs`, a module whose default export is the data, so a bundler can put it into one file with the check. That file holds, for each face the renderer uses (sans, serif, hand) and each size, the advance of every printable ASCII character, measured once in a browser and committed, with the measurement method written in its own `method` field.

