// The room, in pixels, that the renderer's drawing gives each measured label, and the measured face
// (a key of scripts/widths.mjs) it is drawn in. The renderer owns these sizes; scripts/check.mjs's
// text/fits reads them from here and holds none of its own. A card or canvas that changes size
// changes its row here. Kept out of scripts/figurehead.mjs so the bundled checker does not carry
// the renderer's command line.
export const ROOMS = {
  chart: {
    // The 820px canvas less its 40px margin on each side.
    headline: { face: "serif-700-27", room: 740, where: "the chart headline" },
    subhead: { face: "serif-italic-16", room: 740, where: "the chart subhead" },
    handledLabel: { face: "serif-700-19", room: 220, where: "a handled title" },
    handledSub: { face: "serif-italic-13.5", room: 220, where: "a handled sub" },
  },
  window: {
    headline: { face: "sans-700-25", room: 820, where: "the window headline" },
    // An inbox row's label sits between the icon column (x 90) and the subject bar (x 150).
    handledLabel: { face: "sans-600-14", room: 60, where: "a window inbox row label" },
  },
  flat: {
    handledLabel: { face: "sans-600-17", room: 152, where: "a handled title" },
  },
  beforeAfter: {
    problem: { face: "sans-600-15", room: 180, where: "a before.problems label" },
    part: { face: "sans-600-15", room: 180, where: "an after.parts label" },
  },
};
