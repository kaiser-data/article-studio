/* Panel layout state. The whole point of splitting intent from effective is
   that a narrow window must never destroy what the user chose, so most of
   these are round-trip and "did it leak" cases rather than happy paths.
   Run: node test/layout.test.js */
const assert = require("assert");
const L = require("../shared/layout-state.js");

let passed = 0;
function check(name, fn) { fn(); passed++; console.log("  ✓ " + name); }

const WIDE = 1600;   // above every breakpoint

console.log("panel layout:");

/* ---------------- normalize ---------------- */

check("an empty store yields the defaults", () => {
  assert.deepStrictEqual(L.normalize(undefined), L.DEFAULTS);
  assert.deepStrictEqual(L.normalize(null), L.DEFAULTS);
  assert.deepStrictEqual(L.normalize({}), L.DEFAULTS);
});

check("normalize never returns the DEFAULTS object itself", () => {
  const a = L.normalize({});
  a.sidebarW = 999;
  assert.strictEqual(L.DEFAULTS.sidebarW, 280, "DEFAULTS was mutated through a normalize result");
});

check("a partial store keeps its own values and fills the rest", () => {
  const i = L.normalize({ inspector: true, sidebarW: 300 });
  assert.strictEqual(i.inspector, true);
  assert.strictEqual(i.sidebarW, 300);
  assert.strictEqual(i.rail, L.DEFAULTS.rail);
  assert.strictEqual(i.inspTab, L.DEFAULTS.inspTab);
});

check("garbage values fall back instead of propagating", () => {
  const i = L.normalize({ sidebar: "sideways", sidebarW: "wide", railPct: NaN, inspTab: "nope", sideTab: 7 });
  assert.strictEqual(i.sidebar, "expanded");
  assert.strictEqual(i.sidebarW, L.DEFAULTS.sidebarW);
  assert.strictEqual(i.railPct, L.DEFAULTS.railPct);
  assert.strictEqual(i.inspTab, "tips");
  assert.strictEqual(i.sideTab, "focus");
});

check("truthy non-booleans coerce rather than leaking into the DOM layer", () => {
  const i = L.normalize({ rail: 0, inspector: "yes" });
  assert.strictEqual(i.rail, false);
  assert.strictEqual(i.inspector, true);
});

check("a stored width outside the limits is clamped, not rejected", () => {
  assert.strictEqual(L.normalize({ sidebarW: 9000 }).sidebarW, L.LIMITS.sidebarW[1]);
  assert.strictEqual(L.normalize({ sidebarW: 10 }).sidebarW, L.LIMITS.sidebarW[0]);
});

/* ---------------- clamp ---------------- */

check("clamp holds both ends of every limit", () => {
  for (const [key, [lo, hi]] of Object.entries(L.LIMITS)) {
    assert.strictEqual(L.clamp(key, lo - 1), lo, key + " low");
    assert.strictEqual(L.clamp(key, hi + 1), hi, key + " high");
    assert.strictEqual(L.clamp(key, lo), lo, key + " at low");
    assert.strictEqual(L.clamp(key, hi), hi, key + " at high");
  }
});

check("clamp on a non-numeric falls back to the default for that key", () => {
  assert.strictEqual(L.clamp("sidebarW", "abc"), L.DEFAULTS.sidebarW);
  assert.strictEqual(L.clamp("railPct", undefined), L.DEFAULTS.railPct);
});

/* ---------------- resolve: intent is honoured when there is room ---------------- */

check("a wide window renders exactly what intent asks for", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  const e = L.resolve(i, WIDE);
  assert.strictEqual(e.sidebar, "expanded");
  assert.strictEqual(e.rail, true);
  assert.strictEqual(e.inspector, true);
  assert.deepStrictEqual(e.forced, { sidebar: false, rail: false, inspector: false });
});

check("a panel the user closed stays closed in a wide window", () => {
  const e = L.resolve(L.normalize({ sidebar: "rail", rail: false, inspector: false }), WIDE);
  assert.strictEqual(e.sidebar, "rail");
  assert.strictEqual(e.rail, false);
  assert.strictEqual(e.inspector, false);
});

/* ---------------- resolve: width may only ever collapse ---------------- */

check("below the inspector breakpoint only the inspector collapses", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  const e = L.resolve(i, L.BREAKPOINTS.inspector - 1);
  assert.strictEqual(e.inspector, false);
  assert.strictEqual(e.sidebar, "expanded", "sidebar collapsed at the wrong breakpoint");
  assert.strictEqual(e.rail, true, "rail collapsed at the wrong breakpoint");
});

check("below the sidebar breakpoint the sidebar drops to its rail, rail survives", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  const e = L.resolve(i, L.BREAKPOINTS.sidebar - 1);
  assert.strictEqual(e.sidebar, "rail");
  assert.strictEqual(e.rail, true);
});

check("below the rail breakpoint everything but the write column is gone", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  const e = L.resolve(i, L.BREAKPOINTS.rail - 1);
  assert.strictEqual(e.sidebar, "rail");
  assert.strictEqual(e.rail, false);
  assert.strictEqual(e.inspector, false);
});

check("a breakpoint is inclusive — exactly at it, the panel still shows", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  assert.strictEqual(L.resolve(i, L.BREAKPOINTS.inspector).inspector, true);
  assert.strictEqual(L.resolve(i, L.BREAKPOINTS.sidebar).sidebar, "expanded");
  assert.strictEqual(L.resolve(i, L.BREAKPOINTS.rail).rail, true);
});

check("width never opens a panel intent has closed", () => {
  const closed = L.normalize({ sidebar: "rail", rail: false, inspector: false });
  for (const w of [320, 700, 900, 1100, 1400, 2400]) {
    const e = L.resolve(closed, w);
    assert.strictEqual(e.inspector, false, "inspector opened itself at " + w);
    assert.strictEqual(e.rail, false, "rail opened itself at " + w);
    assert.strictEqual(e.sidebar, "rail", "sidebar expanded itself at " + w);
  }
});

/* ---------------- resolve: forced tells the UI why ---------------- */

check("forced is set only when width, not intent, caused the collapse", () => {
  const open = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  assert.strictEqual(L.resolve(open, 1000).forced.inspector, true);

  const shut = L.normalize({ sidebar: "rail", rail: false, inspector: false });
  assert.deepStrictEqual(L.resolve(shut, 1000).forced, { sidebar: false, rail: false, inspector: false },
    "a panel the user already closed must not report itself as forced");
});

/* ---------------- resolve: the round trip that makes this design worth it ---------------- */

check("crossing a breakpoint and back restores the original layout", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true, sidebarW: 320, inspectorW: 400 });
  const before = L.resolve(i, WIDE);
  L.resolve(i, 700);                       // squeeze
  const after = L.resolve(i, WIDE);        // and back
  assert.deepStrictEqual(after, before);
});

check("resolve does not mutate the intent it is given", () => {
  const i = L.normalize({ sidebar: "expanded", rail: true, inspector: true });
  const snapshot = JSON.parse(JSON.stringify(i));
  L.resolve(i, 400);
  assert.deepStrictEqual(i, snapshot, "resolve wrote back into intent — narrow windows would erase the user's choice");
});

check("effective carries the clamped widths through", () => {
  const e = L.resolve(L.normalize({ sidebarW: 9000, inspectorW: 0, railPct: 95 }), WIDE);
  assert.strictEqual(e.sidebarW, L.LIMITS.sidebarW[1]);
  assert.strictEqual(e.inspectorW, L.LIMITS.inspectorW[0]);
  assert.strictEqual(e.railPct, L.LIMITS.railPct[1]);
});

console.log(`\n${passed} checks passed.\n`);
